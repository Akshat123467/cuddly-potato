export type CurrencyCode = 'INR' | 'USD' | 'EUR';

export type IncomeStability = 'stable' | 'variable' | 'freelance' | 'starting_out';

export type ActiveTab =
  | 'home'
  | 'wealth-plan'
  | 'dashboard'
  | 'directory'
  | 'calculators'
  | 'research'
  | 'about'
  | 'contact'
  | 'privacy'
  | 'terms';

export interface FinancialProfileInput {
  monthlyIncomeInr: number;
  monthlyFixedExpensesInr: number;
  monthlyVariableExpensesInr: number;
  cashSavingsInr: number;
  investmentsInr: number;
  propertyAssetsInr: number;
  otherAssetsInr: number;
  totalDebtInr: number;
  monthlyDebtPaymentsInr: number;
  avgDebtInterestPct: number;
  primaryGoal: string;
  goalTargetAmountInr: number;
  goalTargetMonths: number;
  educationLevel: string;
  primarySkills: string;
  careerOpportunity: string;
  incomeStability: IncomeStability;
  dependentsCount: number;
  notes: string;
}

export interface CalculatedMetrics {
  monthlyIncomeInr: number;
  monthlyLivingExpensesInr: number;
  monthlyTotalOutflowInr: number;
  monthlyDisposableCashFlowInr: number;
  savingsRatePct: number;
  totalAssetsInr: number;
  liquidAssetsInr: number;
  totalDebtInr: number;
  estimatedNetWorthInr: number;
  debtToIncomePct: number;
  estimatedDebtPayoffMonths: number | null;
  emergencyFundTargetMonths: number;
  emergencyFundTargetInr: number;
  emergencyFundMonthsCovered: number;
  emergencyFundProgressPct: number;
  requiredMonthlySavingForGoalInr: number;
  projectedGoalMonthsAtCurrentSurplus: number | null;
  fiveYearProjectedNetWorthConservativeInr: number;
  fiveYearProjectedNetWorthModerateInr: number;
  cashRunwayMonths: number | null;
  healthScore: number;
}

export interface WealthPlanSections {
  executiveSummary: string;
  currentFinancialSituation: string;
  strengths: string[];
  areasToImprove: string[];
  potentialRisks: string[];
  personalizedWealthPrinciples: Array<{
    principle: string;
    inspirationSource: string;
    practicalMeaning: string;
  }>;
  actionsNext30Days: string[];
  actionsNext90Days: string[];
  careerAndSkillOpportunities: string[];
  longTermFinancialGoals: string;
  assumptionsAndDisclaimer: string;
}

export interface WealthPlanReportData {
  id: string;
  title: string;
  inputs: FinancialProfileInput;
  metrics: CalculatedMetrics;
  sections: WealthPlanSections;
  sourceMode: 'gemini' | 'deterministic-fallback';
  createdAt: string;
  updatedAt: string;
}

export interface FinancialGoalItem {
  id: string;
  uid?: string;
  title: string;
  targetAmountInr: number;
  currentSavedInr: number;
  targetMonths: number;
  priority: 'high' | 'medium' | 'low';
  status: 'active' | 'completed';
  createdAt: string;
  updatedAt: string;
}

export interface UserProfileDoc {
  uid: string;
  email: string;
  displayName: string;
  currency: CurrencyCode;
  createdAt: string;
  updatedAt: string;
}

export interface HoldingDisclosure {
  companyName: string;
  ticker: string;
  exchange: string;
  shares: number;
  priceUsd: number;
  exerciseOptionPriceUsd: number | null;
  isOption: boolean;
  valueBillions: number;
  sourceCategory?: string;
  filingRef?: string;
  secUrl?: string | null;
}

export interface CareerMilestoneItem {
  year: string;
  event: string;
}

export interface BillionaireRecord {
  id: string;
  name: string;
  country: string;
  countryName: string;
  industry: string;
  netWorthUsd: number;
  publicEquityUsd: number;
  vestedOptionsUsd: number;
  privateAssetsUsd: number;
  netWorthInrCrore: number;
  dailyChangeUsd: number;
  dailyChangePct: number;
  perSecondUsd?: number;
  perSecondInr?: number;
  source: string;
  age: number | null;
  bio: string;
  globalRank: number;
  countryRank?: number;
  indiaRank?: number | null;
  disclosures: HoldingDisclosure[];
  philanthropy?: string;
  careerTimeline?: CareerMilestoneItem[];
  historicalYears?: number[];
  historicalValues?: number[];
  methodology: string;
  sourceAttribution: string;
}

export interface BillionaireIndexMeta {
  lastUpdated: string;
  exchangeRateUsdInr: number;
  eurToUsd?: number;
  liveQuotesResolved?: number;
  totalTrackedTickers?: number;
  totalTracked?: number;
  source?: string;
  cachedFallback?: boolean;
}

export interface BillionairesIndexResponse {
  ok: boolean;
  all: BillionaireRecord[];
  global: BillionaireRecord[];
  india: BillionaireRecord[];
  usa: BillionaireRecord[];
  meta: BillionaireIndexMeta;
}

export interface ResearchArticle {
  id: string;
  slug: string;
  title: string;
  category: string;
  readTime: string;
  publishedDate: string;
  author: string;
  excerpt: string;
  keyTakeaways: string[];
  sections: Array<{
    heading: string;
    body: string;
  }>;
}
