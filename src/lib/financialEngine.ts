import type {
  BillionaireRecord,
  CalculatedMetrics,
  CurrencyCode,
  FinancialProfileInput,
  WealthPlanSections,
} from '../types/wealth';

export const DEFAULT_FINANCIAL_INPUT: FinancialProfileInput = {
  monthlyIncomeInr: 85000,
  monthlyFixedExpensesInr: 34000,
  monthlyVariableExpensesInr: 18000,
  cashSavingsInr: 190000,
  investmentsInr: 320000,
  propertyAssetsInr: 0,
  otherAssetsInr: 75000,
  totalDebtInr: 240000,
  monthlyDebtPaymentsInr: 9500,
  avgDebtInterestPct: 11.5,
  primaryGoal: 'Build a 6-month emergency fund & start disciplined monthly index SIPs',
  goalTargetAmountInr: 1000000,
  goalTargetMonths: 36,
  educationLevel: 'Bachelor Degree',
  primarySkills: 'Software engineering, data analysis, client operations',
  careerOpportunity: 'Upskill into AI tooling / cloud architecture for a 20-30% income jump',
  incomeStability: 'stable',
  dependentsCount: 1,
  notes: '',
};

export const SAMPLE_INDIA_STARTER_INPUT: FinancialProfileInput = {
  monthlyIncomeInr: 120000,
  monthlyFixedExpensesInr: 44000,
  monthlyVariableExpensesInr: 22000,
  cashSavingsInr: 260000,
  investmentsInr: 640000,
  propertyAssetsInr: 0,
  otherAssetsInr: 150000,
  totalDebtInr: 350000,
  monthlyDebtPaymentsInr: 14000,
  avgDebtInterestPct: 10.5,
  primaryGoal: 'Clear high-interest loan & accumulate ₹25 Lakhs corpus for home down payment',
  goalTargetAmountInr: 2500000,
  goalTargetMonths: 48,
  educationLevel: 'Postgraduate / Professional',
  primarySkills: 'Product management, financial analytics, SQL',
  careerOpportunity: 'Lead cross-functional FinTech initiatives and build side consulting income',
  incomeStability: 'stable',
  dependentsCount: 2,
  notes: 'Focused on balancing loan closure with disciplined equity mutual fund SIPs.',
};

function sanitizeNonNeg(val: unknown, max = 1e12): number {
  const num = Number(val);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.min(num, max);
}

export function sanitizeFinancialInput(raw: Partial<FinancialProfileInput>): FinancialProfileInput {
  const stability =
    raw.incomeStability === 'variable' ||
    raw.incomeStability === 'freelance' ||
    raw.incomeStability === 'starting_out'
      ? raw.incomeStability
      : 'stable';

  return {
    monthlyIncomeInr: sanitizeNonNeg(raw.monthlyIncomeInr),
    monthlyFixedExpensesInr: sanitizeNonNeg(raw.monthlyFixedExpensesInr),
    monthlyVariableExpensesInr: sanitizeNonNeg(raw.monthlyVariableExpensesInr),
    cashSavingsInr: sanitizeNonNeg(raw.cashSavingsInr),
    investmentsInr: sanitizeNonNeg(raw.investmentsInr),
    propertyAssetsInr: sanitizeNonNeg(raw.propertyAssetsInr),
    otherAssetsInr: sanitizeNonNeg(raw.otherAssetsInr),
    totalDebtInr: sanitizeNonNeg(raw.totalDebtInr),
    monthlyDebtPaymentsInr: sanitizeNonNeg(raw.monthlyDebtPaymentsInr),
    avgDebtInterestPct: Math.min(100, sanitizeNonNeg(raw.avgDebtInterestPct, 100)),
    primaryGoal: String(raw.primaryGoal || '').trim().slice(0, 200) || 'Build long-term financial resilience',
    goalTargetAmountInr: sanitizeNonNeg(raw.goalTargetAmountInr),
    goalTargetMonths: Math.min(600, Math.max(1, Math.round(sanitizeNonNeg(raw.goalTargetMonths, 600) || 24))),
    educationLevel: String(raw.educationLevel || '').trim().slice(0, 120),
    primarySkills: String(raw.primarySkills || '').trim().slice(0, 300),
    careerOpportunity: String(raw.careerOpportunity || '').trim().slice(0, 300),
    incomeStability: stability,
    dependentsCount: Math.min(30, Math.round(sanitizeNonNeg(raw.dependentsCount, 30))),
    notes: String(raw.notes || '').trim().slice(0, 1000),
  };
}

export function calculateFinancialMetrics(rawInput: FinancialProfileInput): CalculatedMetrics {
  const input = sanitizeFinancialInput(rawInput);

  const monthlyIncomeInr = input.monthlyIncomeInr;
  const monthlyLivingExpensesInr = input.monthlyFixedExpensesInr + input.monthlyVariableExpensesInr;
  const monthlyTotalOutflowInr = monthlyLivingExpensesInr + input.monthlyDebtPaymentsInr;
  const monthlyDisposableCashFlowInr = monthlyIncomeInr - monthlyTotalOutflowInr;

  const savingsRatePct =
    monthlyIncomeInr > 0
      ? parseFloat(((monthlyDisposableCashFlowInr / monthlyIncomeInr) * 100).toFixed(1))
      : 0;

  const liquidAssetsInr = input.cashSavingsInr + input.investmentsInr;
  const totalAssetsInr = liquidAssetsInr + input.propertyAssetsInr + input.otherAssetsInr;
  const totalDebtInr = input.totalDebtInr;
  const estimatedNetWorthInr = totalAssetsInr - totalDebtInr;

  const debtToIncomePct =
    monthlyIncomeInr > 0
      ? parseFloat(((input.monthlyDebtPaymentsInr / monthlyIncomeInr) * 100).toFixed(1))
      : totalDebtInr > 0
      ? 100
      : 0;

  // Estimate debt payoff duration using monthly interest rate formula
  let estimatedDebtPayoffMonths: number | null = null;
  if (totalDebtInr <= 0) {
    estimatedDebtPayoffMonths = 0;
  } else if (input.monthlyDebtPaymentsInr > 0) {
    const r = input.avgDebtInterestPct / 100 / 12;
    if (r === 0) {
      estimatedDebtPayoffMonths = Math.ceil(totalDebtInr / input.monthlyDebtPaymentsInr);
    } else if (input.monthlyDebtPaymentsInr > totalDebtInr * r) {
      const months =
        -Math.log(1 - (totalDebtInr * r) / input.monthlyDebtPaymentsInr) / Math.log(1 + r);
      estimatedDebtPayoffMonths = Math.ceil(months);
    } else {
      estimatedDebtPayoffMonths = null; // Payment does not cover monthly interest
    }
  }

  // Emergency target: 6 months for stable income, 8-9 months for variable/freelance + dependents
  const baseMonths = input.incomeStability === 'variable' || input.incomeStability === 'freelance' ? 8 : 6;
  const emergencyFundTargetMonths = Math.min(12, baseMonths + (input.dependentsCount > 1 ? 1 : 0));
  const rawEssentialNeed =
    input.monthlyFixedExpensesInr + input.monthlyDebtPaymentsInr > 0
      ? input.monthlyFixedExpensesInr + input.monthlyDebtPaymentsInr
      : input.monthlyVariableExpensesInr > 0
      ? input.monthlyVariableExpensesInr
      : input.monthlyIncomeInr > 0
      ? Math.round(input.monthlyIncomeInr * 0.5)
      : 5000;
  const essentialMonthlyNeed = Math.max(1000, rawEssentialNeed);
  const emergencyFundTargetInr = Math.round(essentialMonthlyNeed * emergencyFundTargetMonths);
  const emergencyFundMonthsCovered = parseFloat(
    (input.cashSavingsInr / essentialMonthlyNeed).toFixed(1)
  );
  const emergencyFundProgressPct =
    emergencyFundTargetInr > 0
      ? Math.min(100, parseFloat(((input.cashSavingsInr / emergencyFundTargetInr) * 100).toFixed(1)))
      : 100;

  const goalMonths = Math.max(1, input.goalTargetMonths || 24);
  const requiredMonthlySavingForGoalInr =
    input.goalTargetAmountInr > 0 ? Math.round(input.goalTargetAmountInr / goalMonths) : 0;

  // Illustrative monthly simulation for goal attainment using current liquid assets + positive surplus at illustrative 7.5% p.a.
  let projectedGoalMonthsAtCurrentSurplus: number | null = null;
  if (input.goalTargetAmountInr <= 0) {
    projectedGoalMonthsAtCurrentSurplus = 0;
  } else if (monthlyDisposableCashFlowInr > 0 || liquidAssetsInr >= input.goalTargetAmountInr) {
    let balance = liquidAssetsInr;
    const monthlyContrib = Math.max(0, monthlyDisposableCashFlowInr);
    const monthlyRate = 0.075 / 12;
    let m = 0;
    while (balance < input.goalTargetAmountInr && m < 600) {
      balance = balance * (1 + monthlyRate) + monthlyContrib;
      m++;
    }
    projectedGoalMonthsAtCurrentSurplus = balance >= input.goalTargetAmountInr ? m : null;
  }

  // Exact 60-month debt amortization helper accounting for monthly interest compounding
  const projectRemainingDebtAfterMonths = (months: number): number => {
    let debtBal = Math.max(0, totalDebtInr);
    if (debtBal <= 0 || input.monthlyDebtPaymentsInr <= 0) return Math.round(debtBal);
    const monthlyDebtRate = Math.max(0, input.avgDebtInterestPct) / 100 / 12;
    for (let i = 0; i < months; i++) {
      debtBal = debtBal * (1 + monthlyDebtRate) - input.monthlyDebtPaymentsInr;
      if (debtBal <= 0) return 0;
    }
    return Math.round(debtBal);
  };

  const remainingDebtIn60Months = projectRemainingDebtAfterMonths(60);

  // 5-year illustrative projection scenarios (Conservative 6% p.a., Moderate 10% p.a. - clearly labeled illustrative only)
  const project5Years = (annualRate: number) => {
    let bal = Math.max(0, liquidAssetsInr);
    const r = annualRate / 12;
    for (let i = 0; i < 60; i++) {
      bal = Math.max(0, bal * (1 + r) + monthlyDisposableCashFlowInr);
    }
    return Math.round(bal + input.propertyAssetsInr + input.otherAssetsInr - remainingDebtIn60Months);
  };

  const fiveYearProjectedNetWorthConservativeInr = project5Years(0.06);
  const fiveYearProjectedNetWorthModerateInr = project5Years(0.1);

  const cashRunwayMonths =
    monthlyDisposableCashFlowInr < 0
      ? parseFloat((liquidAssetsInr / Math.abs(monthlyDisposableCashFlowInr)).toFixed(1))
      : null;

  // Deterministic Financial Health Score (0-100)
  let score = 30;
  if (savingsRatePct >= 25) score += 25;
  else if (savingsRatePct >= 15) score += 18;
  else if (savingsRatePct > 0) score += 10;
  else score -= 10;

  if (emergencyFundMonthsCovered >= 6) score += 20;
  else if (emergencyFundMonthsCovered >= 3) score += 12;
  else if (emergencyFundMonthsCovered >= 1) score += 6;

  if (debtToIncomePct <= 10) score += 15;
  else if (debtToIncomePct <= 25) score += 10;
  else if (debtToIncomePct <= 40) score += 4;
  else score -= 8;

  if (estimatedNetWorthInr > 0) score += 10;

  const healthScore = Math.max(5, Math.min(98, Math.round(score)));

  return {
    monthlyIncomeInr,
    monthlyLivingExpensesInr,
    monthlyTotalOutflowInr,
    monthlyDisposableCashFlowInr,
    savingsRatePct,
    totalAssetsInr,
    liquidAssetsInr,
    totalDebtInr,
    estimatedNetWorthInr,
    debtToIncomePct,
    estimatedDebtPayoffMonths,
    emergencyFundTargetMonths,
    emergencyFundTargetInr,
    emergencyFundMonthsCovered,
    emergencyFundProgressPct,
    requiredMonthlySavingForGoalInr,
    projectedGoalMonthsAtCurrentSurplus,
    fiveYearProjectedNetWorthConservativeInr,
    fiveYearProjectedNetWorthModerateInr,
    cashRunwayMonths,
    healthScore,
  };
}

export function formatInr(amount: number, compact = false): string {
  const num = Number(amount) || 0;
  const sign = num < 0 ? '-' : '';
  const abs = Math.abs(num);

  if (compact) {
    if (abs >= 1e7) {
      return `${sign}₹${(abs / 1e7).toFixed(2)} Cr`;
    }
    if (abs >= 1e5) {
      return `${sign}₹${(abs / 1e5).toFixed(2)} L`;
    }
  }
  return `${sign}₹${Math.round(abs).toLocaleString('en-IN')}`;
}

export function formatDisplayCurrencyFromInr(
  amountInr: number,
  currency: CurrencyCode,
  usdToInr = 92.99,
  eurToUsd = 1.0939,
  compact = false
): string {
  if (currency === 'INR') return formatInr(amountInr, compact);
  const usd = amountInr / Math.max(1, usdToInr);
  if (currency === 'USD') {
    const sign = usd < 0 ? '-' : '';
    const abs = Math.abs(usd);
    if (compact && abs >= 1e6) return `${sign}$${(abs / 1e6).toFixed(2)}M`;
    if (compact && abs >= 1e3) return `${sign}$${(abs / 1e3).toFixed(1)}K`;
    return `${sign}$${Math.round(abs).toLocaleString('en-US')}`;
  }
  const eur = usd / Math.max(0.1, eurToUsd);
  const sign = eur < 0 ? '-' : '';
  const abs = Math.abs(eur);
  if (compact && abs >= 1e6) return `${sign}€${(abs / 1e6).toFixed(2)}M`;
  if (compact && abs >= 1e3) return `${sign}€${(abs / 1e3).toFixed(1)}K`;
  return `${sign}€${Math.round(abs).toLocaleString('en-IE')}`;
}

export function formatBillionaireNetWorth(
  netWorthUsdBillions: number,
  currency: CurrencyCode,
  usdToInr = 92.99,
  eurToUsd = 1.0939
): string {
  if (currency === 'INR') {
    const crores = netWorthUsdBillions * usdToInr * 100;
    if (crores >= 100000) {
      return `₹${(crores / 100000).toFixed(2)} Lakh Cr`;
    }
    return `₹${Math.round(crores).toLocaleString('en-IN')} Cr`;
  }
  if (currency === 'EUR') {
    const eurB = netWorthUsdBillions / Math.max(0.1, eurToUsd);
    return `€${eurB.toFixed(1)}B`;
  }
  return `$${netWorthUsdBillions.toFixed(1)}B`;
}

export function buildDeterministicWealthReport(
  rawInput: FinancialProfileInput,
  metrics: CalculatedMetrics
): WealthPlanSections {
  const input = sanitizeFinancialInput(rawInput);
  const surplusText =
    metrics.monthlyDisposableCashFlowInr >= 0
      ? `a positive monthly surplus of ${formatInr(metrics.monthlyDisposableCashFlowInr)} (${metrics.savingsRatePct}% of monthly income)`
      : `a monthly cash flow deficit of ${formatInr(Math.abs(metrics.monthlyDisposableCashFlowInr))}`;

  const strengths: string[] = [];
  const areasToImprove: string[] = [];
  const potentialRisks: string[] = [];

  if (metrics.savingsRatePct >= 20) {
    strengths.push(
      `Strong monthly savings discipline at ${metrics.savingsRatePct}% (${formatInr(metrics.monthlyDisposableCashFlowInr)}/month), giving you dependable investable surplus.`
    );
  } else if (metrics.monthlyDisposableCashFlowInr > 0) {
    strengths.push(
      `Cash flow positive by ${formatInr(metrics.monthlyDisposableCashFlowInr)} per month, avoiding new high-interest borrowing.`
    );
  } else {
    areasToImprove.push(
      `Monthly outflow (${formatInr(metrics.monthlyTotalOutflowInr)}) currently exceeds monthly income (${formatInr(metrics.monthlyIncomeInr)}). Trim discretionary costs before taking new commitments.`
    );
  }

  if (metrics.emergencyFundMonthsCovered >= metrics.emergencyFundTargetMonths) {
    strengths.push(
      `Solid emergency liquidity covering ${metrics.emergencyFundMonthsCovered} months of essential obligations (${formatInr(input.cashSavingsInr)}).`
    );
  } else {
    areasToImprove.push(
      `Emergency reserve covers ${metrics.emergencyFundMonthsCovered} months against a recommended ${metrics.emergencyFundTargetMonths}-month target (${formatInr(metrics.emergencyFundTargetInr)}).`
    );
  }

  if (metrics.totalDebtInr === 0) {
    strengths.push('Zero consumer or loan debt gives you complete capital flexibility.');
  } else if (metrics.debtToIncomePct <= 20) {
    strengths.push(
      `Manageable debt-to-income ratio at ${metrics.debtToIncomePct}% (${formatInr(input.monthlyDebtPaymentsInr)}/month).`
    );
  } else {
    areasToImprove.push(
      `Debt service absorbs ${metrics.debtToIncomePct}% of monthly income. Prioritizing extra principal prepayment on loans above 10% p.a. lowers interest drag.`
    );
  }

  if (input.investmentsInr > 0) {
    strengths.push(
      `Existing invested capital of ${formatInr(input.investmentsInr, true)} is already positioned for long-term compounding.`
    );
  } else {
    areasToImprove.push(
      'No dedicated investment assets recorded yet. Even modest automated monthly index allocations build compounding momentum once your emergency buffer hits 3 months.'
    );
  }

  if (input.primarySkills) {
    strengths.push(`Identified marketable skills (${input.primarySkills}) provide human-capital upside alongside passive investing.`);
  }

  if (metrics.emergencyFundMonthsCovered < 3) {
    potentialRisks.push(
      `Low liquidity cushion (${metrics.emergencyFundMonthsCovered} months) leaves you exposed if medical, family, or income interruptions occur.`
    );
  }
  if (input.incomeStability === 'variable' || input.incomeStability === 'freelance') {
    potentialRisks.push(
      'Variable/freelance earnings fluctuate across quarters—fixed EMIs or lifestyle expenses should be sized to your lowest-earning months.'
    );
  }
  if (input.avgDebtInterestPct >= 12 && input.totalDebtInr > 0) {
    potentialRisks.push(
      `High borrowing rate (${input.avgDebtInterestPct}% p.a.) compounds against your net worth faster than conservative liquid instruments can offset.`
    );
  }
  if (input.dependentsCount > 0) {
    potentialRisks.push(
      `With ${input.dependentsCount} dependent(s), inadequate term life or family health insurance could force premature liquidation of savings.`
    );
  }
  if (metrics.cashRunwayMonths !== null) {
    potentialRisks.push(
      `Monthly deficit alert: at a shortfall of ${formatInr(Math.abs(metrics.monthlyDisposableCashFlowInr))}/month, existing liquid savings provide roughly ${metrics.cashRunwayMonths} months of cash runway unless outflows drop or income rises.`
    );
  }
  if (potentialRisks.length === 0) {
    potentialRisks.push(
      'Lifestyle inflation and concentrated single-asset exposure can quietly erode real purchasing power over multi-year horizons.'
    );
  }

  const actions30 = [
    metrics.monthlyDisposableCashFlowInr < 0
      ? `Audit variable expenses (${formatInr(input.monthlyVariableExpensesInr)}/month) immediately to recover positive monthly cash flow (current deficit: ${formatInr(Math.abs(metrics.monthlyDisposableCashFlowInr))}/month).`
      : metrics.monthlyDisposableCashFlowInr === 0
      ? 'Unlock an initial ₹1,500–₹3,000/month surplus by cutting unused subscriptions or discretionary spend before automating investments.'
      : `Automate a separate transfer of ${formatInr(Math.max(500, Math.round(metrics.monthlyDisposableCashFlowInr * 0.5)))} on salary/income day before discretionary spending.`,
    metrics.emergencyFundMonthsCovered < 3
      ? `Direct monthly surplus into a liquid savings/sweep account until you reach ${formatInr(Math.round(metrics.emergencyFundTargetInr * 0.5))} (3 months buffer).`
      : 'Confirm adequate personal health cover and pure term protection for dependents before increasing illiquid commitments.',
    'Review every recurring subscription and high-cost EMI (>11% APR) and rank debts by interest rate for structured payoff.',
  ];

  const actions90 = [
    input.totalDebtInr > 0 && input.avgDebtInterestPct >= 10
      ? `Apply the debt-avalanche method: route extra cash above minimum EMIs toward your highest-rate debt (${formatInr(input.totalDebtInr)} total).`
      : `Scale diversified, low-cost long-term investment contributions steadily toward ${formatInr(metrics.requiredMonthlySavingForGoalInr)}/month as buffer stabilizes.`,
    input.careerOpportunity
      ? `Execute a 90-day skill sprint focused on: ${input.careerOpportunity}.`
      : 'Document measurable work outcomes to prepare for a compensation review or higher-value skill track.',
    'Re-run your BillionaireWatch financial snapshot after 90 days to measure net worth and emergency-buffer movement.',
  ];

  const careerOpportunities = [
    input.primarySkills
      ? `Deepen pricing power around your core capabilities (${input.primarySkills}) by bundling measurable business outcomes rather than hours.`
      : 'Identify one high-leverage technical or analytical skill in your domain that expands monthly earning capacity.',
    input.careerOpportunity
      ? `Pursue your stated opportunity—"${input.careerOpportunity}"—with a concrete weekly milestone schedule.`
      : 'Allocate 3–4 hours weekly toward certifications, portfolio projects, or communication skills to outpace inflation through career growth.',
    'For early- and mid-stage wealth builders, increasing active earning power + savings rate typically creates faster net worth progress than chasing speculative returns.',
  ];

  const inflationNote =
    input.goalTargetMonths >= 60
      ? ` Because this horizon spans ${(input.goalTargetMonths / 12).toFixed(1)} years, test ~6% annual inflation impact inside the Wealth Blueprint calculator so your future purchasing power matches expectations.`
      : '';

  const goalSummaryText =
    input.goalTargetAmountInr > 0
      ? `Your stated goal ("${input.primaryGoal}") targets ${formatInr(input.goalTargetAmountInr, true)} over ${input.goalTargetMonths} months (a baseline non-compounded pace of ${formatInr(metrics.requiredMonthlySavingForGoalInr)}/month). ${
          metrics.projectedGoalMonthsAtCurrentSurplus !== null
            ? `At your current surplus of ${formatInr(Math.max(0, metrics.monthlyDisposableCashFlowInr))}/month, illustrative scenarios suggest reaching this pool in ~${metrics.projectedGoalMonthsAtCurrentSurplus} months assuming steady contributions and a hypothetical 7.5% annualized blended yield.`
            : 'Because current surplus is zero or negative, restoring positive monthly cash flow is prerequisite Step 1 before locking in a fixed goal timeline.'
        }${inflationNote}`
      : `Focus on shifting net worth from ${formatInr(metrics.estimatedNetWorthInr, true)} toward a positive multi-year compounding base by protecting emergency reserves and maintaining steady savings.`;

  return {
    executiveSummary: `On a monthly income of ${formatInr(metrics.monthlyIncomeInr)}, you currently generate ${surplusText}. Your estimated net worth stands at ${formatInr(metrics.estimatedNetWorthInr, true)}, with ${metrics.emergencyFundMonthsCovered} months of emergency cash coverage and a financial health score of ${metrics.healthScore}/100.`,
    currentFinancialSituation: `Monthly living expenses total ${formatInr(metrics.monthlyLivingExpensesInr)} (fixed ${formatInr(input.monthlyFixedExpensesInr)} + variable ${formatInr(input.monthlyVariableExpensesInr)}), plus ${formatInr(input.monthlyDebtPaymentsInr)} in debt payments, leaving ${formatInr(metrics.monthlyDisposableCashFlowInr)} net monthly cash flow. Total assets of ${formatInr(metrics.totalAssetsInr, true)} minus ${formatInr(metrics.totalDebtInr, true)} in liabilities produce an estimated net worth of ${formatInr(metrics.estimatedNetWorthInr, true)}.`,
    strengths,
    areasToImprove,
    potentialRisks,
    personalizedWealthPrinciples: [
      {
        principle: 'Protect downside liquidity before compounding upside',
        inspirationSource: 'Warren Buffett & Berkshire Cash Discipline',
        practicalMeaning:
          'Long-term compounding only works when you are never forced to sell investments at a bad time—your emergency fund acts as your personal balance-sheet moat.',
      },
      {
        principle: 'Reinvest core cash flows & keep fixed overhead lean',
        inspirationSource: 'Radhakishan Damani & Shiv Nadar Principles',
        practicalMeaning:
          'Avoiding premature debt-fueled lifestyle expansion leaves higher monthly surplus available to accumulate productive, low-cost assets consistently.',
      },
      {
        principle: 'Expand earning skill capital alongside portfolio savings',
        inspirationSource: 'Founder & Builder Wealth Playbook',
        practicalMeaning:
          'Skills and domain expertise generate recurring cash flow that funds your savings engine year after year, reducing reliance on short-term market swings.',
      },
    ],
    actionsNext30Days: actions30,
    actionsNext90Days: actions90,
    careerAndSkillOpportunities: careerOpportunities,
    longTermFinancialGoals: goalSummaryText,
    assumptionsAndDisclaimer:
      'Educational Analysis Only: BillionaireWatch provides deterministic arithmetic and educational financial modeling, not regulated investment, tax, or legal advice. Illustrative 5-year projections (6% conservative / 10% moderate p.a.) are mathematical examples only—actual market returns fluctuate and are never guaranteed. Consult a SEBI-registered investment advisor (RIA) or certified financial planner before product selection.',
  };
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchesWholeWord(text: string, term: string): boolean {
  const clean = term.trim().toLowerCase();
  if (!clean) return false;
  const rx = new RegExp(`\\b${escapeRegex(clean)}\\b`, 'i');
  return rx.test(text);
}

const AMBIGUOUS_NAME_PARTS = new Set([
  'family', 'page', 'bill', 'gates', 'slim', 'mars', 'knight', 'dell', 'cook', 'price',
  'mark', 'john', 'jeff', 'jack', 'rob', 'jim', 'dan', 'alice', 'phil', 'robin',
  'stephen', 'sunil', 'kumar', 'charles', 'julia', 'thomas', 'william', 'michael',
  'larry', 'steve', 'warren', 'elon', 'colin', 'david', 'peter', 'george', 'henry',
  'singh', 'kushal', 'lakshmi', 'savitri', 'mukesh', 'gautam', 'shiv', 'dilip', 'uday',
  'cyrus', 'murali', 'sanjiv', 'radhakishan', 'bernard', 'amancio', 'jensen', 'carlos',
  'sergey', 'ma', 'li', 'pony', 'ding', 'zeng', 'yanai', 'huang', 'zuckerberg',
]);

// Explicitly unique surnames/names safe for single-token billionaire matching
const DISTINCT_BILLIONAIRE_SURNAMES = new Set([
  'musk', 'bezos', 'zuckerberg', 'buffett', 'ambani', 'adani', 'damani',
  'shanghvi', 'nadar', 'poonawalla', 'kotak', 'mittal', 'jindal', 'birla',
  'bloomberg', 'arnault', 'ellison', 'ballmer', 'walton', 'ortega', 'huateng',
  'shanshan', 'yiming', 'mateschitz', 'ferrero', 'kuehne', 'aponte',
  'wertheimer', 'bettencourt', 'peterffy', 'ka-shing', 'bajaj', 'mistry',
  'divi', 'schwarzman', 'brin',
]);

function findMatchedBillionaire(
  q: string,
  topBillionaires: BillionaireRecord[]
): BillionaireRecord | undefined {
  const asksWealthContext =
    /\b(billionaire|net worth|wealth|richest|fortune|holdings|how rich|ranked|owns|forbes)\b/i.test(q);

  return topBillionaires.find((b) => {
    const cleanFull = b.name.replace(/\(.*?\)|&\s*family|\bfamily\b/gi, '').replace(/\s+/g, ' ').trim();
    if (cleanFull.length >= 6 && matchesWholeWord(q, cleanFull)) {
      return true;
    }

    const parts = cleanFull.split(/\s+/).filter((p) => p.length >= 4);
    if (parts.length >= 2) {
      const first = parts[0].toLowerCase();
      const last = parts[parts.length - 1].toLowerCase();
      if (matchesWholeWord(q, first) && matchesWholeWord(q, last)) {
        return true;
      }
      if (DISTINCT_BILLIONAIRE_SURNAMES.has(last) && matchesWholeWord(q, last)) {
        // Avoid matching "bajaj" if someone says "bajaj scooter/finserv stock" unless wealth/family context
        if (last === 'bajaj' && !asksWealthContext && !matchesWholeWord(q, 'bajaj family')) {
          return false;
        }
        return true;
      }
    }

    if (asksWealthContext) {
      return parts.some(
        (part) => !AMBIGUOUS_NAME_PARTS.has(part.toLowerCase()) && matchesWholeWord(q, part)
      );
    }

    return false;
  });
}

export interface AdvisorChatTurn {
  role: 'user' | 'advisor';
  text: string;
}

function parseFollowUpRupeeNumbers(text: string): number[] {
  const matches = [...text.matchAll(/₹?\s*(\d+(?:\.\d+)?)\s*(crore|cr|lakh|lac|l|k)?\b/gi)];
  const vals: number[] = [];
  for (const m of matches) {
    const raw = Number(m[1]);
    if (!Number.isFinite(raw)) continue;
    const unit = (m[2] || '').toLowerCase();
    let mult = 1;
    if (unit === 'crore' || unit === 'cr') mult = 1e7;
    else if (unit === 'lakh' || unit === 'lac' || unit === 'l') mult = 1e5;
    else if (unit === 'k') mult = 1e3;
    const val = Math.round(raw * mult);
    if (val >= 500) vals.push(val);
  }
  return vals;
}

export function buildLocalAdvisorChatReply(
  question: string,
  topBillionaires: BillionaireRecord[] = [],
  usdToInr = 92.99,
  history: AdvisorChatTurn[] = [],
  financialContext?: Partial<FinancialProfileInput> | null
): string {
  const q = question.toLowerCase().trim();
  const prevUserText = history
    .filter((t) => t.role === 'user')
    .slice(-2)
    .map((t) => t.text.toLowerCase())
    .join(' ');
  const combinedForTopic = `${prevUserText} ${q}`.trim();

  // Check if user asks specifically about their synced/active Wealth Plan numbers
  if (
    financialContext &&
    /\b(my plan|my numbers|my income|my salary|my debt|my savings|can i afford|based on my)\b/i.test(q)
  ) {
    const cleanProfile = sanitizeFinancialInput(financialContext);
    const m = calculateFinancialMetrics(cleanProfile);
    const affordabilityTip =
      m.monthlyDisposableCashFlowInr > 0
        ? `At your current monthly surplus of ${formatInr(m.monthlyDisposableCashFlowInr)} (${m.savingsRatePct}% savings rate) and ${m.emergencyFundMonthsCovered} months emergency buffer, reserve at least half your surplus for protection/savings before new discretionary spend.`
        : `Right now your outflows exceed or match income (${formatInr(m.monthlyDisposableCashFlowInr)}/month surplus), so hold off on new discretionary EMIs until you free up positive cash flow.`;
    return `Based on your current Wealth Plan profile (${formatInr(m.monthlyIncomeInr)} monthly income, ${formatInr(m.monthlyLivingExpensesInr)} living costs, ${formatInr(m.totalDebtInr, true)} debt, net worth ${formatInr(m.estimatedNetWorthInr, true)}): ${affordabilityTip}`;
  }

  // 1. Check genuine billionaire questions first (strict word-boundary + collision-safe)
  const matched = findMatchedBillionaire(q, topBillionaires);
  if (matched) {
    const cr = matched.netWorthInrCrore || Math.round(matched.netWorthUsd * usdToInr * 100);
    return `${matched.name} (#${matched.globalRank} Global · ${matched.countryName}) has an independent estimated net worth of $${matched.netWorthUsd.toFixed(1)}B USD (approx. ₹${cr.toLocaleString('en-IN')} Cr at 1 USD = ₹${usdToInr}). Primary holdings: ${matched.source}. Wealth breakdown: $${matched.publicEquityUsd.toFixed(1)}B public equity, $${matched.vestedOptionsUsd.toFixed(1)}B vested options, $${matched.privateAssetsUsd.toFixed(1)}B private valuations. Educational takeaway: concentrated ownership in high-growth businesses creates massive upside—and equally large volatility—so personal investors typically balance core index diversification and cash reserves first.`;
  }

  // 2. High-risk speculation / F&O / "double money fast" warning
  if (
    /\b(intraday|f&o|options trading|futures|meme\s*coin|crypto|double.*money|double it|quick rich|get rich fast|guaranteed return|betting|casino)\b/i.test(
      q
    )
  ) {
    return [
      'Caution: Never use your emergency savings, rent money, or borrowed credit for intraday F&O, options trading, or volatile meme coins.',
      '• SEBI studies consistently show ~9 out of 10 individual F&O traders lose money over time, and trying to "double money in months" exposes your core safety cushion to permanent loss.',
      '• Safer path: Keep emergency cash strictly in a liquid bank/sweep account, eliminate high-cost debt first, and only explore high-volatility assets later with a small allocation (e.g. <5% of surplus) you can afford to lose.',
    ].join('\n');
  }

  // 3. Retirement / Senior / Capital Preservation (55+ years or retirement corpus)
  if (
    /\b(retir\w*|senior|pension|swp|55\s*yr|58\s*yr|60\s*yr|62\s*yr|65\s*yr|58\s*year|60\s*year|monthly income from|fixed deposit|annuity)\b/i.test(
      q
    )
  ) {
    return [
      'Near or during retirement, capital protection and predictable monthly cash flow matter far more than chasing high returns:',
      '1. Safety Bucket (2–3 Years Expenses): Park 24–36 months of living costs in Senior Citizen Savings / laddered FDs or liquid funds so market drops never disrupt your monthly budget.',
      '2. Medical Cover Check: Ensure an independent family/senior health policy exists separate from any employer cover that ends at retirement.',
      '3. Inflation-Aware Withdrawal: Keep withdrawals conservative (roughly 4%–5% per year or matched to safe yield) while leaving only a measured long-term growth slice for 10+ year inflation protection. Note: Fixed-rate and market returns vary—review tax rules carefully.',
    ].join('\n');
  }

  // 4. Severe High-Interest Debt / Credit Card / Personal Loan Trap
  if (
    /\b(credit card|personal loan|stuck in.*debt|debt trap|24%|36%|40%|overdue|minimum due|sell.*gold|loan payoff)\b/i.test(
      q
    )
  ) {
    return [
      'When high-interest debt (18%–42% p.a. on credit cards or personal loans) is compounding against you, eliminating it beats almost any investment:',
      '1. Freeze New Card Spend & Keep Mini Buffer: Set aside just 1 month of bare essentials so unexpected bills do not push you back onto credit.',
      '2. Debt Avalanche Method: Pay minimums on every loan, then throw every spare rupee at the single highest-interest balance first (or explore consolidating 36% credit card debt into a much lower-rate structured loan ONLY if you close/lock the card).',
      '3. Pause Non-Mandatory Investing Temporarily: Investing at an uncertain 10% while paying a guaranteed 24% costs net wealth every month. Plug your exact loan rate into "My Wealth Plan" for a payoff timeline.',
    ].join('\n');
  }

  // 5. Education Loan / College Student / Pocket Money / Young Earner
  if (
    /\b(student|college|pocket money|allowance|hostel|18\s*yr|19\s*yr|20\s*yr|21\s*yr|education loan|study loan)\b/i.test(
      q
    )
  ) {
    if (/\beducation loan|study loan\b/i.test(q)) {
      return [
        'Smart approach right after landing a job with an education loan:',
        '• Step 1 (First 3 Months): Build a 3-month essential cash buffer so you never miss an EMI if an emergency hits.',
        '• Step 2 (Rate Check): Compare your education loan interest rate (often 8.5%–11% p.a. with potential 80E deduction under Old Regime) against extra prepayments—even ₹3,000–₹5,000 extra per month cuts years off tenure.',
        '• Step 3 (Dual Split): Once your 3-month cushion is ready, automate regular EMIs + a small monthly SIP habit so your savings muscle starts early alongside debt payoff.',
      ].join('\n');
    }
    return [
      'In college or starting out on pocket money, building money habits and earning skills beats worrying about big portfolio numbers right now:',
      '• Zero Consumer Debt Rule: Avoid Buy-Now-Pay-Later apps and impulse gadget EMIs.',
      '• 3-Jar Split: Keep ~70% for campus essentials, ~15%–20% in a tiny emergency buffer (aim for ₹10,000–₹15,000), and use the rest to fund books, certifications, or side projects.',
      '• Highest Return at 19: Increasing your starting career skill value by ₹15,000/month has a bigger lifetime impact than investing ₹500/month early on.',
    ].join('\n');
  }

  // 6. Single Parent / Newborn / Family Protection (Term + Health Insurance vs Investing)
  if (
    /\b(single mom|single mother|single parent|newborn|baby|pregnant|maternity|career break|term insurance|health insurance|life insurance|family protection|dependents)\b/i.test(
      q
    )
  ) {
    return [
      'Whenever family members or children rely on your income, protection always comes before aggressive investing:',
      '1. Health Insurance First: Ensure comprehensive family health cover (beyond employer-only cover) so a hospital bill never wipes out savings.',
      '2. Pure Term Life Cover: If anyone depends financially on your paycheck or home loan, a simple pure term policy (not bundled endowment/ULIP plans) protects them affordably.',
      '3. Cash Buffer & Gradual Start: Aim for 6 months of household essentials in liquid savings—even starting with ₹1,500–₹3,000/month builds stability steadily over time.',
    ].join('\n');
  }

  // 7. Tax Regime / 80C / Freelancer Irregular Income & Taxes
  if (
    /\b(freelanc\w*|irregular|varies|between.*and|tax|itr|80c|regime|nps|elss|ppf|tds|advance tax)\b/i.test(
      q
    )
  ) {
    const mentionsFreelance = /\b(freelanc\w*|irregular|varies|gig|self[\s-]?employed)\b/i.test(q);
    if (mentionsFreelance) {
      return [
        'Managing variable or freelance income smoothly relies on smoothing out highs and lows:',
        '• Budget on Your Baseline Month: Size fixed rent/EMIs around your lowest reliable earning month (e.g. ₹20k–₹25k), never your peak month.',
        '• Separate Tax & Buffer Vault: Automatically move ~15%–20% of every client invoice into a dedicated account for annual taxes/44ADA estimates, and build an 8–9 month emergency buffer.',
        '• Invest Surplus Above Baseline: In ₹70k–₹90k months, top up your buffer first and invest the excess instead of expanding monthly bills.',
      ].join('\n');
    }
    return [
      'When choosing between the Old and New Tax Regime in India (educational overview—consult a CA for exact filing):',
      '• Compare Total Eligible Deductions: The New Regime gives lower slab rates and standard deduction automatically without locking cash; the Old Regime typically helps only if your verified deductions (HRA, 80C up to ₹1.5L, 80D health, NPS 80CCD(1B), home-loan interest) exceed the regime breakeven threshold.',
      '• Avoid "Tax-Trap" Purchases: Never lock money into low-yield insurance/endowment plans solely for an 80C deduction when simpler tax-efficient options or the New Regime leave more net cash in hand.',
    ].join('\n');
  }

  // 8. Home Loan / Rent vs Buy / Car / Big Loan Decision
  if (
    /\b(home loan|buy.*house|buy.*flat|rent vs buy|renting|buy.*car|car loan|lakh car|marriage|wedding)\b/i.test(
      q
    )
  ) {
    return [
      'Before locking into a big house, wedding, or car EMI, stress-test two simple guardrails:',
      '1. Total EMI Cap (~30%–35% max): Keep all combined EMIs below 30%–35% of net take-home pay so you still have room to save and cover emergencies.',
      '2. Buffer After Down Payment: Never empty 100% of savings into a down payment—always keep 6 months of expenses + EMIs untouched in liquid cash.',
      '3. Depreciating Assets (Cars): Avoid stretching a car loan past 4–5 years; if EMI forces you to pause savings completely, buying a modest/used model or waiting 12 months saves huge interest.',
    ].join('\n');
  }

  // 9. Side Income + Specific Purchase Goal (MacBook, Laptop, Phone, etc.)
  const asksSideIncome =
    /\b(side|hustle|freelanc\w*|extra\s+income|part[\s-]?time|incime|earn\w*|upskill\w*|consult\w*|gig)\b/i.test(
      q
    );
  const asksBigPurchase =
    /\b(macbook|laptop|iphone|phone|bike|gadget|buy|biy|purchas\w*|afford|sinking)\b/i.test(q);

  if (asksSideIncome && asksBigPurchase) {
    return [
      'Funding a big purchase like a laptop or MacBook (~₹1,00,000–₹1,20,000) through side income instead of high-interest EMI or dipping into emergency cash is a smart plan:',
      '1. Dedicated Sinking Fund: Save side earnings in a separate liquid account (e.g., ₹18,000–₹24,000/month hits ₹1.1L in ~5–6 months debt-free).',
      '2. Practical Side Skills: Offer freelance web/UI work, short-form video editing, Canva/design retainers, Excel/SQL data help, or weekend online tutoring—2 small client retainers cover the target cleanly.',
      '3. Guardrail: Keep your core 3–6 month emergency cushion untouched and remember to track side earnings for tax reporting.',
    ].join('\n');
  }

  if (asksSideIncome) {
    return [
      'Building a realistic side income works best when you trade high-leverage skills for measurable client outcomes rather than low-paid hours:',
      '• Service / Retainer Track: Freelance coding, design, performance marketing, financial/Excel automation, or B2B content—1–2 retainers at ₹15,000–₹30,000/month compounds your savings rate fast.',
      '• Career Upskilling Track: Investing 4–5 hours/week in AI tooling, cloud, or sales leadership often lifts core salary 15%–25% with zero extra startup risk.',
      '• Cash Rule: Route at least 50%–70% of extra net earnings straight into your emergency buffer or Wealth Plan goals so lifestyle creep does not absorb the raise.',
    ].join('\n');
  }

  if (asksBigPurchase) {
    return 'For planned upgrades like a laptop or phone (~₹1,00,000+), use a 4–6 month "Sinking Fund" rather than paying 14%–18% interest on credit EMIs or draining your emergency reserve. Split the target price by your timeline (e.g., ₹20,000/month for 5 months) and keep the purchase separate from long-term investments—a clean rule is never buying discretionary tech unless you could pay cash without touching your 3-month safety cushion.';
  }

  // 10. Low / Modest Income or Hinglish Salary Budgeting ("kaise bachau", "18k", "25k", "first job", "sending money home")
  if (
    /\b(bachau|paisa|paise|salary|ghar|first job|tier 2|15k|18k|20k|25k|30k|35k|45k|50k|rent|mom|parents|manage money|how much should i save)\b/i.test(
      q
    )
  ) {
    return [
      'Even on a modest starting salary or while supporting parents at home, a simple priority order builds real control without stress:',
      '1. Essentials + Family Support First: List fixed rent, groceries, utilities, and money sent home so you know your exact fixed baseline.',
      '2. Micro Emergency Cushion: Automate even 10%–15% (₹2,000–₹6,000/month) on salary day into a separate bank/sweep account until you hold 3–6 months of essentials—this stops sudden medical or family shocks from forcing loans.',
      '3. Skill + Savings Growth: Pair consistent small savings with 3–4 hours/week upgrading high-paying work skills; use "My Wealth Plan" to plug in your exact salary, rent, and family remittance for an instant ₹ INR breakdown.',
    ].join('\n');
  }

  if (q.includes('emergency') || q.includes('buffer') || q.includes('save first')) {
    return 'A practical starting rule in India is holding 6 months of essential monthly expenses (rent, groceries, utilities, EMIs) in an instant-access savings or sweep-in liquid account—expanding to 8–9 months if your income is freelance or variable. Complete at least 3 months of buffer before locking surpluses into volatile equity assets.';
  }

  if (q.includes('debt') || q.includes('loan') || q.includes('emi')) {
    return 'When balancing loans and investing, compare guaranteed loan interest against uncertain investment returns. High-cost consumer debt or credit cards (>12% p.a.) usually deserve aggressive payoff using the avalanche method (highest interest rate first), while keeping minimum payments current everywhere. Use "My Wealth Plan" for your exact INR payoff schedule.';
  }

  if (q.includes('sip') || q.includes('invest') || q.includes('mutual fund') || q.includes('10,000') || q.includes('15,000') || q.includes('10000')) {
    return 'Before starting or scaling a monthly SIP, confirm three basics: (1) high-cost debt (>12% APR) is under control, (2) at least 3 months of essential expenses are saved in liquid cash, and (3) basic health/term protection is in place. Once those boxes are ticked, automated monthly contributions on salary day compound powerfully over 10–20 years. Use our Wealth Blueprint Calculator to test your exact crossover year (illustrative only—returns fluctuate).';
  }

  if (/\b(billionaire|habit\w*|principle\w*|wealthy|rich)\b/i.test(q)) {
    return 'Across top Indian and global wealth builders (from Radhakishan Damani and Shiv Nadar to Warren Buffett), three repeatable habits stand out: (1) protect liquidity so you are never a forced seller in downturns, (2) keep fixed personal overhead low so surplus stays high, and (3) consistently compound productive assets and career skills over decades rather than chasing short-term speculation.';
  }

  // Follow-up continuity: if the user gave concrete ₹ figures right after a prior topic
  const nums = parseFollowUpRupeeNumbers(q);
  if (history.length > 0 && nums.length > 0) {
    const primaryAmt = nums[0];
    if (/\b(retir\w*|senior|pension|swp|corpus|monthly income)\b/i.test(combinedForTopic)) {
      const approxMonthly = Math.round((primaryAmt * 0.045) / 12);
      const safetyBucket = Math.round(primaryAmt * 0.25);
      return `Following up with your ${formatInr(primaryAmt, true)} figure: placing roughly 20%–25% (${formatInr(safetyBucket, true)}) into a liquid/FD safety bucket protects 2–3 years of near-term bills, while a conservative ~4%–5% annual withdrawal benchmark points to roughly ${formatInr(approxMonthly)}/month before taxes (actual yields & inflation vary—test scenarios in My Wealth Plan).`;
    }
    return `Got it—using your ${formatInr(primaryAmt, true)} figure as a baseline: first confirm 3–6 months of core essentials are untouched in liquid cash, clear any >12% APR loans, and split remaining monthly surplus into your goal timeline inside "My Wealth Plan" or the Wealth Blueprint Calculator for exact projections.`;
  }

  return 'Good question! To give you a tailored ₹ INR plan—whether you are budgeting pocket money, starting your first job, managing family EMIs, freelancing, or planning retirement—open the 6-step "My Wealth Plan" questionnaire (no sign-up needed), or tell me your monthly income, expenses, and goal right here.';
}
