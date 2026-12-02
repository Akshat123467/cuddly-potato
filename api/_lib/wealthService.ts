import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  buildDeterministicWealthReport,
  buildLocalAdvisorChatReply,
  calculateFinancialMetrics,
  formatInr,
  sanitizeFinancialInput,
  type AdvisorChatTurn,
} from '../../src/lib/financialEngine';
import type { FinancialProfileInput, WealthPlanSections } from '../../src/types/wealth';
import { cachedFx, fetchLiveBillionaireIndex, type LivePayload } from './liveService';

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error(`${label} timed out after ${timeoutMs}ms`)), timeoutMs);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

const WEALTH_PLAN_SCHEMA = {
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
          practicalMeaning: { type: Type.STRING },
        },
        required: ['principle', 'inspirationSource', 'practicalMeaning'],
      },
    },
    actionsNext30Days: { type: Type.ARRAY, items: { type: Type.STRING } },
    actionsNext90Days: { type: Type.ARRAY, items: { type: Type.STRING } },
    careerAndSkillOpportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
    longTermFinancialGoals: { type: Type.STRING },
    assumptionsAndDisclaimer: { type: Type.STRING },
  },
  required: [
    'executiveSummary',
    'currentFinancialSituation',
    'strengths',
    'areasToImprove',
    'potentialRisks',
    'personalizedWealthPrinciples',
    'actionsNext30Days',
    'actionsNext90Days',
    'careerAndSkillOpportunities',
    'longTermFinancialGoals',
    'assumptionsAndDisclaimer',
  ],
};

function isValidWealthPlanSections(obj: unknown): obj is WealthPlanSections {
  if (!obj || typeof obj !== 'object') return false;
  const r = obj as Record<string, unknown>;
  return (
    typeof r.executiveSummary === 'string' &&
    r.executiveSummary.length > 10 &&
    typeof r.currentFinancialSituation === 'string' &&
    Array.isArray(r.strengths) &&
    r.strengths.length > 0 &&
    Array.isArray(r.areasToImprove) &&
    Array.isArray(r.potentialRisks) &&
    Array.isArray(r.personalizedWealthPrinciples) &&
    r.personalizedWealthPrinciples.length > 0 &&
    Array.isArray(r.actionsNext30Days) &&
    r.actionsNext30Days.length > 0 &&
    Array.isArray(r.actionsNext90Days) &&
    r.actionsNext90Days.length > 0 &&
    Array.isArray(r.careerAndSkillOpportunities) &&
    typeof r.longTermFinancialGoals === 'string' &&
    typeof r.assumptionsAndDisclaimer === 'string'
  );
}

export async function analyzeWealthPlanPayload(rawInputs: unknown) {
  const inputs = sanitizeFinancialInput(
    rawInputs && typeof rawInputs === 'object' ? (rawInputs as Partial<FinancialProfileInput>) : {}
  );
  const metrics = calculateFinancialMetrics(inputs);
  const fallbackSections = buildDeterministicWealthReport(inputs, metrics);
  const ai = getAiClient();

  if (!ai) {
    return {
      ok: true,
      sourceMode: 'deterministic-fallback' as const,
      inputs,
      metrics,
      sections: fallbackSections,
    };
  }

  const promptContext = `You are "BillionaireWatch Personal Financial Advisor", an approachable, realistic financial educator focused on India (currency: INR ₹).
Analyze ONLY the exact user financial facts and deterministic calculations provided below. Do NOT invent any additional numbers, income, or accounts.
Strict Rules:
- Never promise investment returns or guarantee outcomes.
- Never recommend specific stocks, crypto, or regulated financial products—keep guidance strictly educational and risk-aware.
- Frame billionaire wealth-building habits purely as educational inspiration (e.g., cash cushion discipline, low fixed overhead, long-term compounding, skill capital).
- Use plain, encouraging everyday language and exact ₹ INR figures from the metrics below.

User Facts:
- Monthly Income: ${formatInr(inputs.monthlyIncomeInr)}
- Monthly Fixed Expenses: ${formatInr(inputs.monthlyFixedExpensesInr)}
- Monthly Variable Expenses: ${formatInr(inputs.monthlyVariableExpensesInr)}
- Cash & Liquid Savings: ${formatInr(inputs.cashSavingsInr)}
- Investments: ${formatInr(inputs.investmentsInr)}
- Property & Other Assets: ${formatInr(inputs.propertyAssetsInr + inputs.otherAssetsInr)}
- Total Debt: ${formatInr(inputs.totalDebtInr)} (Monthly Debt Payments: ${formatInr(inputs.monthlyDebtPaymentsInr)}, Avg Interest: ${inputs.avgDebtInterestPct}%)
- Primary Financial Goal: "${inputs.primaryGoal}" (Target: ${formatInr(inputs.goalTargetAmountInr)} in ${inputs.goalTargetMonths} months)
- Education: ${inputs.educationLevel || 'Not provided'}
- Skills: ${inputs.primarySkills || 'Not provided'}
- Career Opportunity: ${inputs.careerOpportunity || 'Not provided'}
- Income Stability: ${inputs.incomeStability}, Dependents: ${inputs.dependentsCount}

Deterministic Calculated Metrics (AUTHORITATIVE):
- Monthly Total Outflow: ${formatInr(metrics.monthlyTotalOutflowInr)}
- Monthly Cash Flow Surplus/Deficit: ${formatInr(metrics.monthlyDisposableCashFlowInr)}
- Savings Rate: ${metrics.savingsRatePct}%
- Estimated Net Worth: ${formatInr(metrics.estimatedNetWorthInr)}
- Debt-to-Income Ratio: ${metrics.debtToIncomePct}%
- Estimated Debt Payoff Months: ${metrics.estimatedDebtPayoffMonths === null ? 'Unable to cover interest at current EMI' : metrics.estimatedDebtPayoffMonths + ' months'}
- Emergency Fund Coverage: ${metrics.emergencyFundMonthsCovered} months vs recommended ${metrics.emergencyFundTargetMonths} months (${formatInr(metrics.emergencyFundTargetInr)})
- Monthly Cash Deficit Runway: ${metrics.cashRunwayMonths === null ? 'Positive or break-even monthly cash flow' : `~${metrics.cashRunwayMonths} months before cash depletion at current deficit`}
- Financial Health Score: ${metrics.healthScore}/100`;

  try {
    const generatePlan = () =>
      withTimeout(
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: promptContext,
          config: {
            responseMimeType: 'application/json',
            responseSchema: WEALTH_PLAN_SCHEMA,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        }),
        12000,
        'Gemini wealth-plan analyze'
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

    const parsed = JSON.parse(response.text || '{}');
    if (isValidWealthPlanSections(parsed)) {
      return {
        ok: true,
        sourceMode: 'gemini' as const,
        inputs,
        metrics,
        sections: parsed,
      };
    }
  } catch (aiErr) {
    console.warn(
      '[/api/wealth-plan/analyze] Gemini fallback triggered:',
      aiErr instanceof Error ? aiErr.message : aiErr
    );
  }

  return {
    ok: true,
    sourceMode: 'deterministic-fallback' as const,
    inputs,
    metrics,
    sections: fallbackSections,
  };
}

export async function verifyBillionaireHoldings(name: string) {
  const ai = getAiClient();
  if (!ai) {
    return {
      ok: false,
      reason: 'no-gemini-key',
      message: 'Live Google Search verification requires GEMINI_API_KEY on the server.',
    };
  }

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `Summarize ${name}'s latest publicly disclosed equity holdings (SEC Form 4 / Schedule 13D / BSE or NSE shareholding filings) and valuation drivers cleanly as an educational note.`,
    config: {
      tools: [{ googleSearch: {} }],
    },
  });

  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
  const sources = chunks
    .map((c) => {
      const web = c.web;
      return web?.uri ? { title: web.title || web.uri, url: web.uri } : null;
    })
    .filter((s): s is { title: string; url: string } => s !== null);

  return {
    ok: true,
    name,
    summary: response.text || '',
    sources,
    verifiedAt: new Date().toISOString(),
  };
}

export async function generateAdvisorChatReply(body: Record<string, unknown>) {
  const prompt = String(body?.prompt || '').trim().slice(0, 1200);
  if (!prompt) {
    return { status: 400, payload: { error: 'Prompt is required' } };
  }

  const rawHistory: unknown[] = Array.isArray(body?.history) ? body.history : [];
  const history: AdvisorChatTurn[] = rawHistory
    .slice(-6)
    .filter(
      (item: unknown): item is { role?: unknown; text?: unknown } =>
        Boolean(item && typeof item === 'object')
    )
    .map((item: { role?: unknown; text?: unknown }) => ({
      role: item.role === 'advisor' ? ('advisor' as const) : ('user' as const),
      text: String(item.text || '').trim().slice(0, 800),
    }))
    .filter((item: AdvisorChatTurn) => item.text.length > 0);

  const rawCtx = body?.financialContext;
  const financialContext: FinancialProfileInput | null =
    rawCtx && typeof rawCtx === 'object' ? sanitizeFinancialInput(rawCtx as Partial<FinancialProfileInput>) : null;
  const contextMetrics = financialContext ? calculateFinancialMetrics(financialContext) : null;
  const preferredCurrency =
    body?.currency === 'USD' || body?.currency === 'EUR' ? body.currency : 'INR';

  let livePayload: LivePayload | null = null;
  let fxRate = cachedFx.usdInr;
  try {
    livePayload = await fetchLiveBillionaireIndex(false);
    fxRate = Number(livePayload.meta.exchangeRateUsdInr) || fxRate;
  } catch {
    // Non-blocking enrichment
  }

  const ai = getAiClient();
  if (!ai) {
    const localReply = buildLocalAdvisorChatReply(
      prompt,
      livePayload?.all || [],
      fxRate,
      history,
      financialContext
    );
    return { status: 200, payload: { reply: localReply, source: 'deterministic-advisor', fxRate } };
  }

  const topSample = (livePayload?.all || [])
    .slice(0, 15)
    .map(
      (b) =>
        `#${b.globalRank} ${b.name} (${b.countryName}): $${b.netWorthUsd}B / ₹${b.netWorthInrCrore.toLocaleString('en-IN')} Cr [${b.source}]`
    )
    .join('\n');

  const combinedAllText = [...history.map((h) => h.text), prompt].join(' ');
  const isAskingAboutBillionaires =
    /\b(billionaire|musk|bezos|ambani|adani|buffett|gates|zuckerberg|page|brin|jensen|huang|arnault|ellison|walton|damani|nadar|mittal|kotak|net worth|richest|forbes)\b/i.test(
      combinedAllText
    );

  const profileSnippet =
    financialContext && contextMetrics
      ? `\nUser's Synced Financial Profile Summary (use when relevant to their question; ignore if they explicitly describe a different scenario):\n- Monthly Income: ${formatInr(contextMetrics.monthlyIncomeInr)} | Living Expenses: ${formatInr(contextMetrics.monthlyLivingExpensesInr)} | Debt EMI: ${formatInr(financialContext.monthlyDebtPaymentsInr)}\n- Monthly Surplus: ${formatInr(contextMetrics.monthlyDisposableCashFlowInr)} (${contextMetrics.savingsRatePct}%) | Emergency Cushion: ${contextMetrics.emergencyFundMonthsCovered} mo | Total Debt: ${formatInr(contextMetrics.totalDebtInr, true)} (${financialContext.avgDebtInterestPct}% p.a.) | Stability: ${financialContext.incomeStability}\n`
      : '';

  const historySnippet =
    history.length > 0
      ? `\nRecent Conversation History:\n${history
          .map((t) => `${t.role === 'user' ? 'User' : 'Advisor'}: ${t.text}`)
          .join('\n')}\n`
      : '';

  const fullPrompt = `You are "BillionaireWatch — Your Personal Financial Advisor".
Respond in warm, empathetic, practical language tailored to the user's exact age, life stage, family/gender context, income type, and location (preferred display currency: ${preferredCurrency}, 1 USD = ₹${fxRate}; default ₹ INR when India/INR fits, or match USD/EUR if they ask in USD/EUR).
Rules:
- Keep answers concise, actionable, and concrete (3–6 clear bullets or short paragraphs). No generic filler.
- Adapt carefully to life stage:
  * Students / young earners: pocket money discipline, avoiding BNPL/credit card traps, skill ROI.
  * Early career / single parents / dependents: emergency cash cushion, pure term & health insurance, gradual savings.
  * High-interest debt (credit cards/personal loans): pause risky investing, use Debt Avalanche, protect 1-month mini buffer.
  * Freelancers / irregular income: budget on baseline month, separate tax vault, 8–9 month emergency buffer.
  * Near retirement / seniors (55+): capital preservation, 2–3 yr liquid safety bucket, senior health cover, conservative withdrawal.
  * Speculation / F&O / "double money fast": warn clearly about loss risks; never risk emergency cash.
  * Hinglish questions: answer in simple, friendly everyday English (or light Hindi/Hinglish terms where helpful).
- Never promise investment returns or give regulated stock/tax/legal advice. Clarify assumptions and uncertainty.
${
  isAskingAboutBillionaires
    ? `\nTracked Snapshot (${livePayload?.meta?.lastUpdated || 'Cached'}):\n${topSample}\nReference accurate filing estimates above if relevant.`
    : '\nDo NOT bring up random billionaires; focus 100% on answering the user’s personal question directly.'
}${profileSnippet}${historySnippet}
Current User Question: ${prompt}`;

  try {
    const generateChat = () =>
      withTimeout(
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: fullPrompt,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        }),
        8500,
        'Gemini advisor chat'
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
          source: 'gemini-advisor',
          fxRate,
        },
      };
    }
  } catch (aiErr) {
    console.warn(
      '[/api/chat] Gemini fallback triggered:',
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
  return { status: 200, payload: { reply: localReply, source: 'deterministic-advisor', fxRate } };
}
