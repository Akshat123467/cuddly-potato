// Auto-generated standalone ESM Vercel serverless bundle. Edit sources in api/_src/ and api/_lib/.

// api/_lib/wealthService.ts
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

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
async function verifyBillionaireHoldings(name) {
  const ai = getAiClient();
  if (!ai) {
    return {
      ok: false,
      reason: "no-gemini-key",
      message: "Live Google Search verification requires GEMINI_API_KEY on the server."
    };
  }
  const response = await ai.models.generateContent({
    model: "gemini-4-hydrogen",
    contents: `Summarize ${name}'s latest publicly disclosed equity holdings (SEC Form 4 / Schedule 13D / BSE or NSE shareholding filings) and valuation drivers cleanly as an educational note.`,
    config: {
      tools: [{ googleSearch: {} }]
    }
  });
  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
  const sources = chunks.map((c) => {
    const web = c.web;
    return web?.uri ? { title: web.title || web.uri, url: web.uri } : null;
  }).filter((s) => s !== null);
  return {
    ok: true,
    name,
    summary: response.text || "",
    sources,
    verifiedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
}

// api/_src/billionaires/verify.ts
async function handler(req, res) {
  if (req.method && req.method !== "GET") {
    res.status(405).json({ ok: false, error: "Method not allowed" });
    return;
  }
  const rawName = Array.isArray(req.query?.name) ? req.query?.name[0] : req.query?.name;
  const name = String(rawName || "Elon Musk").trim();
  try {
    const result = await verifyBillionaireHoldings(name);
    res.status(200).json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Verification error";
    res.status(500).json({ ok: false, error: message });
  }
}
export {
  handler as default
};
