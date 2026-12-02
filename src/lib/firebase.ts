import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  orderBy,
  query,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type {
  CurrencyCode,
  FinancialGoalItem,
  FinancialProfileInput,
  UserProfileDoc,
  WealthPlanReportData,
} from '../types/wealth';

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
    },
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(errInfo.error);
}

export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Firestore offline configuration issue detected.');
      return false;
    }
    return true;
  }
}

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  await ensureUserProfileDoc(result.user);
  return result.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

export async function ensureUserProfileDoc(
  user: User,
  preferredCurrency: CurrencyCode = 'INR'
): Promise<UserProfileDoc> {
  const userPath = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    const now = new Date().toISOString();
    if (snap.exists()) {
      const existing = snap.data() as UserProfileDoc;
      const updated: UserProfileDoc = {
        uid: user.uid,
        email: (user.email || existing.email || 'coder96xd@gmail.com').slice(0, 160),
        displayName: (user.displayName || existing.displayName || 'Wealth Builder').slice(0, 100),
        currency: existing.currency || preferredCurrency,
        createdAt: existing.createdAt || now,
        updatedAt: now,
      };
      await setDoc(ref, updated);
      return updated;
    }
    const created: UserProfileDoc = {
      uid: user.uid,
      email: (user.email || 'coder96xd@gmail.com').slice(0, 160),
      displayName: (user.displayName || 'Wealth Builder').slice(0, 100),
      currency: preferredCurrency,
      createdAt: now,
      updatedAt: now,
    };
    await setDoc(ref, created);
    return created;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, userPath);
  }
}

export async function updateUserCurrencyPreference(
  user: User,
  currency: CurrencyCode
): Promise<void> {
  const userPath = `users/${user.uid}`;
  try {
    const profile = await ensureUserProfileDoc(user, currency);
    await setDoc(doc(db, 'users', user.uid), {
      ...profile,
      currency,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, userPath);
  }
}

export async function saveFinancialProfile(
  uid: string,
  input: FinancialProfileInput
): Promise<void> {
  const path = `users/${uid}/financialProfile/current`;
  try {
    await setDoc(doc(db, 'users', uid, 'financialProfile', 'current'), {
      uid,
      ...input,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function loadFinancialProfile(uid: string): Promise<FinancialProfileInput | null> {
  const path = `users/${uid}/financialProfile/current`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'financialProfile', 'current'));
    if (!snap.exists()) return null;
    const data = snap.data() as Record<string, unknown>;
    const { uid: _uid, updatedAt: _updatedAt, ...rest } = data;
    return rest as unknown as FinancialProfileInput;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function saveWealthReport(
  uid: string,
  report: WealthPlanReportData
): Promise<void> {
  const path = `users/${uid}/reports/${report.id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'reports', report.id), {
      id: report.id,
      uid,
      title: report.title.slice(0, 160),
      inputsJson: JSON.stringify(report.inputs),
      metricsJson: JSON.stringify(report.metrics),
      sectionsJson: JSON.stringify(report.sections),
      sourceMode: report.sourceMode,
      createdAt: report.createdAt,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function loadUserReports(uid: string): Promise<WealthPlanReportData[]> {
  const path = `users/${uid}/reports`;
  try {
    const q = query(collection(db, 'users', uid, 'reports'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const raw = d.data();
        try {
          return {
            id: String(raw.id || d.id),
            title: String(raw.title || 'My Wealth Plan'),
            inputs: JSON.parse(String(raw.inputsJson)),
            metrics: JSON.parse(String(raw.metricsJson)),
            sections: JSON.parse(String(raw.sectionsJson)),
            sourceMode:
              raw.sourceMode === 'gemini' ? 'gemini' : 'deterministic-fallback',
            createdAt: String(raw.createdAt),
            updatedAt: String(raw.updatedAt),
          } as WealthPlanReportData;
        } catch {
          return null;
        }
      })
      .filter((item): item is WealthPlanReportData => item !== null);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function deleteWealthReport(uid: string, reportId: string): Promise<void> {
  const path = `users/${uid}/reports/${reportId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'reports', reportId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function saveFinancialGoal(
  uid: string,
  goal: FinancialGoalItem
): Promise<void> {
  const path = `users/${uid}/goals/${goal.id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'goals', goal.id), {
      id: goal.id,
      uid,
      title: goal.title.slice(0, 160),
      targetAmountInr: Number(goal.targetAmountInr),
      currentSavedInr: Number(goal.currentSavedInr),
      targetMonths: Math.max(1, Math.min(600, Math.round(Number(goal.targetMonths) || 12))),
      priority: goal.priority,
      status: goal.status,
      createdAt: goal.createdAt,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function loadUserGoals(uid: string): Promise<FinancialGoalItem[]> {
  const path = `users/${uid}/goals`;
  try {
    const q = query(collection(db, 'users', uid, 'goals'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as FinancialGoalItem);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function deleteFinancialGoal(uid: string, goalId: string): Promise<void> {
  const path = `users/${uid}/goals/${goalId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'goals', goalId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function deleteAllUserData(uid: string): Promise<void> {
  const path = `users/${uid}`;
  try {
    const batch = writeBatch(db);
    const reportsSnap = await getDocs(collection(db, 'users', uid, 'reports'));
    reportsSnap.forEach((d) => batch.delete(d.ref));

    const goalsSnap = await getDocs(collection(db, 'users', uid, 'goals'));
    goalsSnap.forEach((d) => batch.delete(d.ref));

    const profileSnap = await getDocs(collection(db, 'users', uid, 'financialProfile'));
    profileSnap.forEach((d) => batch.delete(d.ref));

    batch.delete(doc(db, 'users', uid));
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}
