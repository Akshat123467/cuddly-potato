# Security Specification — BillionaireWatch Personal Wealth Advisor

## Collections & Ownership Model
All persisted user data is strictly single-tenant and private under `/users/{userId}`. No cross-user reads or public listings exist in Firestore.

1. `/users/{userId}` (`UserProfile`)
   - Read/Create/Update/Delete: Strictly `isOwner(userId)` AND `request.auth.token.email_verified == true`.
   - Validation: `uid == userId`, bounded string sizes, `currency in ['INR', 'USD', 'EUR']`, immutable `uid` & `createdAt` on update.

2. `/users/{userId}/financialProfile/{profileId}` (`FinancialProfile`)
   - Read/Create/Update/Delete: Strictly `isOwner(userId)` AND `email_verified`.
   - Validation: `profileId == 'current'`, `uid == userId`, numeric non-negative financial balances (`>= 0`, bounded `< 1e13`), bounded note/skill strings, `incomeStability in ['stable', 'variable', 'freelance', 'starting_out']`.

3. `/users/{userId}/reports/{reportId}` (`WealthPlanReport`)
   - Read/Create/Update/Delete: Strictly `isOwner(userId)` AND `email_verified`.
   - Validation: `id == reportId`, `uid == userId`, `sourceMode in ['gemini', 'deterministic-fallback']`, serialized JSON payloads bounded (`<= 64000` bytes each), immutable `id`, `uid`, `createdAt` on update.

4. `/users/{userId}/goals/{goalId}` (`FinancialGoal`)
   - Read/Create/Update/Delete: Strictly `isOwner(userId)` AND `email_verified`.
   - Validation: `id == goalId`, `uid == userId`, `targetAmountInr > 0`, `currentSavedInr >= 0`, `targetMonths >= 1 && targetMonths <= 600`, `priority in ['high', 'medium', 'low']`, `status in ['active', 'completed']`, immutable `id`, `uid`, `createdAt` on update.

5. Catch-all `/{document=**}`
   - Explicit `allow read, write: if false;`
