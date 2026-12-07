// Auto-generated standalone ESM Vercel serverless bundle. Edit sources in api/_src/ and api/_lib/.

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
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function matchesWholeWord(text, term) {
  const clean = term.trim().toLowerCase();
  if (!clean) return false;
  const rx = new RegExp(`\\b${escapeRegex(clean)}\\b`, "i");
  return rx.test(text);
}
var AMBIGUOUS_NAME_PARTS = /* @__PURE__ */ new Set([
  "family",
  "page",
  "bill",
  "gates",
  "slim",
  "mars",
  "knight",
  "dell",
  "cook",
  "price",
  "mark",
  "john",
  "jeff",
  "jack",
  "rob",
  "jim",
  "dan",
  "alice",
  "phil",
  "robin",
  "stephen",
  "sunil",
  "kumar",
  "charles",
  "julia",
  "thomas",
  "william",
  "michael",
  "larry",
  "steve",
  "warren",
  "elon",
  "colin",
  "david",
  "peter",
  "george",
  "henry",
  "singh",
  "kushal",
  "lakshmi",
  "savitri",
  "mukesh",
  "gautam",
  "shiv",
  "dilip",
  "uday",
  "cyrus",
  "murali",
  "sanjiv",
  "radhakishan",
  "bernard",
  "amancio",
  "jensen",
  "carlos",
  "sergey",
  "ma",
  "li",
  "pony",
  "ding",
  "zeng",
  "yanai",
  "huang",
  "zuckerberg"
]);
var DISTINCT_BILLIONAIRE_SURNAMES = /* @__PURE__ */ new Set([
  "musk",
  "bezos",
  "zuckerberg",
  "buffett",
  "ambani",
  "adani",
  "damani",
  "shanghvi",
  "nadar",
  "poonawalla",
  "kotak",
  "mittal",
  "jindal",
  "birla",
  "bloomberg",
  "arnault",
  "ellison",
  "ballmer",
  "walton",
  "ortega",
  "huateng",
  "shanshan",
  "yiming",
  "mateschitz",
  "ferrero",
  "kuehne",
  "aponte",
  "wertheimer",
  "bettencourt",
  "peterffy",
  "ka-shing",
  "bajaj",
  "mistry",
  "divi",
  "schwarzman",
  "brin"
]);
function findMatchedBillionaire(q, topBillionaires) {
  const asksWealthContext = /\b(billionaire|net worth|wealth|richest|fortune|holdings|how rich|ranked|owns|forbes)\b/i.test(q);
  return topBillionaires.find((b) => {
    const cleanFull = b.name.replace(/\(.*?\)|&\s*family|\bfamily\b/gi, "").replace(/\s+/g, " ").trim();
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
        if (last === "bajaj" && !asksWealthContext && !matchesWholeWord(q, "bajaj family")) {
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
function parseFollowUpRupeeNumbers(text) {
  const matches = [...text.matchAll(/₹?\s*(\d+(?:\.\d+)?)\s*(crore|cr|lakh|lac|l|k)?\b/gi)];
  const vals = [];
  for (const m of matches) {
    const raw = Number(m[1]);
    if (!Number.isFinite(raw)) continue;
    const unit = (m[2] || "").toLowerCase();
    let mult = 1;
    if (unit === "crore" || unit === "cr") mult = 1e7;
    else if (unit === "lakh" || unit === "lac" || unit === "l") mult = 1e5;
    else if (unit === "k") mult = 1e3;
    const val = Math.round(raw * mult);
    if (val >= 500) vals.push(val);
  }
  return vals;
}
function buildLocalAdvisorChatReply(question, topBillionaires = [], usdToInr = 92.99, history = [], financialContext) {
  const q = question.toLowerCase().trim();
  const prevUserText = history.filter((t) => t.role === "user").slice(-2).map((t) => t.text.toLowerCase()).join(" ");
  const combinedForTopic = `${prevUserText} ${q}`.trim();
  if (financialContext && /\b(my plan|my numbers|my income|my salary|my debt|my savings|can i afford|based on my)\b/i.test(q)) {
    const cleanProfile = sanitizeFinancialInput(financialContext);
    const m = calculateFinancialMetrics(cleanProfile);
    const affordabilityTip = m.monthlyDisposableCashFlowInr > 0 ? `At your current monthly surplus of ${formatInr(m.monthlyDisposableCashFlowInr)} (${m.savingsRatePct}% savings rate) and ${m.emergencyFundMonthsCovered} months emergency buffer, reserve at least half your surplus for protection/savings before new discretionary spend.` : `Right now your outflows exceed or match income (${formatInr(m.monthlyDisposableCashFlowInr)}/month surplus), so hold off on new discretionary EMIs until you free up positive cash flow.`;
    return `Based on your current Wealth Plan profile (${formatInr(m.monthlyIncomeInr)} monthly income, ${formatInr(m.monthlyLivingExpensesInr)} living costs, ${formatInr(m.totalDebtInr, true)} debt, net worth ${formatInr(m.estimatedNetWorthInr, true)}): ${affordabilityTip}`;
  }
  const matched = findMatchedBillionaire(q, topBillionaires);
  if (matched) {
    const cr = matched.netWorthInrCrore || Math.round(matched.netWorthUsd * usdToInr * 100);
    return `${matched.name} (#${matched.globalRank} Global \xB7 ${matched.countryName}) has an independent estimated net worth of $${matched.netWorthUsd.toFixed(1)}B USD (approx. \u20B9${cr.toLocaleString("en-IN")} Cr at 1 USD = \u20B9${usdToInr}). Primary holdings: ${matched.source}. Wealth breakdown: $${matched.publicEquityUsd.toFixed(1)}B public equity, $${matched.vestedOptionsUsd.toFixed(1)}B vested options, $${matched.privateAssetsUsd.toFixed(1)}B private valuations. Educational takeaway: concentrated ownership in high-growth businesses creates massive upside\u2014and equally large volatility\u2014so personal investors typically balance core index diversification and cash reserves first.`;
  }
  if (/\b(intraday|f&o|options trading|futures|meme\s*coin|crypto|double.*money|double it|quick rich|get rich fast|guaranteed return|betting|casino)\b/i.test(
    q
  )) {
    return [
      "Caution: Never use your emergency savings, rent money, or borrowed credit for intraday F&O, options trading, or volatile meme coins.",
      '\u2022 SEBI studies consistently show ~9 out of 10 individual F&O traders lose money over time, and trying to "double money in months" exposes your core safety cushion to permanent loss.',
      "\u2022 Safer path: Keep emergency cash strictly in a liquid bank/sweep account, eliminate high-cost debt first, and only explore high-volatility assets later with a small allocation (e.g. <5% of surplus) you can afford to lose."
    ].join("\n");
  }
  if (/\b(retir\w*|senior|pension|swp|55\s*yr|58\s*yr|60\s*yr|62\s*yr|65\s*yr|58\s*year|60\s*year|monthly income from|fixed deposit|annuity)\b/i.test(
    q
  )) {
    return [
      "Near or during retirement, capital protection and predictable monthly cash flow matter far more than chasing high returns:",
      "1. Safety Bucket (2\u20133 Years Expenses): Park 24\u201336 months of living costs in Senior Citizen Savings / laddered FDs or liquid funds so market drops never disrupt your monthly budget.",
      "2. Medical Cover Check: Ensure an independent family/senior health policy exists separate from any employer cover that ends at retirement.",
      "3. Inflation-Aware Withdrawal: Keep withdrawals conservative (roughly 4%\u20135% per year or matched to safe yield) while leaving only a measured long-term growth slice for 10+ year inflation protection. Note: Fixed-rate and market returns vary\u2014review tax rules carefully."
    ].join("\n");
  }
  if (/\b(credit card|personal loan|stuck in.*debt|debt trap|24%|36%|40%|overdue|minimum due|sell.*gold|loan payoff)\b/i.test(
    q
  )) {
    return [
      "When high-interest debt (18%\u201342% p.a. on credit cards or personal loans) is compounding against you, eliminating it beats almost any investment:",
      "1. Freeze New Card Spend & Keep Mini Buffer: Set aside just 1 month of bare essentials so unexpected bills do not push you back onto credit.",
      "2. Debt Avalanche Method: Pay minimums on every loan, then throw every spare rupee at the single highest-interest balance first (or explore consolidating 36% credit card debt into a much lower-rate structured loan ONLY if you close/lock the card).",
      '3. Pause Non-Mandatory Investing Temporarily: Investing at an uncertain 10% while paying a guaranteed 24% costs net wealth every month. Plug your exact loan rate into "My Wealth Plan" for a payoff timeline.'
    ].join("\n");
  }
  if (/\b(student|college|pocket money|allowance|hostel|18\s*yr|19\s*yr|20\s*yr|21\s*yr|education loan|study loan)\b/i.test(
    q
  )) {
    if (/\beducation loan|study loan\b/i.test(q)) {
      return [
        "Smart approach right after landing a job with an education loan:",
        "\u2022 Step 1 (First 3 Months): Build a 3-month essential cash buffer so you never miss an EMI if an emergency hits.",
        "\u2022 Step 2 (Rate Check): Compare your education loan interest rate (often 8.5%\u201311% p.a. with potential 80E deduction under Old Regime) against extra prepayments\u2014even \u20B93,000\u2013\u20B95,000 extra per month cuts years off tenure.",
        "\u2022 Step 3 (Dual Split): Once your 3-month cushion is ready, automate regular EMIs + a small monthly SIP habit so your savings muscle starts early alongside debt payoff."
      ].join("\n");
    }
    return [
      "In college or starting out on pocket money, building money habits and earning skills beats worrying about big portfolio numbers right now:",
      "\u2022 Zero Consumer Debt Rule: Avoid Buy-Now-Pay-Later apps and impulse gadget EMIs.",
      "\u2022 3-Jar Split: Keep ~70% for campus essentials, ~15%\u201320% in a tiny emergency buffer (aim for \u20B910,000\u2013\u20B915,000), and use the rest to fund books, certifications, or side projects.",
      "\u2022 Highest Return at 19: Increasing your starting career skill value by \u20B915,000/month has a bigger lifetime impact than investing \u20B9500/month early on."
    ].join("\n");
  }
  if (/\b(single mom|single mother|single parent|newborn|baby|pregnant|maternity|career break|term insurance|health insurance|life insurance|family protection|dependents)\b/i.test(
    q
  )) {
    return [
      "Whenever family members or children rely on your income, protection always comes before aggressive investing:",
      "1. Health Insurance First: Ensure comprehensive family health cover (beyond employer-only cover) so a hospital bill never wipes out savings.",
      "2. Pure Term Life Cover: If anyone depends financially on your paycheck or home loan, a simple pure term policy (not bundled endowment/ULIP plans) protects them affordably.",
      "3. Cash Buffer & Gradual Start: Aim for 6 months of household essentials in liquid savings\u2014even starting with \u20B91,500\u2013\u20B93,000/month builds stability steadily over time."
    ].join("\n");
  }
  if (/\b(freelanc\w*|irregular|varies|between.*and|tax|itr|80c|regime|nps|elss|ppf|tds|advance tax)\b/i.test(
    q
  )) {
    const mentionsFreelance = /\b(freelanc\w*|irregular|varies|gig|self[\s-]?employed)\b/i.test(q);
    if (mentionsFreelance) {
      return [
        "Managing variable or freelance income smoothly relies on smoothing out highs and lows:",
        "\u2022 Budget on Your Baseline Month: Size fixed rent/EMIs around your lowest reliable earning month (e.g. \u20B920k\u2013\u20B925k), never your peak month.",
        "\u2022 Separate Tax & Buffer Vault: Automatically move ~15%\u201320% of every client invoice into a dedicated account for annual taxes/44ADA estimates, and build an 8\u20139 month emergency buffer.",
        "\u2022 Invest Surplus Above Baseline: In \u20B970k\u2013\u20B990k months, top up your buffer first and invest the excess instead of expanding monthly bills."
      ].join("\n");
    }
    return [
      "When choosing between the Old and New Tax Regime in India (educational overview\u2014consult a CA for exact filing):",
      "\u2022 Compare Total Eligible Deductions: The New Regime gives lower slab rates and standard deduction automatically without locking cash; the Old Regime typically helps only if your verified deductions (HRA, 80C up to \u20B91.5L, 80D health, NPS 80CCD(1B), home-loan interest) exceed the regime breakeven threshold.",
      '\u2022 Avoid "Tax-Trap" Purchases: Never lock money into low-yield insurance/endowment plans solely for an 80C deduction when simpler tax-efficient options or the New Regime leave more net cash in hand.'
    ].join("\n");
  }
  if (/\b(home loan|buy.*house|buy.*flat|rent vs buy|renting|buy.*car|car loan|lakh car|marriage|wedding)\b/i.test(
    q
  )) {
    return [
      "Before locking into a big house, wedding, or car EMI, stress-test two simple guardrails:",
      "1. Total EMI Cap (~30%\u201335% max): Keep all combined EMIs below 30%\u201335% of net take-home pay so you still have room to save and cover emergencies.",
      "2. Buffer After Down Payment: Never empty 100% of savings into a down payment\u2014always keep 6 months of expenses + EMIs untouched in liquid cash.",
      "3. Depreciating Assets (Cars): Avoid stretching a car loan past 4\u20135 years; if EMI forces you to pause savings completely, buying a modest/used model or waiting 12 months saves huge interest."
    ].join("\n");
  }
  const asksSideIncome = /\b(side|hustle|freelanc\w*|extra\s+income|part[\s-]?time|incime|earn\w*|upskill\w*|consult\w*|gig)\b/i.test(
    q
  );
  const asksBigPurchase = /\b(macbook|laptop|iphone|phone|bike|gadget|buy|biy|purchas\w*|afford|sinking)\b/i.test(q);
  if (asksSideIncome && asksBigPurchase) {
    return [
      "Funding a big purchase like a laptop or MacBook (~\u20B91,00,000\u2013\u20B91,20,000) through side income instead of high-interest EMI or dipping into emergency cash is a smart plan:",
      "1. Dedicated Sinking Fund: Save side earnings in a separate liquid account (e.g., \u20B918,000\u2013\u20B924,000/month hits \u20B91.1L in ~5\u20136 months debt-free).",
      "2. Practical Side Skills: Offer freelance web/UI work, short-form video editing, Canva/design retainers, Excel/SQL data help, or weekend online tutoring\u20142 small client retainers cover the target cleanly.",
      "3. Guardrail: Keep your core 3\u20136 month emergency cushion untouched and remember to track side earnings for tax reporting."
    ].join("\n");
  }
  if (asksSideIncome) {
    return [
      "Building a realistic side income works best when you trade high-leverage skills for measurable client outcomes rather than low-paid hours:",
      "\u2022 Service / Retainer Track: Freelance coding, design, performance marketing, financial/Excel automation, or B2B content\u20141\u20132 retainers at \u20B915,000\u2013\u20B930,000/month compounds your savings rate fast.",
      "\u2022 Career Upskilling Track: Investing 4\u20135 hours/week in AI tooling, cloud, or sales leadership often lifts core salary 15%\u201325% with zero extra startup risk.",
      "\u2022 Cash Rule: Route at least 50%\u201370% of extra net earnings straight into your emergency buffer or Wealth Plan goals so lifestyle creep does not absorb the raise."
    ].join("\n");
  }
  if (asksBigPurchase) {
    return 'For planned upgrades like a laptop or phone (~\u20B91,00,000+), use a 4\u20136 month "Sinking Fund" rather than paying 14%\u201318% interest on credit EMIs or draining your emergency reserve. Split the target price by your timeline (e.g., \u20B920,000/month for 5 months) and keep the purchase separate from long-term investments\u2014a clean rule is never buying discretionary tech unless you could pay cash without touching your 3-month safety cushion.';
  }
  if (/\b(bachau|paisa|paise|salary|ghar|first job|tier 2|15k|18k|20k|25k|30k|35k|45k|50k|rent|mom|parents|manage money|how much should i save)\b/i.test(
    q
  )) {
    return [
      "Even on a modest starting salary or while supporting parents at home, a simple priority order builds real control without stress:",
      "1. Essentials + Family Support First: List fixed rent, groceries, utilities, and money sent home so you know your exact fixed baseline.",
      "2. Micro Emergency Cushion: Automate even 10%\u201315% (\u20B92,000\u2013\u20B96,000/month) on salary day into a separate bank/sweep account until you hold 3\u20136 months of essentials\u2014this stops sudden medical or family shocks from forcing loans.",
      '3. Skill + Savings Growth: Pair consistent small savings with 3\u20134 hours/week upgrading high-paying work skills; use "My Wealth Plan" to plug in your exact salary, rent, and family remittance for an instant \u20B9 INR breakdown.'
    ].join("\n");
  }
  if (q.includes("emergency") || q.includes("buffer") || q.includes("save first")) {
    return "A practical starting rule in India is holding 6 months of essential monthly expenses (rent, groceries, utilities, EMIs) in an instant-access savings or sweep-in liquid account\u2014expanding to 8\u20139 months if your income is freelance or variable. Complete at least 3 months of buffer before locking surpluses into volatile equity assets.";
  }
  if (q.includes("debt") || q.includes("loan") || q.includes("emi")) {
    return 'When balancing loans and investing, compare guaranteed loan interest against uncertain investment returns. High-cost consumer debt or credit cards (>12% p.a.) usually deserve aggressive payoff using the avalanche method (highest interest rate first), while keeping minimum payments current everywhere. Use "My Wealth Plan" for your exact INR payoff schedule.';
  }
  if (q.includes("sip") || q.includes("invest") || q.includes("mutual fund") || q.includes("10,000") || q.includes("15,000") || q.includes("10000")) {
    return "Before starting or scaling a monthly SIP, confirm three basics: (1) high-cost debt (>12% APR) is under control, (2) at least 3 months of essential expenses are saved in liquid cash, and (3) basic health/term protection is in place. Once those boxes are ticked, automated monthly contributions on salary day compound powerfully over 10\u201320 years. Use our Wealth Blueprint Calculator to test your exact crossover year (illustrative only\u2014returns fluctuate).";
  }
  if (/\b(billionaire|habit\w*|principle\w*|wealthy|rich)\b/i.test(q)) {
    return "Across top Indian and global wealth builders (from Radhakishan Damani and Shiv Nadar to Warren Buffett), three repeatable habits stand out: (1) protect liquidity so you are never a forced seller in downturns, (2) keep fixed personal overhead low so surplus stays high, and (3) consistently compound productive assets and career skills over decades rather than chasing short-term speculation.";
  }
  const nums = parseFollowUpRupeeNumbers(q);
  if (history.length > 0 && nums.length > 0) {
    const primaryAmt = nums[0];
    if (/\b(retir\w*|senior|pension|swp|corpus|monthly income)\b/i.test(combinedForTopic)) {
      const approxMonthly = Math.round(primaryAmt * 0.045 / 12);
      const safetyBucket = Math.round(primaryAmt * 0.25);
      return `Following up with your ${formatInr(primaryAmt, true)} figure: placing roughly 20%\u201325% (${formatInr(safetyBucket, true)}) into a liquid/FD safety bucket protects 2\u20133 years of near-term bills, while a conservative ~4%\u20135% annual withdrawal benchmark points to roughly ${formatInr(approxMonthly)}/month before taxes (actual yields & inflation vary\u2014test scenarios in My Wealth Plan).`;
    }
    return `Got it\u2014using your ${formatInr(primaryAmt, true)} figure as a baseline: first confirm 3\u20136 months of core essentials are untouched in liquid cash, clear any >12% APR loans, and split remaining monthly surplus into your goal timeline inside "My Wealth Plan" or the Wealth Blueprint Calculator for exact projections.`;
  }
  return 'Good question! To give you a tailored \u20B9 INR plan\u2014whether you are budgeting pocket money, starting your first job, managing family EMIs, freelancing, or planning retirement\u2014open the 6-step "My Wealth Plan" questionnaire (no sign-up needed), or tell me your monthly income, expenses, and goal right here.';
}

// api/_lib/wealthService.ts
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

// api/_lib/liveService.ts
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
function resolveDataFile(filename) {
  const moduleDir = path.dirname(fileURLToPath(import.meta.url));
  const candidates = [
    path.resolve(process.cwd(), "public", "live-site", "data", filename),
    path.resolve(process.cwd(), "dist", "data", filename),
    path.resolve(process.cwd(), "data", filename),
    path.resolve(moduleDir, "..", "..", "public", "live-site", "data", filename),
    path.resolve(moduleDir, "..", "public", "live-site", "data", filename),
    path.resolve(moduleDir, "..", "..", "dist", "data", filename)
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return candidates[0];
}
var CACHE_TTL_MS = 15 * 60 * 1e3;
var cachedFx = {
  usdInr: 92.99,
  usdPerEur: 1.0939,
  timestamp: 0,
  updatedUtc: (/* @__PURE__ */ new Date()).toUTCString()
};
var cachedLiveIndex = {
  timestamp: 0,
  data: null
};
async function fetchJsonWithTimeout(url, headers = {}, timeoutMs = 6e3) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const resp = await fetch(url, { headers, signal: controller.signal });
    if (!resp.ok) throw new Error(`HTTP ${resp.status} for ${url}`);
    return await resp.json();
  } finally {
    clearTimeout(timer);
  }
}
async function fetchLiveFxRate(force = false) {
  if (!force && cachedFx.timestamp > 0 && Date.now() - cachedFx.timestamp < CACHE_TTL_MS) {
    return cachedFx;
  }
  const endpoints = [
    "https://open.er-api.com/v6/latest/USD",
    "https://api.exchangerate-api.com/v4/latest/USD"
  ];
  for (const endpoint of endpoints) {
    try {
      const json = await fetchJsonWithTimeout(endpoint, {}, 5e3);
      const inr = Number(json?.rates?.INR);
      const eur = Number(json?.rates?.EUR);
      if (inr > 70 && inr < 125) {
        cachedFx.usdInr = parseFloat(inr.toFixed(2));
        cachedFx.usdPerEur = eur > 0.5 && eur < 1.5 ? parseFloat((1 / eur).toFixed(4)) : cachedFx.usdPerEur;
        cachedFx.timestamp = Date.now();
        cachedFx.updatedUtc = json.time_last_update_utc || (/* @__PURE__ */ new Date()).toUTCString();
        return cachedFx;
      }
    } catch {
    }
  }
  return cachedFx;
}
async function fetchPublicTickerQuote(ticker) {
  const cleanTicker = ticker.replace(".", "-");
  if (process.env.FINNHUB_API_KEY && !ticker.includes(".")) {
    try {
      const url = `https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(ticker)}&token=${encodeURIComponent(process.env.FINNHUB_API_KEY)}`;
      const q = await fetchJsonWithTimeout(url);
      if (q && typeof q.c === "number" && q.c > 0) {
        const prev = q.pc || q.c;
        const pct = prev > 0 ? (q.c - prev) / prev * 100 : 0;
        return {
          priceLocal: q.c,
          dailyChangePct: parseFloat(pct.toFixed(2)),
          source: "finnhub"
        };
      }
    } catch {
    }
  }
  const yhUrl = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(cleanTicker)}?range=5d&interval=1d`;
  const yh = await fetchJsonWithTimeout(yhUrl, {
    "User-Agent": "BillionaireWatch-PublicDataSync/2.0",
    Accept: "application/json"
  });
  const meta = yh?.chart?.result?.[0]?.meta;
  const price = Number(meta?.regularMarketPrice || meta?.previousClose || 0);
  const prevClose = Number(meta?.chartPreviousClose || meta?.previousClose || price);
  if (price > 0) {
    const pct = prevClose > 0 ? (price - prevClose) / prevClose * 100 : 0;
    return {
      priceLocal: price,
      dailyChangePct: parseFloat(pct.toFixed(2)),
      source: "yahoo-finance-v8"
    };
  }
  throw new Error(`No public quote returned for ${ticker}`);
}
function buildSplitsFromList(allNormalized, meta) {
  const rankSort = (a, b) => Number(Boolean(a.isLegacyEstate)) - Number(Boolean(b.isLegacyEstate)) || Number(b.netWorthUsd) - Number(a.netWorthUsd);
  allNormalized.sort(rankSort);
  allNormalized.forEach((b, idx) => {
    b.globalRank = idx + 1;
  });
  const globalTop50 = allNormalized.filter((b) => !b.isLegacyEstate).slice(0, 50).map((b) => ({ ...b }));
  const indiaList = allNormalized.filter((b) => b.country === "IN").sort(rankSort).map((b, idx) => ({ ...b, countryRank: idx + 1, indiaRank: idx + 1 }));
  const usaList = allNormalized.filter((b) => b.country === "US").sort(rankSort).map((b, idx) => ({ ...b, countryRank: idx + 1 }));
  return {
    all: allNormalized,
    billionaires: allNormalized,
    global: globalTop50,
    india: indiaList,
    usa: usaList,
    usdToInr: Number(meta.exchangeRateUsdInr || cachedFx.usdInr),
    eurToUsd: Number(meta.eurToUsd || cachedFx.usdPerEur),
    lastUpdated: String(meta.lastUpdated || (/* @__PURE__ */ new Date()).toISOString()),
    meta
  };
}
function readDiskFallbackPayload() {
  try {
    const cachePath = resolveDataFile("billionaires.json");
    if (!fs.existsSync(cachePath)) return null;
    const raw = JSON.parse(fs.readFileSync(cachePath, "utf8"));
    const rows = Array.isArray(raw?.billionaires) ? raw.billionaires : [];
    if (rows.length === 0) return null;
    const fxUsdInr = Number(raw.usdToInr || raw.meta?.currencyUsdInrRate || cachedFx.usdInr);
    const fxEurToUsd = Number(raw.eurToUsd || cachedFx.usdPerEur);
    const normalized = rows.map((r) => {
      const worthUsd = parseFloat(Number(r.netWorthUsd ?? r.netWorthUSD ?? 0).toFixed(1));
      const id = String(r.id || "");
      const isLegacy = Boolean(r.isLegacyEstate || r.status === "legacy-estate");
      const pct = isLegacy ? 0 : Number(r.dailyChangePct ?? r.dailyChange ?? 0);
      const dailyUsd = isLegacy ? 0 : Number(r.dailyChangeUsd ?? parseFloat((worthUsd * pct / 100).toFixed(2)));
      return {
        id,
        name: String(r.name || ""),
        country: String(r.country || "US"),
        countryName: String(r.countryName || "United States"),
        industry: String(r.industry || "Diversified"),
        netWorth: worthUsd,
        netWorthUsd: worthUsd,
        netWorthUSD: worthUsd,
        publicEquityUsd: Number(r.publicEquityUsd || 0),
        vestedOptionsUsd: Number(r.vestedOptionsUsd || 0),
        privateAssetsUsd: Number(r.privateAssetsUsd || 0),
        netWorthInrCrore: Number(r.netWorthInrCrore || Math.round(worthUsd * fxUsdInr * 100)),
        dailyChange: pct,
        dailyChangePct: pct,
        dailyChangeUsd: dailyUsd,
        perSecondUsd: isLegacy ? 0 : typeof r.perSecondUsd === "number" ? r.perSecondUsd : void 0,
        perSecondInr: isLegacy ? 0 : typeof r.perSecondInr === "number" ? r.perSecondInr : void 0,
        primaryTicker: typeof r.primaryTicker === "string" ? r.primaryTicker : void 0,
        verification: r.verification && typeof r.verification === "object" ? r.verification : void 0,
        source: String(r.source || ""),
        industries: Array.isArray(r.industries) ? r.industries : r.industry ? [String(r.industry)] : [],
        age: typeof r.age === "number" ? r.age : null,
        image: `images/avatars/${id}.jpg`,
        bio: String(r.bio || ""),
        globalRank: Number(r.globalRank || 0),
        countryRank: Number(r.countryRank || 0),
        indiaRank: typeof r.indiaRank === "number" ? r.indiaRank : null,
        profileUrl: `billionaire/${id}`,
        hasDedicatedProfile: true,
        isLegacyEstate: isLegacy,
        status: typeof r.status === "string" ? r.status : isLegacy ? "legacy-estate" : "active",
        passedAway: typeof r.passedAway === "string" ? r.passedAway : void 0,
        disclosures: Array.isArray(r.disclosures) ? r.disclosures : [],
        philanthropy: typeof r.philanthropy === "string" ? r.philanthropy : void 0,
        careerTimeline: Array.isArray(r.careerTimeline) ? r.careerTimeline : void 0,
        historicalYears: Array.isArray(r.historicalYears) ? r.historicalYears : void 0,
        historicalValues: Array.isArray(r.historicalValues) ? r.historicalValues : void 0,
        methodology: "Public SEC Form 4 / Schedule 13D & BSE/NSE promoter filings \xD7 public market quotes + disclosed private tender valuations.",
        sourceAttribution: String(
          raw.meta?.source || "SEC EDGAR, BSE/NSE Filings & Open Equity/FX Market Feeds"
        )
      };
    });
    return buildSplitsFromList(normalized, {
      ...raw.meta || {},
      lastUpdated: raw.meta?.lastUpdated || raw.lastUpdated || (/* @__PURE__ */ new Date()).toISOString(),
      exchangeRateUsdInr: fxUsdInr,
      currencyUsdInrRate: fxUsdInr,
      eurToUsd: fxEurToUsd,
      totalTracked: normalized.length,
      cachedFallback: true
    });
  } catch {
    return null;
  }
}
async function fetchLiveBillionaireIndex(force = false) {
  if (!force && cachedLiveIndex.data && Date.now() - cachedLiveIndex.timestamp < CACHE_TTL_MS) {
    return cachedLiveIndex.data;
  }
  const DISK_TTL_MS = 15 * 60 * 1e3;
  const cachePath = resolveDataFile("billionaires.json");
  if (!force && fs.existsSync(cachePath)) {
    try {
      const diskPayload = readDiskFallbackPayload();
      if (diskPayload) {
        const parsedMs = Date.parse(String(diskPayload.meta?.lastUpdated || ""));
        if (Number.isFinite(parsedMs) && Date.now() - parsedMs < DISK_TTL_MS) {
          cachedLiveIndex.timestamp = Date.now();
          cachedLiveIndex.data = diskPayload;
          return diskPayload;
        }
      }
    } catch {
    }
  }
  const disk = readDiskFallbackPayload();
  if (!disk || !disk.all.length) {
    throw new Error("Billionaires dataset not found.");
  }
  const fx = await fetchLiveFxRate(force);
  const uniqueTickers = /* @__PURE__ */ new Set();
  for (const b of disk.all) {
    if (b.isLegacyEstate) continue;
    for (const d of b.disclosures || []) {
      if (!d.isOption && Number(d.shares) > 100 && d.ticker && !/^(PRIVATE|ESTATE)/i.test(d.ticker)) {
        uniqueTickers.add(d.ticker);
      }
    }
  }
  const quotes = /* @__PURE__ */ new Map();
  let liveQuotesResolved = 0;
  await Promise.all(
    Array.from(uniqueTickers).map(async (ticker) => {
      try {
        const quote = await fetchPublicTickerQuote(ticker);
        quotes.set(ticker, quote);
        liveQuotesResolved++;
      } catch {
      }
    })
  );
  const normalized = disk.all.map((b) => {
    if (b.isLegacyEstate) {
      return {
        ...b,
        netWorth: b.netWorthUsd,
        netWorthUSD: b.netWorthUsd,
        netWorthInrCrore: Math.round(b.netWorthUsd * fx.usdInr * 100),
        dailyChange: 0,
        dailyChangePct: 0,
        dailyChangeUsd: 0,
        perSecondUsd: 0,
        perSecondInr: 0
      };
    }
    let publicEquityB = 0;
    let vestedOptionsB = 0;
    let privateAssetsB = 0;
    let weightedChangeSum = 0;
    let weightedChangeWeight = 0;
    const updatedDisclosures = (b.disclosures || []).map((d) => {
      const ticker = String(d.ticker || "");
      const liveQuote = !d.isOption && Number(d.shares) > 100 && ticker && !/^(PRIVATE|ESTATE)/i.test(ticker) ? quotes.get(ticker) : void 0;
      let valB = Number(d.valueBillions || 0);
      let priceUsd = Number(d.priceUsd || 0);
      if (liveQuote && liveQuote.priceLocal > 0) {
        if (/\.NS$|\.BO$/i.test(ticker)) {
          priceUsd = liveQuote.priceLocal / fx.usdInr;
        } else if (/\.(PA|DE|MC|MI)$/i.test(ticker)) {
          priceUsd = liveQuote.priceLocal * fx.usdPerEur;
        } else {
          priceUsd = liveQuote.priceLocal;
        }
        valB = Number(d.shares) * priceUsd / 1e9;
        weightedChangeSum += valB * liveQuote.dailyChangePct;
        weightedChangeWeight += valB;
      } else {
        weightedChangeSum += valB * Number(b.dailyChangePct || 0);
        weightedChangeWeight += valB;
      }
      if (d.isOption) vestedOptionsB += valB;
      else if (!d.ticker || /^(PRIVATE|ESTATE)/i.test(ticker) || Number(d.shares) <= 100) privateAssetsB += valB;
      else publicEquityB += valB;
      return {
        ...d,
        priceUsd: parseFloat(priceUsd.toFixed(2)),
        valueBillions: parseFloat(valB.toFixed(2))
      };
    });
    const computedTotal = parseFloat((publicEquityB + vestedOptionsB + privateAssetsB).toFixed(1));
    const finalWorthB = liveQuotesResolved > 0 && computedTotal > 0 ? computedTotal : b.netWorthUsd;
    const dailyPct = liveQuotesResolved > 0 && weightedChangeWeight > 0 ? parseFloat((weightedChangeSum / weightedChangeWeight).toFixed(2)) : b.dailyChangePct;
    return {
      ...b,
      netWorth: finalWorthB,
      netWorthUsd: finalWorthB,
      netWorthUSD: finalWorthB,
      publicEquityUsd: parseFloat((liveQuotesResolved > 0 ? publicEquityB : b.publicEquityUsd).toFixed(1)),
      vestedOptionsUsd: parseFloat((liveQuotesResolved > 0 ? vestedOptionsB : b.vestedOptionsUsd).toFixed(1)),
      privateAssetsUsd: parseFloat((liveQuotesResolved > 0 ? privateAssetsB : b.privateAssetsUsd).toFixed(1)),
      netWorthInrCrore: Math.round(finalWorthB * fx.usdInr * 100),
      dailyChange: dailyPct,
      dailyChangePct: dailyPct,
      dailyChangeUsd: parseFloat((finalWorthB * dailyPct / 100).toFixed(2)),
      disclosures: updatedDisclosures
    };
  });
  const payload = buildSplitsFromList(normalized, {
    lastUpdated: (/* @__PURE__ */ new Date()).toISOString(),
    fxUpdatedUtc: fx.updatedUtc,
    exchangeRateUsdInr: fx.usdInr,
    currencyUsdInrRate: fx.usdInr,
    eurToUsd: fx.usdPerEur,
    liveQuotesResolved,
    totalTrackedTickers: uniqueTickers.size,
    totalTracked: normalized.length,
    source: "SEC EDGAR (Form 4 / Schedule 13D), BSE/NSE Disclosures & Open Market/FX APIs",
    sortOrder: "numerical-descending-by-netWorthUsd"
  });
  cachedLiveIndex.timestamp = Date.now();
  cachedLiveIndex.data = payload;
  return payload;
}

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
async function generateAdvisorChatReply(body) {
  const prompt = String(body?.prompt || "").trim().slice(0, 1200);
  if (!prompt) {
    return { status: 400, payload: { error: "Prompt is required" } };
  }
  const rawHistory = Array.isArray(body?.history) ? body.history : [];
  const history = rawHistory.slice(-6).filter(
    (item) => Boolean(item && typeof item === "object")
  ).map((item) => ({
    role: item.role === "advisor" ? "advisor" : "user",
    text: String(item.text || "").trim().slice(0, 800)
  })).filter((item) => item.text.length > 0);
  const rawCtx = body?.financialContext;
  const financialContext = rawCtx && typeof rawCtx === "object" ? sanitizeFinancialInput(rawCtx) : null;
  const contextMetrics = financialContext ? calculateFinancialMetrics(financialContext) : null;
  const preferredCurrency = body?.currency === "USD" || body?.currency === "EUR" ? body.currency : "INR";
  let livePayload = null;
  let fxRate = cachedFx.usdInr;
  try {
    livePayload = await fetchLiveBillionaireIndex(false);
    fxRate = Number(livePayload.meta.exchangeRateUsdInr) || fxRate;
  } catch {
  }
  const ai = getAiClient();
  if (!ai) {
    const localReply2 = buildLocalAdvisorChatReply(
      prompt,
      livePayload?.all || [],
      fxRate,
      history,
      financialContext
    );
    return { status: 200, payload: { reply: localReply2, source: "deterministic-advisor", fxRate } };
  }
  const topSample = (livePayload?.all || []).slice(0, 15).map(
    (b) => `#${b.globalRank} ${b.name} (${b.countryName}): $${b.netWorthUsd}B / \u20B9${b.netWorthInrCrore.toLocaleString("en-IN")} Cr [${b.source}]`
  ).join("\n");
  const combinedAllText = [...history.map((h) => h.text), prompt].join(" ");
  const isAskingAboutBillionaires = /\b(billionaire|musk|bezos|ambani|adani|buffett|gates|zuckerberg|page|brin|jensen|huang|arnault|ellison|walton|damani|nadar|mittal|kotak|net worth|richest|forbes)\b/i.test(
    combinedAllText
  );
  const profileSnippet = financialContext && contextMetrics ? `
User's Synced Financial Profile Summary (use when relevant to their question; ignore if they explicitly describe a different scenario):
- Monthly Income: ${formatInr(contextMetrics.monthlyIncomeInr)} | Living Expenses: ${formatInr(contextMetrics.monthlyLivingExpensesInr)} | Debt EMI: ${formatInr(financialContext.monthlyDebtPaymentsInr)}
- Monthly Surplus: ${formatInr(contextMetrics.monthlyDisposableCashFlowInr)} (${contextMetrics.savingsRatePct}%) | Emergency Cushion: ${contextMetrics.emergencyFundMonthsCovered} mo | Total Debt: ${formatInr(contextMetrics.totalDebtInr, true)} (${financialContext.avgDebtInterestPct}% p.a.) | Stability: ${financialContext.incomeStability}
` : "";
  const historySnippet = history.length > 0 ? `
Recent Conversation History:
${history.map((t) => `${t.role === "user" ? "User" : "Advisor"}: ${t.text}`).join("\n")}
` : "";
  const fullPrompt = `You are "BillionaireWatch \u2014 Your Personal Financial Advisor".
Respond in warm, empathetic, practical language tailored to the user's exact age, life stage, family/gender context, income type, and location (preferred display currency: ${preferredCurrency}, 1 USD = \u20B9${fxRate}; default \u20B9 INR when India/INR fits, or match USD/EUR if they ask in USD/EUR).
Rules:
- Keep answers concise, actionable, and concrete (3\u20136 clear bullets or short paragraphs). No generic filler.
- Adapt carefully to life stage:
  * Students / young earners: pocket money discipline, avoiding BNPL/credit card traps, skill ROI.
  * Early career / single parents / dependents: emergency cash cushion, pure term & health insurance, gradual savings.
  * High-interest debt (credit cards/personal loans): pause risky investing, use Debt Avalanche, protect 1-month mini buffer.
  * Freelancers / irregular income: budget on baseline month, separate tax vault, 8\u20139 month emergency buffer.
  * Near retirement / seniors (55+): capital preservation, 2\u20133 yr liquid safety bucket, senior health cover, conservative withdrawal.
  * Speculation / F&O / "double money fast": warn clearly about loss risks; never risk emergency cash.
  * Hinglish questions: answer in simple, friendly everyday English (or light Hindi/Hinglish terms where helpful).
- Never promise investment returns or give regulated stock/tax/legal advice. Clarify assumptions and uncertainty.
${isAskingAboutBillionaires ? `
Tracked Snapshot (${livePayload?.meta?.lastUpdated || "Cached"}):
${topSample}
Reference accurate filing estimates above if relevant.` : "\nDo NOT bring up random billionaires; focus 100% on answering the user\u2019s personal question directly."}${profileSnippet}${historySnippet}
Current User Question: ${prompt}`;
  try {
    const generateChat = () => withTimeout(
      ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: fullPrompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }
        }
      }),
      8500,
      "Gemini advisor chat"
    );
    let response;
    try {
      response = await generateChat();
    } catch (firstErr) {
      const msg = String(firstErr instanceof Error ? firstErr.message : firstErr);
      if (/429|503|UNAVAILABLE|RESOURCE_EXHAUSTED|fetch/i.test(msg)) {
        await new Promise((r) => setTimeout(r, 400));
        response = await generateChat();
      } else {
        throw firstErr;
      }
    }
    if (response.text) {
      return {
        status: 200,
        payload: {
          reply: response.text,
          source: "gemini-advisor",
          fxRate
        }
      };
    }
  } catch (aiErr) {
    console.warn(
      "[/api/chat] Gemini fallback triggered:",
      aiErr instanceof Error ? aiErr.message : aiErr
    );
  }
  const localReply = buildLocalAdvisorChatReply(
    prompt,
    livePayload?.all || [],
    fxRate,
    history,
    financialContext
  );
  return { status: 200, payload: { reply: localReply, source: "deterministic-advisor", fxRate } };
}

// api/_src/chat.ts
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
    res.status(405).json({ error: "Method not allowed" });
    return;
  }
  let body = {};
  try {
    body = parseJsonBody(req.body);
  } catch {
    res.status(400).json({ error: "Invalid JSON body" });
    return;
  }
  try {
    const { status, payload } = await generateAdvisorChatReply(body);
    res.status(status).json(payload);
  } catch (err) {
    console.error("[/api/chat] Vercel error:", err);
    res.status(200).json({
      reply: buildLocalAdvisorChatReply(String(body?.prompt || ""), []),
      source: "deterministic-advisor"
    });
  }
}
export {
  handler as default
};
