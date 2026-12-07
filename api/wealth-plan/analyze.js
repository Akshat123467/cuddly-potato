// Auto-generated standalone ESM Vercel serverless bundle. Edit sources in api/_src/ and api/_lib/.

// api/_lib/wealthService.ts
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

// src/lib/financialEngine.ts
function sanitizeNonNeg(val, max = 1e12) {
  const num = Number(val);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.min(num, max);
}
function sanitizeFinancialInput(raw) {
  const stability = raw.incomeStability === "variable" || raw.incomeStability === "freelance" || raw.incomeStability === "starting_out" ? raw.incomeStability : "stable";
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
    primaryGoal: String(raw.primaryGoal || "").trim().slice(0, 200) || "Build long-term financial resilience",
    goalTargetAmountInr: sanitizeNonNeg(raw.goalTargetAmountInr),
    goalTargetMonths: Math.min(600, Math.max(1, Math.round(sanitizeNonNeg(raw.goalTargetMonths, 600) || 24))),
    educationLevel: String(raw.educationLevel || "").trim().slice(0, 120),
    primarySkills: String(raw.primarySkills || "").trim().slice(0, 300),
    careerOpportunity: String(raw.careerOpportunity || "").trim().slice(0, 300),
    incomeStability: stability,
    dependentsCount: Math.min(30, Math.round(sanitizeNonNeg(raw.dependentsCount, 30))),
    notes: String(raw.notes || "").trim().slice(0, 1e3)
  };
}
function calculateFinancialMetrics(rawInput) {
  const input = sanitizeFinancialInput(rawInput);
  const monthlyIncomeInr = input.monthlyIncomeInr;
  const monthlyLivingExpensesInr = input.monthlyFixedExpensesInr + input.monthlyVariableExpensesInr;
  const monthlyTotalOutflowInr = monthlyLivingExpensesInr + input.monthlyDebtPaymentsInr;
  const monthlyDisposableCashFlowInr = monthlyIncomeInr - monthlyTotalOutflowInr;
  const savingsRatePct = monthlyIncomeInr > 0 ? parseFloat((monthlyDisposableCashFlowInr / monthlyIncomeInr * 100).toFixed(1)) : 0;
  const liquidAssetsInr = input.cashSavingsInr + input.investmentsInr;
  const totalAssetsInr = liquidAssetsInr + input.propertyAssetsInr + input.otherAssetsInr;
  const totalDebtInr = input.totalDebtInr;
  const estimatedNetWorthInr = totalAssetsInr - totalDebtInr;
  const debtToIncomePct = monthlyIncomeInr > 0 ? parseFloat((input.monthlyDebtPaymentsInr / monthlyIncomeInr * 100).toFixed(1)) : totalDebtInr > 0 ? 100 : 0;
  let estimatedDebtPayoffMonths = null;
  if (totalDebtInr <= 0) {
    estimatedDebtPayoffMonths = 0;
  } else if (input.monthlyDebtPaymentsInr > 0) {
    const r = input.avgDebtInterestPct / 100 / 12;
    if (r === 0) {
      estimatedDebtPayoffMonths = Math.ceil(totalDebtInr / input.monthlyDebtPaymentsInr);
    } else if (input.monthlyDebtPaymentsInr > totalDebtInr * r) {
      const months = -Math.log(1 - totalDebtInr * r / input.monthlyDebtPaymentsInr) / Math.log(1 + r);
      estimatedDebtPayoffMonths = Math.ceil(months);
    } else {
      estimatedDebtPayoffMonths = null;
    }
  }
  const baseMonths = input.incomeStability === "variable" || input.incomeStability === "freelance" ? 8 : 6;
  const emergencyFundTargetMonths = Math.min(12, baseMonths + (input.dependentsCount > 1 ? 1 : 0));
  const rawEssentialNeed = input.monthlyFixedExpensesInr + input.monthlyDebtPaymentsInr > 0 ? input.monthlyFixedExpensesInr + input.monthlyDebtPaymentsInr : input.monthlyVariableExpensesInr > 0 ? input.monthlyVariableExpensesInr : input.monthlyIncomeInr > 0 ? Math.round(input.monthlyIncomeInr * 0.5) : 5e3;
  const essentialMonthlyNeed = Math.max(1e3, rawEssentialNeed);
  const emergencyFundTargetInr = Math.round(essentialMonthlyNeed * emergencyFundTargetMonths);
  const emergencyFundMonthsCovered = parseFloat(
    (input.cashSavingsInr / essentialMonthlyNeed).toFixed(1)
  );
  const emergencyFundProgressPct = emergencyFundTargetInr > 0 ? Math.min(100, parseFloat((input.cashSavingsInr / emergencyFundTargetInr * 100).toFixed(1))) : 100;
  const goalMonths = Math.max(1, input.goalTargetMonths || 24);
  const requiredMonthlySavingForGoalInr = input.goalTargetAmountInr > 0 ? Math.round(input.goalTargetAmountInr / goalMonths) : 0;
  let projectedGoalMonthsAtCurrentSurplus = null;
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
  const projectRemainingDebtAfterMonths = (months) => {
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
  const project5Years = (annualRate) => {
    let bal = Math.max(0, liquidAssetsInr);
    const r = annualRate / 12;
    for (let i = 0; i < 60; i++) {
      bal = Math.max(0, bal * (1 + r) + monthlyDisposableCashFlowInr);
    }
    return Math.round(bal + input.propertyAssetsInr + input.otherAssetsInr - remainingDebtIn60Months);
  };
  const fiveYearProjectedNetWorthConservativeInr = project5Years(0.06);
  const fiveYearProjectedNetWorthModerateInr = project5Years(0.1);
  const cashRunwayMonths = monthlyDisposableCashFlowInr < 0 ? parseFloat((liquidAssetsInr / Math.abs(monthlyDisposableCashFlowInr)).toFixed(1)) : null;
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
    healthScore
  };
}
function formatInr(amount, compact = false) {
  const num = Number(amount) || 0;
  const sign = num < 0 ? "-" : "";
  const abs = Math.abs(num);
  if (compact) {
    if (abs >= 1e7) {
      return `${sign}\u20B9${(abs / 1e7).toFixed(2)} Cr`;
    }
    if (abs >= 1e5) {
      return `${sign}\u20B9${(abs / 1e5).toFixed(2)} L`;
    }
  }
  return `${sign}\u20B9${Math.round(abs).toLocaleString("en-IN")}`;
}
function buildDeterministicWealthReport(rawInput, metrics) {
  const input = sanitizeFinancialInput(rawInput);
  const surplusText = metrics.monthlyDisposableCashFlowInr >= 0 ? `a positive monthly surplus of ${formatInr(metrics.monthlyDisposableCashFlowInr)} (${metrics.savingsRatePct}% of monthly income)` : `a monthly cash flow deficit of ${formatInr(Math.abs(metrics.monthlyDisposableCashFlowInr))}`;
  const strengths = [];
  const areasToImprove = [];
  const potentialRisks = [];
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
    strengths.push("Zero consumer or loan debt gives you complete capital flexibility.");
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
      "No dedicated investment assets recorded yet. Even modest automated monthly index allocations build compounding momentum once your emergency buffer hits 3 months."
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
  if (input.incomeStability === "variable" || input.incomeStability === "freelance") {
    potentialRisks.push(
      "Variable/freelance earnings fluctuate across quarters\u2014fixed EMIs or lifestyle expenses should be sized to your lowest-earning months."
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
      "Lifestyle inflation and concentrated single-asset exposure can quietly erode real purchasing power over multi-year horizons."
    );
  }
  const actions30 = [
    metrics.monthlyDisposableCashFlowInr < 0 ? `Audit variable expenses (${formatInr(input.monthlyVariableExpensesInr)}/month) immediately to recover positive monthly cash flow (current deficit: ${formatInr(Math.abs(metrics.monthlyDisposableCashFlowInr))}/month).` : metrics.monthlyDisposableCashFlowInr === 0 ? "Unlock an initial \u20B91,500\u2013\u20B93,000/month surplus by cutting unused subscriptions or discretionary spend before automating investments." : `Automate a separate transfer of ${formatInr(Math.max(500, Math.round(metrics.monthlyDisposableCashFlowInr * 0.5)))} on salary/income day before discretionary spending.`,
    metrics.emergencyFundMonthsCovered < 3 ? `Direct monthly surplus into a liquid savings/sweep account until you reach ${formatInr(Math.round(metrics.emergencyFundTargetInr * 0.5))} (3 months buffer).` : "Confirm adequate personal health cover and pure term protection for dependents before increasing illiquid commitments.",
    "Review every recurring subscription and high-cost EMI (>11% APR) and rank debts by interest rate for structured payoff."
  ];
  const actions90 = [
    input.totalDebtInr > 0 && input.avgDebtInterestPct >= 10 ? `Apply the debt-avalanche method: route extra cash above minimum EMIs toward your highest-rate debt (${formatInr(input.totalDebtInr)} total).` : `Scale diversified, low-cost long-term investment contributions steadily toward ${formatInr(metrics.requiredMonthlySavingForGoalInr)}/month as buffer stabilizes.`,
    input.careerOpportunity ? `Execute a 90-day skill sprint focused on: ${input.careerOpportunity}.` : "Document measurable work outcomes to prepare for a compensation review or higher-value skill track.",
    "Re-run your BillionaireWatch financial snapshot after 90 days to measure net worth and emergency-buffer movement."
  ];
  const careerOpportunities = [
    input.primarySkills ? `Deepen pricing power around your core capabilities (${input.primarySkills}) by bundling measurable business outcomes rather than hours.` : "Identify one high-leverage technical or analytical skill in your domain that expands monthly earning capacity.",
    input.careerOpportunity ? `Pursue your stated opportunity\u2014"${input.careerOpportunity}"\u2014with a concrete weekly milestone schedule.` : "Allocate 3\u20134 hours weekly toward certifications, portfolio projects, or communication skills to outpace inflation through career growth.",
    "For early- and mid-stage wealth builders, increasing active earning power + savings rate typically creates faster net worth progress than chasing speculative returns."
  ];
  const inflationNote = input.goalTargetMonths >= 60 ? ` Because this horizon spans ${(input.goalTargetMonths / 12).toFixed(1)} years, test ~6% annual inflation impact inside the Wealth Blueprint calculator so your future purchasing power matches expectations.` : "";
  const goalSummaryText = input.goalTargetAmountInr > 0 ? `Your stated goal ("${input.primaryGoal}") targets ${formatInr(input.goalTargetAmountInr, true)} over ${input.goalTargetMonths} months (a baseline non-compounded pace of ${formatInr(metrics.requiredMonthlySavingForGoalInr)}/month). ${metrics.projectedGoalMonthsAtCurrentSurplus !== null ? `At your current surplus of ${formatInr(Math.max(0, metrics.monthlyDisposableCashFlowInr))}/month, illustrative scenarios suggest reaching this pool in ~${metrics.projectedGoalMonthsAtCurrentSurplus} months assuming steady contributions and a hypothetical 7.5% annualized blended yield.` : "Because current surplus is zero or negative, restoring positive monthly cash flow is prerequisite Step 1 before locking in a fixed goal timeline."}${inflationNote}` : `Focus on shifting net worth from ${formatInr(metrics.estimatedNetWorthInr, true)} toward a positive multi-year compounding base by protecting emergency reserves and maintaining steady savings.`;
  return {
    executiveSummary: `On a monthly income of ${formatInr(metrics.monthlyIncomeInr)}, you currently generate ${surplusText}. Your estimated net worth stands at ${formatInr(metrics.estimatedNetWorthInr, true)}, with ${metrics.emergencyFundMonthsCovered} months of emergency cash coverage and a financial health score of ${metrics.healthScore}/100.`,
    currentFinancialSituation: `Monthly living expenses total ${formatInr(metrics.monthlyLivingExpensesInr)} (fixed ${formatInr(input.monthlyFixedExpensesInr)} + variable ${formatInr(input.monthlyVariableExpensesInr)}), plus ${formatInr(input.monthlyDebtPaymentsInr)} in debt payments, leaving ${formatInr(metrics.monthlyDisposableCashFlowInr)} net monthly cash flow. Total assets of ${formatInr(metrics.totalAssetsInr, true)} minus ${formatInr(metrics.totalDebtInr, true)} in liabilities produce an estimated net worth of ${formatInr(metrics.estimatedNetWorthInr, true)}.`,
    strengths,
    areasToImprove,
    potentialRisks,
    personalizedWealthPrinciples: [
      {
        principle: "Protect downside liquidity before compounding upside",
        inspirationSource: "Warren Buffett & Berkshire Cash Discipline",
        practicalMeaning: "Long-term compounding only works when you are never forced to sell investments at a bad time\u2014your emergency fund acts as your personal balance-sheet moat."
      },
      {
        principle: "Reinvest core cash flows & keep fixed overhead lean",
        inspirationSource: "Radhakishan Damani & Shiv Nadar Principles",
        practicalMeaning: "Avoiding premature debt-fueled lifestyle expansion leaves higher monthly surplus available to accumulate productive, low-cost assets consistently."
      },
      {
        principle: "Expand earning skill capital alongside portfolio savings",
        inspirationSource: "Founder & Builder Wealth Playbook",
        practicalMeaning: "Skills and domain expertise generate recurring cash flow that funds your savings engine year after year, reducing reliance on short-term market swings."
      }
    ],
    actionsNext30Days: actions30,
    actionsNext90Days: actions90,
    careerAndSkillOpportunities: careerOpportunities,
    longTermFinancialGoals: goalSummaryText,
    assumptionsAndDisclaimer: "Educational Analysis Only: BillionaireWatch provides deterministic arithmetic and educational financial modeling, not regulated investment, tax, or legal advice. Illustrative 5-year projections (6% conservative / 10% moderate p.a.) are mathematical examples only\u2014actual market returns fluctuate and are never guaranteed. Consult a SEBI-registered investment advisor (RIA) or certified financial planner before product selection."
  };
}

// api/_lib/liveService.ts
var CACHE_TTL_MS = 15 * 60 * 1e3;
var cachedFx = {
  usdInr: 92.99,
  usdPerEur: 1.0939,
  timestamp: 0,
  updatedUtc: (/* @__PURE__ */ new Date()).toUTCString()
};

// api/_lib/wealthService.ts
function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build"
      }
    }
  });
}
async function withTimeout(promise, timeoutMs, label) {
  let timer;
  try {
    return await Promise.race([
      promise,
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error(`${label} timed out after ${timeoutMs}ms`)), timeoutMs);
      })
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}
var WEALTH_PLAN_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    executiveSummary: { type: Type.STRING },
    currentFinancialSituation: { type: Type.STRING },
    strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
    areasToImprove: { type: Type.ARRAY, items: { type: Type.STRING } },
    potentialRisks: { type: Type.ARRAY, items: { type: Type.STRING } },
    personalizedWealthPrinciples: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          principle: { type: Type.STRING },
          inspirationSource: { type: Type.STRING },
          practicalMeaning: { type: Type.STRING }
        },
        required: ["principle", "inspirationSource", "practicalMeaning"]
      }
    },
    actionsNext30Days: { type: Type.ARRAY, items: { type: Type.STRING } },
    actionsNext90Days: { type: Type.ARRAY, items: { type: Type.STRING } },
    careerAndSkillOpportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
    longTermFinancialGoals: { type: Type.STRING },
    assumptionsAndDisclaimer: { type: Type.STRING }
  },
  required: [
    "executiveSummary",
    "currentFinancialSituation",
    "strengths",
    "areasToImprove",
    "potentialRisks",
    "personalizedWealthPrinciples",
    "actionsNext30Days",
    "actionsNext90Days",
    "careerAndSkillOpportunities",
    "longTermFinancialGoals",
    "assumptionsAndDisclaimer"
  ]
};
function isValidWealthPlanSections(obj) {
  if (!obj || typeof obj !== "object") return false;
  const r = obj;
  return typeof r.executiveSummary === "string" && r.executiveSummary.length > 10 && typeof r.currentFinancialSituation === "string" && Array.isArray(r.strengths) && r.strengths.length > 0 && Array.isArray(r.areasToImprove) && Array.isArray(r.potentialRisks) && Array.isArray(r.personalizedWealthPrinciples) && r.personalizedWealthPrinciples.length > 0 && Array.isArray(r.actionsNext30Days) && r.actionsNext30Days.length > 0 && Array.isArray(r.actionsNext90Days) && r.actionsNext90Days.length > 0 && Array.isArray(r.careerAndSkillOpportunities) && typeof r.longTermFinancialGoals === "string" && typeof r.assumptionsAndDisclaimer === "string";
}
async function analyzeWealthPlanPayload(rawInputs) {
  const inputs = sanitizeFinancialInput(
    rawInputs && typeof rawInputs === "object" ? rawInputs : {}
  );
  const metrics = calculateFinancialMetrics(inputs);
  const fallbackSections = buildDeterministicWealthReport(inputs, metrics);
  const ai = getAiClient();
  if (!ai) {
    return {
      ok: true,
      sourceMode: "deterministic-fallback",
      inputs,
      metrics,
      sections: fallbackSections
    };
  }
  const promptContext = `You are "BillionaireWatch Personal Financial Advisor", an approachable, realistic financial educator focused on India (currency: INR \u20B9).
Analyze ONLY the exact user financial facts and deterministic calculations provided below. Do NOT invent any additional numbers, income, or accounts.
Strict Rules:
- Never promise investment returns or guarantee outcomes.
- Never recommend specific stocks, crypto, or regulated financial products\u2014keep guidance strictly educational and risk-aware.
- Frame billionaire wealth-building habits purely as educational inspiration (e.g., cash cushion discipline, low fixed overhead, long-term compounding, skill capital).
- Use plain, encouraging everyday language and exact \u20B9 INR figures from the metrics below.

User Facts:
- Monthly Income: ${formatInr(inputs.monthlyIncomeInr)}
- Monthly Fixed Expenses: ${formatInr(inputs.monthlyFixedExpensesInr)}
- Monthly Variable Expenses: ${formatInr(inputs.monthlyVariableExpensesInr)}
- Cash & Liquid Savings: ${formatInr(inputs.cashSavingsInr)}
- Investments: ${formatInr(inputs.investmentsInr)}
- Property & Other Assets: ${formatInr(inputs.propertyAssetsInr + inputs.otherAssetsInr)}
- Total Debt: ${formatInr(inputs.totalDebtInr)} (Monthly Debt Payments: ${formatInr(inputs.monthlyDebtPaymentsInr)}, Avg Interest: ${inputs.avgDebtInterestPct}%)
- Primary Financial Goal: "${inputs.primaryGoal}" (Target: ${formatInr(inputs.goalTargetAmountInr)} in ${inputs.goalTargetMonths} months)
- Education: ${inputs.educationLevel || "Not provided"}
- Skills: ${inputs.primarySkills || "Not provided"}
- Career Opportunity: ${inputs.careerOpportunity || "Not provided"}
- Income Stability: ${inputs.incomeStability}, Dependents: ${inputs.dependentsCount}

Deterministic Calculated Metrics (AUTHORITATIVE):
- Monthly Total Outflow: ${formatInr(metrics.monthlyTotalOutflowInr)}
- Monthly Cash Flow Surplus/Deficit: ${formatInr(metrics.monthlyDisposableCashFlowInr)}
- Savings Rate: ${metrics.savingsRatePct}%
- Estimated Net Worth: ${formatInr(metrics.estimatedNetWorthInr)}
- Debt-to-Income Ratio: ${metrics.debtToIncomePct}%
- Estimated Debt Payoff Months: ${metrics.estimatedDebtPayoffMonths === null ? "Unable to cover interest at current EMI" : metrics.estimatedDebtPayoffMonths + " months"}
- Emergency Fund Coverage: ${metrics.emergencyFundMonthsCovered} months vs recommended ${metrics.emergencyFundTargetMonths} months (${formatInr(metrics.emergencyFundTargetInr)})
- Monthly Cash Deficit Runway: ${metrics.cashRunwayMonths === null ? "Positive or break-even monthly cash flow" : `~${metrics.cashRunwayMonths} months before cash depletion at current deficit`}
- Financial Health Score: ${metrics.healthScore}/100`;
  try {
    const generatePlan = () => withTimeout(
      ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: promptContext,
        config: {
          responseMimeType: "application/json",
          responseSchema: WEALTH_PLAN_SCHEMA,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }
        }
      }),
      12e3,
      "Gemini wealth-plan analyze"
    );
    let response;
    try {
      response = await generatePlan();
    } catch (firstErr) {
      const msg = String(firstErr instanceof Error ? firstErr.message : firstErr);
      if (/429|503|UNAVAILABLE|RESOURCE_EXHAUSTED|fetch/i.test(msg)) {
        await new Promise((r) => setTimeout(r, 400));
        response = await generatePlan();
      } else {
        throw firstErr;
      }
    }
    const parsed = JSON.parse(response.text || "{}");
    if (isValidWealthPlanSections(parsed)) {
      return {
        ok: true,
        sourceMode: "gemini",
        inputs,
        metrics,
        sections: parsed
      };
    }
  } catch (aiErr) {
    console.warn(
      "[/api/wealth-plan/analyze] Gemini fallback triggered:",
      aiErr instanceof Error ? aiErr.message : aiErr
    );
  }
  return {
    ok: true,
    sourceMode: "deterministic-fallback",
    inputs,
    metrics,
    sections: fallbackSections
  };
}

// api/_src/wealth-plan/analyze.ts
function parseJsonBody(raw) {
  if (Buffer.isBuffer(raw)) {
    return JSON.parse(raw.toString("utf8"));
  }
  if (typeof raw === "string") {
    return JSON.parse(raw);
  }
  if (raw && typeof raw === "object") {
    return raw;
  }
  return {};
}
async function handler(req, res) {
  if (req.method && req.method !== "POST") {
    res.status(405).json({ ok: false, error: "Method not allowed" });
    return;
  }
  let body = {};
  try {
    body = parseJsonBody(req.body);
  } catch {
    res.status(400).json({ ok: false, error: "Invalid JSON body" });
    return;
  }
  const rawInputs = body?.inputs;
  if (!rawInputs || typeof rawInputs !== "object") {
    res.status(400).json({ ok: false, error: "Financial inputs payload is required." });
    return;
  }
  try {
    const result = await analyzeWealthPlanPayload(rawInputs);
    res.status(200).json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unable to analyze wealth plan";
    res.status(500).json({ ok: false, error: message });
  }
}
export {
  handler as default
};
