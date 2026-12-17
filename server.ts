import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  buildDeterministicWealthReport,
  buildLocalAdvisorChatReply,
  calculateFinancialMetrics,
  formatInr,
  sanitizeFinancialInput,
  type AdvisorChatTurn,
} from './src/lib/financialEngine';
import type { FinancialProfileInput, WealthPlanSections } from './src/types/wealth';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const LIVE_SITE_DIR = path.resolve(__dirname, 'public', 'live-site');
const HOLDINGS_CONFIG_PATH = path.join(LIVE_SITE_DIR, 'data', 'holdings-config.json');
const BILLIONAIRES_CACHE_PATH = path.join(LIVE_SITE_DIR, 'data', 'billionaires.json');

const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

interface DisclosureItem {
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

interface PublicHoldingConfig {
  companyName: string;
  ticker: string;
  exchange: string;
  currency?: string;
  shares: number;
  fallbackPrice: number;
  exerciseOptionPrice?: number | null;
}

interface BillionaireConfigEntry {
  id: string;
  name: string;
  country: string;
  countryName: string;
  source: string;
  industries?: string[];
  age: number | null;
  bio: string;
  baselineNetWorthUsd?: number;
  baselineDailyChange?: number;
  isLegacyEstate?: boolean;
  status?: string;
  passedAway?: string;
  publicHoldings?: PublicHoldingConfig[];
  privateAndOptionHoldings?: DisclosureItem[];
}

interface HoldingsConfigFile {
  meta?: {
    cacheTtlMinutes?: number;
    defaultUsdInrRate?: number;
  };
  billionaires: BillionaireConfigEntry[];
}

interface NormalizedBillionaire {
  id: string;
  name: string;
  country: string;
  countryName: string;
  industry: string;
  netWorth: number;
  netWorthUsd: number;
  netWorthUSD: number;
  publicEquityUsd: number;
  vestedOptionsUsd: number;
  privateAssetsUsd: number;
  netWorthInrCrore: number;
  dailyChange: number;
  dailyChangeUsd: number;
  dailyChangePct: number;
  perSecondUsd?: number;
  perSecondInr?: number;
  primaryTicker?: string;
  verification?: Record<string, unknown>;
  source: string;
  industries: string[];
  age: number | null;
  image: string;
  bio: string;
  globalRank: number;
  countryRank?: number;
  indiaRank?: number | null;
  profileUrl: string;
  hasDedicatedProfile: boolean;
  isLegacyEstate?: boolean;
  status?: string;
  passedAway?: string;
  disclosures: DisclosureItem[];
  philanthropy?: string;
  careerTimeline?: Array<{ year: string; event: string }>;
  historicalYears?: number[];
  historicalValues?: number[];
  methodology: string;
  sourceAttribution: string;
}

interface LivePayload {
  all: NormalizedBillionaire[];
  billionaires: NormalizedBillionaire[];
  global: NormalizedBillionaire[];
  india: NormalizedBillionaire[];
  usa: NormalizedBillionaire[];
  usdToInr: number;
  eurToUsd: number;
  lastUpdated: string;
  meta: Record<string, unknown>;
}

const CACHE_TTL_MS = 15 * 60 * 1000;

let cachedFx: { usdInr: number; usdPerEur: number; timestamp: number; updatedUtc: string } = {
  usdInr: 92.99,
  usdPerEur: 1.0939,
  timestamp: 0,
  updatedUtc: new Date().toUTCString(),
};

let cachedLiveIndex: {
  timestamp: number;
  data: LivePayload | null;
} = {
  timestamp: 0,
  data: null,
};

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

async function fetchJsonWithTimeout(url: string, headers: Record<string, string> = {}, timeoutMs = 6000) {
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
    'https://open.er-api.com/v6/latest/USD',
    'https://api.exchangerate-api.com/v4/latest/USD',
  ];

  for (const endpoint of endpoints) {
    try {
      const json = (await fetchJsonWithTimeout(endpoint, {}, 5000)) as {
        rates?: { INR?: number; EUR?: number };
        time_last_update_utc?: string;
      };
      const inr = Number(json?.rates?.INR);
      const eur = Number(json?.rates?.EUR);
      if (inr > 70 && inr < 125) {
        cachedFx = {
          usdInr: parseFloat(inr.toFixed(2)),
          usdPerEur: eur > 0.5 && eur < 1.5 ? parseFloat((1 / eur).toFixed(4)) : cachedFx.usdPerEur,
          timestamp: Date.now(),
          updatedUtc: json.time_last_update_utc || new Date().toUTCString(),
        };
        return cachedFx;
      }
    } catch {
      // Try next public FX endpoint
    }
  }

  return cachedFx;
}

async function fetchPublicTickerQuote(ticker: string) {
  const cleanTicker = ticker.replace('.', '-');

  if (process.env.FINNHUB_API_KEY && !ticker.includes('.')) {
    try {
      const url = `https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(ticker)}&token=${encodeURIComponent(process.env.FINNHUB_API_KEY)}`;
      const q = (await fetchJsonWithTimeout(url)) as { c?: number; pc?: number };
      if (q && typeof q.c === 'number' && q.c > 0) {
        const prev = q.pc || q.c;
        const pct = prev > 0 ? ((q.c - prev) / prev) * 100 : 0;
        return {
          priceLocal: q.c,
          dailyChangePct: parseFloat(pct.toFixed(2)),
          source: 'finnhub',
        };
      }
    } catch {
      // Fall back to Yahoo v8
    }
  }

  const yhUrl = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(cleanTicker)}?range=5d&interval=1d`;
  const yh = (await fetchJsonWithTimeout(yhUrl, {
    'User-Agent': 'BillionaireWatch-PublicDataSync/2.0',
    Accept: 'application/json',
  })) as {
    chart?: {
      result?: Array<{
        meta?: {
          regularMarketPrice?: number;
          previousClose?: number;
          chartPreviousClose?: number;
        };
      }>;
    };
  };

  const meta = yh?.chart?.result?.[0]?.meta;
  const price = Number(meta?.regularMarketPrice || meta?.previousClose || 0);
  const prevClose = Number(meta?.chartPreviousClose || meta?.previousClose || price);
  if (price > 0) {
    const pct = prevClose > 0 ? ((price - prevClose) / prevClose) * 100 : 0;
    return {
      priceLocal: price,
      dailyChangePct: parseFloat(pct.toFixed(2)),
      source: 'yahoo-finance-v8',
    };
  }

  throw new Error(`No public quote returned for ${ticker}`);
}

function buildSplitsFromList(allNormalized: NormalizedBillionaire[], meta: Record<string, unknown>): LivePayload {
  const rankSort = (a: NormalizedBillionaire, b: NormalizedBillionaire) =>
    Number(Boolean(a.isLegacyEstate)) - Number(Boolean(b.isLegacyEstate)) ||
    Number(b.netWorthUsd) - Number(a.netWorthUsd);

  allNormalized.sort(rankSort);
  allNormalized.forEach((b, idx) => {
    b.globalRank = idx + 1;
  });

  const globalTop50 = allNormalized.filter((b) => !b.isLegacyEstate).slice(0, 50).map((b) => ({ ...b }));
  const indiaList = allNormalized
    .filter((b) => b.country === 'IN')
    .sort(rankSort)
    .map((b, idx) => ({ ...b, countryRank: idx + 1, indiaRank: idx + 1 }));
  const usaList = allNormalized
    .filter((b) => b.country === 'US')
    .sort(rankSort)
    .map((b, idx) => ({ ...b, countryRank: idx + 1 }));

  return {
    all: allNormalized,
    billionaires: allNormalized,
    global: globalTop50,
    india: indiaList,
    usa: usaList,
    usdToInr: Number(meta.exchangeRateUsdInr || cachedFx.usdInr),
    eurToUsd: Number(meta.eurToUsd || cachedFx.usdPerEur),
    lastUpdated: String(meta.lastUpdated || new Date().toISOString()),
    meta,
  };
}

function readDiskFallbackPayload(): LivePayload | null {
  try {
    if (!fs.existsSync(BILLIONAIRES_CACHE_PATH)) return null;
    const raw = JSON.parse(fs.readFileSync(BILLIONAIRES_CACHE_PATH, 'utf8')) as {
      lastUpdated?: string;
      usdToInr?: number;
      eurToUsd?: number;
      meta?: Record<string, unknown>;
      billionaires?: Array<Record<string, unknown>>;
    };
    const rows = Array.isArray(raw?.billionaires) ? raw.billionaires : [];
    if (rows.length === 0) return null;

    const fxUsdInr = Number(raw.usdToInr || raw.meta?.currencyUsdInrRate || cachedFx.usdInr);
    const fxEurToUsd = Number(raw.eurToUsd || cachedFx.usdPerEur);

    const normalized: NormalizedBillionaire[] = rows.map((r) => {
      const worthUsd = parseFloat(Number(r.netWorthUsd ?? r.netWorthUSD ?? 0).toFixed(1));
      const id = String(r.id || '');
      const isLegacy = Boolean(r.isLegacyEstate || r.status === 'legacy-estate');
      const pct = isLegacy ? 0 : Number(r.dailyChangePct ?? r.dailyChange ?? 0);
      const dailyUsd = isLegacy
        ? 0
        : Number(r.dailyChangeUsd ?? parseFloat(((worthUsd * pct) / 100).toFixed(2)));
      return {
        id,
        name: String(r.name || ''),
        country: String(r.country || 'US'),
        countryName: String(r.countryName || 'United States'),
        industry: String(r.industry || 'Diversified'),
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
        perSecondUsd: isLegacy ? 0 : typeof r.perSecondUsd === 'number' ? r.perSecondUsd : undefined,
        perSecondInr: isLegacy ? 0 : typeof r.perSecondInr === 'number' ? r.perSecondInr : undefined,
        primaryTicker: typeof r.primaryTicker === 'string' ? r.primaryTicker : undefined,
        verification:
          r.verification && typeof r.verification === 'object'
            ? (r.verification as Record<string, unknown>)
            : undefined,
        source: String(r.source || ''),
        industries: Array.isArray(r.industries)
          ? (r.industries as string[])
          : r.industry
          ? [String(r.industry)]
          : [],
        age: typeof r.age === 'number' ? r.age : null,
        image: `images/avatars/${id}.jpg`,
        bio: String(r.bio || ''),
        globalRank: Number(r.globalRank || 0),
        countryRank: Number(r.countryRank || 0),
        indiaRank: typeof r.indiaRank === 'number' ? r.indiaRank : null,
        profileUrl: `billionaire/${id}`,
        hasDedicatedProfile: true,
        isLegacyEstate: isLegacy,
        status: typeof r.status === 'string' ? r.status : isLegacy ? 'legacy-estate' : 'active',
        passedAway: typeof r.passedAway === 'string' ? r.passedAway : undefined,
        disclosures: Array.isArray(r.disclosures) ? (r.disclosures as DisclosureItem[]) : [],
        philanthropy: typeof r.philanthropy === 'string' ? r.philanthropy : undefined,
        careerTimeline: Array.isArray(r.careerTimeline)
          ? (r.careerTimeline as Array<{ year: string; event: string }>)
          : undefined,
        historicalYears: Array.isArray(r.historicalYears) ? (r.historicalYears as number[]) : undefined,
        historicalValues: Array.isArray(r.historicalValues) ? (r.historicalValues as number[]) : undefined,
        methodology:
          'Public SEC Form 4 / Schedule 13D & BSE/NSE promoter filings × public market quotes + disclosed private tender valuations.',
        sourceAttribution: String(
          raw.meta?.source || 'SEC EDGAR, BSE/NSE Filings & Open Equity/FX Market Feeds'
        ),
      };
    });

    return buildSplitsFromList(normalized, {
      ...(raw.meta || {}),
      lastUpdated: raw.meta?.lastUpdated || raw.lastUpdated || new Date().toISOString(),
      exchangeRateUsdInr: fxUsdInr,
      currencyUsdInrRate: fxUsdInr,
      eurToUsd: fxEurToUsd,
      totalTracked: normalized.length,
      cachedFallback: true,
    });
  } catch {
    return null;
  }
}

async function fetchLiveBillionaireIndex(force = false): Promise<LivePayload> {
  if (!force && cachedLiveIndex.data && Date.now() - cachedLiveIndex.timestamp < CACHE_TTL_MS) {
    return cachedLiveIndex.data;
  }

  // Prefer enriched disk snapshot ONLY when fresh within 15m
  const DISK_TTL_MS = 15 * 60 * 1000;
  if (!force && fs.existsSync(BILLIONAIRES_CACHE_PATH)) {
    try {
      const diskPayload = readDiskFallbackPayload();
      if (diskPayload) {
        const parsedMs = Date.parse(String(diskPayload.meta?.lastUpdated || ''));
        if (Number.isFinite(parsedMs) && Date.now() - parsedMs < DISK_TTL_MS) {
          cachedLiveIndex = { timestamp: Date.now(), data: diskPayload };
          return diskPayload;
        }
      }
    } catch {
      // Proceed to live compute
    }
  }

  const disk = readDiskFallbackPayload();
  if (!disk || !disk.all.length) {
    throw new Error('Billionaires dataset not found.');
  }

  const fx = await fetchLiveFxRate(force);
  const uniqueTickers = new Set<string>();
  for (const b of disk.all) {
    if (b.isLegacyEstate) continue;
    for (const d of b.disclosures || []) {
      if (
        !d.isOption &&
        Number(d.shares) > 100 &&
        d.ticker &&
        !/^(PRIVATE|ESTATE)/i.test(d.ticker)
      ) {
        uniqueTickers.add(d.ticker);
      }
    }
  }

  const quotes = new Map<string, { priceLocal: number; dailyChangePct: number; source: string }>();
  let liveQuotesResolved = 0;

  await Promise.all(
    Array.from(uniqueTickers).map(async (ticker) => {
      try {
        const quote = await fetchPublicTickerQuote(ticker);
        quotes.set(ticker, quote);
        liveQuotesResolved++;
      } catch {
        // Keep exact baseline value from billionaires.json
      }
    })
  );

  const normalized: NormalizedBillionaire[] = disk.all.map((b) => {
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
        perSecondInr: 0,
      };
    }

    let publicEquityB = 0;
    let vestedOptionsB = 0;
    let privateAssetsB = 0;
    let weightedChangeSum = 0;
    let weightedChangeWeight = 0;

    const updatedDisclosures = (b.disclosures || []).map((d) => {
      const ticker = String(d.ticker || '');
      const liveQuote =
        !d.isOption && Number(d.shares) > 100 && ticker && !/^(PRIVATE|ESTATE)/i.test(ticker)
          ? quotes.get(ticker)
          : undefined;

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
        valB = (Number(d.shares) * priceUsd) / 1e9;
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
        valueBillions: parseFloat(valB.toFixed(2)),
      };
    });

    const computedTotal = parseFloat((publicEquityB + vestedOptionsB + privateAssetsB).toFixed(1));
    const finalWorthB = liveQuotesResolved > 0 && computedTotal > 0 ? computedTotal : b.netWorthUsd;
    const dailyPct =
      liveQuotesResolved > 0 && weightedChangeWeight > 0
        ? parseFloat((weightedChangeSum / weightedChangeWeight).toFixed(2))
        : b.dailyChangePct;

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
      dailyChangeUsd: parseFloat(((finalWorthB * dailyPct) / 100).toFixed(2)),
      disclosures: updatedDisclosures,
    };
  });

  const payload = buildSplitsFromList(normalized, {
    lastUpdated: new Date().toISOString(),
    fxUpdatedUtc: fx.updatedUtc,
    exchangeRateUsdInr: fx.usdInr,
    currencyUsdInrRate: fx.usdInr,
    eurToUsd: fx.usdPerEur,
    liveQuotesResolved,
    totalTrackedTickers: uniqueTickers.size,
    totalTracked: normalized.length,
    source: 'SEC EDGAR (Form 4 / Schedule 13D), BSE/NSE Disclosures & Open Market/FX APIs',
    sortOrder: 'numerical-descending-by-netWorthUsd',
  });

  cachedLiveIndex = { timestamp: Date.now(), data: payload };
  return payload;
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

function isPreviewHost(req: Request): boolean {
  if (process.env.VERCEL || process.env.DISABLE_PREVIEW_DOWNLOAD === '1') return false;
  const candidates = [
    String(req.get('x-forwarded-host') || ''),
    String(req.get('host') || ''),
    String(req.hostname || ''),
  ]
    .flatMap((v) => v.split(','))
    .map((h) => h.split(':')[0].trim().toLowerCase())
    .filter(Boolean);
  return candidates.some(
    (h) =>
      h === 'localhost' ||
      h === '127.0.0.1' ||
      h === '0.0.0.0' ||
      h.endsWith('.run.app')
  );
}

const PREVIEW_ZIP_SKIP_DIRS = new Set([
  'node_modules',
  'dist',
  '.git',
  '.next',
  '.vercel',
  '.aistudio',
  '.cache',
]);

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = CRC32_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function collectProjectFiles(rootDir: string, currentDir: string, out: Array<{ rel: string; abs: string }>): void {
  const entries = fs.readdirSync(currentDir, { withFileTypes: true });
  for (const entry of entries) {
    const abs = path.join(currentDir, entry.name);
    const rel = path.relative(rootDir, abs).split(path.sep).join('/');
    if (entry.isDirectory()) {
      if (PREVIEW_ZIP_SKIP_DIRS.has(entry.name)) continue;
      collectProjectFiles(rootDir, abs, out);
    } else if (entry.isFile()) {
      if (
        entry.name === '.DS_Store' ||
        entry.name.endsWith('.zip') ||
        entry.name.endsWith('.log') ||
        entry.name.endsWith('.tsbuildinfo') ||
        (entry.name.startsWith('.env') && entry.name !== '.env.example')
      ) {
        continue;
      }
      out.push({ rel, abs });
    }
  }
}

function buildProjectZipBuffer(rootDir: string): Buffer {
  const files: Array<{ rel: string; abs: string }> = [];
  collectProjectFiles(rootDir, rootDir, files);

  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;

  for (const file of files) {
    const raw = fs.readFileSync(file.abs);
    const compressed = zlib.deflateRawSync(raw, { level: 6 });
    const useDeflate = compressed.length < raw.length;
    const method = useDeflate ? 8 : 0;
    const payload = useDeflate ? compressed : raw;
    const sum = crc32(raw);
    const nameBuf = Buffer.from(file.rel, 'utf8');
    const stat = fs.statSync(file.abs);
    const d = stat.mtime;
    const dosTime =
      ((d.getHours() & 0x1f) << 11) |
      ((d.getMinutes() & 0x3f) << 5) |
      ((d.getSeconds() >> 1) & 0x1f);
    const dosDate =
      (((Math.max(1980, d.getFullYear()) - 1980) & 0x7f) << 9) |
      (((d.getMonth() + 1) & 0x0f) << 5) |
      (d.getDate() & 0x1f);

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(0x0800, 6);
    localHeader.writeUInt16LE(method, 8);
    localHeader.writeUInt16LE(dosTime, 10);
    localHeader.writeUInt16LE(dosDate, 12);
    localHeader.writeUInt32LE(sum, 14);
    localHeader.writeUInt32LE(payload.length, 18);
    localHeader.writeUInt32LE(raw.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);

    localParts.push(localHeader, nameBuf, payload);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0x0800, 8);
    centralHeader.writeUInt16LE(method, 10);
    centralHeader.writeUInt16LE(dosTime, 12);
    centralHeader.writeUInt16LE(dosDate, 14);
    centralHeader.writeUInt32LE(sum, 16);
    centralHeader.writeUInt32LE(payload.length, 20);
    centralHeader.writeUInt32LE(raw.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);

    centralParts.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + payload.length;
  }

  const centralDirBuf = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(files.length, 8);
  eocd.writeUInt16LE(files.length, 10);
  eocd.writeUInt32LE(centralDirBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, centralDirBuf, eocd]);
}

function injectPreviewDownloadBar(html: string, req: Request): string {
  if (!isPreviewHost(req) || html.includes('__bwPreviewExportBar')) return html;
  const bar = `
<div id="__bwPreviewExportBar" style="position:sticky;top:0;left:0;right:0;z-index:2147483647;display:flex;align-items:center;justify-content:space-between;gap:10px;background:#0b1020;color:#f8fafc;border-bottom:2px solid #d4af37;padding:8px 14px;font-family:system-ui,-apple-system,sans-serif;font-size:12px;">
  <div style="display:flex;align-items:center;gap:8px;min-width:0;">
    <span style="color:#d4af37;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;font-size:10px;white-space:nowrap;">Preview Only</span>
    <span style="color:#cbd5e1;font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">Not on live site</span>
  </div>
  <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
    <a id="__bwPreviewIconBtn" href="/api/__preview/download-icon-256" download="billionairewatch-icon-256x256.png" onclick="event.preventDefault();var m=document.getElementById('__bwPreviewIconModal');if(m){m.style.display='flex';}fetch('/api/__preview/download-icon-256',{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.blob();}).then(function(blob){var u=URL.createObjectURL(blob);var img=document.getElementById('__bwPreviewIconImg');if(img&&!img.dataset.set){img.src=u;img.dataset.set='1';}var a=document.createElement('a');a.href=u;a.download='billionairewatch-icon-256x256.png';document.body.appendChild(a);a.click();a.remove();}).catch(function(){window.location.href='/api/__preview/download-icon-256';});" style="display:inline-flex;align-items:center;gap:5px;background:#1e293b;color:#f8fafc;border:1px solid #d4af37;font-weight:700;padding:6px 10px;border-radius:7px;text-decoration:none;white-space:nowrap;">&#8595; Icon 256&times;256</a>
    <a id="__bwPreviewZipBtn" href="/api/__preview/download-zip" download="billionairewatch-site.zip" onclick="event.preventDefault();var b=this;if(b.dataset.busy==='1')return;b.dataset.busy='1';b.textContent='Packing .zip...';fetch('/api/__preview/download-zip',{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.blob();}).then(function(blob){var u=URL.createObjectURL(blob);var a=document.createElement('a');a.href=u;a.download='billionairewatch-site.zip';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u);},30000);b.textContent='Saved .zip!';b.dataset.busy='0';setTimeout(function(){b.innerHTML='&#8595; Download .zip';},3000);}).catch(function(){b.dataset.busy='0';b.innerHTML='&#8595; Download .zip';window.location.href='/api/__preview/download-zip';});" style="display:inline-flex;align-items:center;gap:6px;background:#d4af37;color:#0b1020;font-weight:800;padding:6px 12px;border-radius:7px;text-decoration:none;white-space:nowrap;">&#8595; Download .zip</a>
    <button type="button" aria-label="Dismiss preview download" onclick="var e=document.getElementById('__bwPreviewExportBar');if(e)e.remove();" style="background:transparent;border:1px solid #334155;border-radius:6px;color:#cbd5e1;font-size:14px;line-height:1;cursor:pointer;padding:4px 7px;">&times;</button>
  </div>
</div>
<div id="__bwPreviewIconModal" style="display:none;position:fixed;inset:0;z-index:2147483647;background:rgba(5,8,20,0.86);align-items:center;justify-content:center;padding:16px;font-family:system-ui,-apple-system,sans-serif;">
  <div style="background:#0f172a;border:1px solid #d4af37;border-radius:14px;padding:20px;max-width:320px;width:100%;text-align:center;color:#f8fafc;box-shadow:0 20px 50px rgba(0,0,0,0.6);">
    <div style="font-weight:800;font-size:14px;margin-bottom:4px;">BillionaireWatch Icon (256&times;256 PNG)</div>
    <div style="color:#94a3b8;font-size:11px;margin-bottom:14px;">Long-press image on mobile or click Save PNG</div>
    <img id="__bwPreviewIconImg" src="/logo-256.png" alt="BillionaireWatch 256x256 Icon" width="256" height="256" style="width:256px;height:256px;display:block;margin:0 auto 14px;border-radius:12px;border:1px solid #334155;" />
    <div style="display:flex;gap:8px;justify-content:center;">
      <a href="/api/__preview/download-icon-256" download="billionairewatch-icon-256x256.png" onclick="event.preventDefault();fetch('/api/__preview/download-icon-256',{cache:'no-store'}).then(function(r){return r.blob();}).then(function(b){var u=URL.createObjectURL(b);var a=document.createElement('a');a.href=u;a.download='billionairewatch-icon-256x256.png';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u);},15000);});" style="background:#d4af37;color:#0b1020;font-weight:800;padding:8px 14px;border-radius:8px;text-decoration:none;font-size:12px;">&#8595; Save PNG</a>
      <button type="button" onclick="document.getElementById('__bwPreviewIconModal').style.display='none';" style="background:#1e293b;color:#f8fafc;border:1px solid #334155;border-radius:8px;padding:8px 14px;font-size:12px;cursor:pointer;">Close</button>
    </div>
  </div>
</div>`;
  const bodyMatch = html.match(/<body\b[^>]*>/i);
  if (bodyMatch && bodyMatch[0]) {
    return html.replace(bodyMatch[0], `${bodyMatch[0]}${bar}`);
  }
  return html.includes('</body>') ? html.replace('</body>', `${bar}</body>`) : `${bar}${html}`;
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '512kb' }));

  app.use((req: Request, res: Response, next: NextFunction) => {
    const host = (req.hostname || '').toLowerCase();
    if (host === 'billionairewatch.in') {
      res.redirect(301, `https://www.billionairewatch.in${req.originalUrl}`);
      return;
    }
    const qs = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
    const legacyRootMatch = req.path.match(/^\/([a-z0-9-]+)-net-worth(\.html)?\/?$/);
    if (legacyRootMatch) {
      res.redirect(301, `/billionaire/${legacyRootMatch[1]}${qs}`);
      return;
    }
    const legacyProfileMatch = req.path.match(/^\/profiles\/([a-z0-9-]+)(\.html)?\/?$/);
    if (legacyProfileMatch) {
      res.redirect(301, `/billionaire/${legacyProfileMatch[1]}${qs}`);
      return;
    }
    const legacyBillionaireHtml = req.path.match(/^\/billionaire\/([a-z0-9-]+)\.html\/?$/);
    if (legacyBillionaireHtml) {
      res.redirect(301, `/billionaire/${legacyBillionaireHtml[1]}${qs}`);
      return;
    }
    next();
  });

  // 1. Live / Cached Billionaires Data API
  app.get('/api/billionaires/live', async (req: Request, res: Response) => {
    try {
      const force = req.query.refresh === '1' || req.query.force === 'true';
      const data = await fetchLiveBillionaireIndex(force);
      res.setHeader('Cache-Control', 'public, max-age=900');
      res.json({ ok: true, ...data });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to compute net worth data';
      console.error('[/api/billionaires/live] error:', message);
      const fallback = cachedLiveIndex.data || readDiskFallbackPayload();
      if (fallback) {
        res.json({ ok: true, cachedFallback: true, ...fallback });
      } else {
        res.status(502).json({ ok: false, error: message });
      }
    }
  });

  // 2. My Wealth Plan AI Analysis (Structured JSON + Deterministic Fallback)
  app.post('/api/wealth-plan/analyze', async (req: Request, res: Response) => {
    try {
      const rawInputs = req.body?.inputs;
      if (!rawInputs || typeof rawInputs !== 'object') {
        res.status(400).json({ ok: false, error: 'Financial inputs payload is required.' });
        return;
      }

      const inputs = sanitizeFinancialInput(rawInputs);
      const metrics = calculateFinancialMetrics(inputs);
      const fallbackSections = buildDeterministicWealthReport(inputs, metrics);

      if (!ai) {
        res.status(200).json({
          ok: true,
          sourceMode: 'deterministic-fallback',
          inputs,
          metrics,
          sections: fallbackSections,
        });
        return;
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
          res.status(200).json({
            ok: true,
            sourceMode: 'gemini',
            inputs,
            metrics,
            sections: parsed,
          });
          return;
        }
      } catch (aiErr) {
        console.warn(
          '[/api/wealth-plan/analyze] Gemini fallback triggered:',
          aiErr instanceof Error ? aiErr.message : aiErr
        );
      }

      res.status(200).json({
        ok: true,
        sourceMode: 'deterministic-fallback',
        inputs,
        metrics,
        sections: fallbackSections,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to analyze wealth plan';
      res.status(500).json({ ok: false, error: message });
    }
  });

  // 3. Google Search Grounded Cross-Check Over Official Regulatory Filings
  app.get('/api/billionaires/verify', async (req: Request, res: Response) => {
    const name = String(req.query.name || 'Elon Musk').trim();
    if (!ai) {
      res.status(200).json({
        ok: false,
        reason: 'no-gemini-key',
        message: 'Live Google Search verification requires GEMINI_API_KEY on the server.',
      });
      return;
    }

    try {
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

      res.json({
        ok: true,
        name,
        summary: response.text || '',
        sources,
        verifiedAt: new Date().toISOString(),
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Verification error';
      res.status(500).json({ ok: false, error: message });
    }
  });

  // 4. "Ask me anything!" Personal Financial Advisor + Billionaire Research Chat
  const chatHandler = async (req: Request, res: Response) => {
    try {
      const prompt = String(req.body?.prompt || '').trim().slice(0, 1200);
      if (!prompt) {
        res.status(400).json({ error: 'Prompt is required' });
        return;
      }

      const rawHistory: unknown[] = Array.isArray(req.body?.history) ? req.body.history : [];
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

      const rawCtx = req.body?.financialContext;
      const financialContext: FinancialProfileInput | null =
        rawCtx && typeof rawCtx === 'object' ? sanitizeFinancialInput(rawCtx) : null;
      const contextMetrics = financialContext ? calculateFinancialMetrics(financialContext) : null;
      const preferredCurrency =
        req.body?.currency === 'USD' || req.body?.currency === 'EUR' ? req.body.currency : 'INR';

      let livePayload: LivePayload | null = null;
      let fxRate = cachedFx.usdInr;
      try {
        livePayload = await fetchLiveBillionaireIndex(false);
        fxRate = Number(livePayload.meta.exchangeRateUsdInr) || fxRate;
      } catch {
        // Ignore live index fetch issues for personal questions
      }

      if (!ai) {
        const localReply = buildLocalAdvisorChatReply(
          prompt,
          livePayload?.all || [],
          fxRate,
          history,
          financialContext
        );
        res.status(200).json({ reply: localReply, source: 'deterministic-advisor', fxRate });
        return;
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
          res.status(200).json({
            reply: response.text,
            source: 'gemini-advisor',
            fxRate,
          });
          return;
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
      res.status(200).json({ reply: localReply, source: 'deterministic-advisor', fxRate });
    } catch (err) {
      console.error('[/api/chat] error:', err);
      res.status(200).json({
        reply: buildLocalAdvisorChatReply(String(req.body?.prompt || ''), []),
        source: 'deterministic-advisor',
      });
    }
  };

  app.post('/api/chat', chatHandler);

  app.get('/api/__preview/download-zip', (req: Request, res: Response) => {
    if (!isPreviewHost(req)) {
      res.status(404).send('Not found');
      return;
    }
    try {
      const zipBuf = buildProjectZipBuffer(__dirname);
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', 'attachment; filename="billionairewatch-site.zip"');
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      res.status(200).send(zipBuf);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to package zip';
      res.status(500).json({ ok: false, error: message });
    }
  });

  app.get('/api/__preview/download-icon-256', (req: Request, res: Response) => {
    if (!isPreviewHost(req)) {
      res.status(404).send('Not found');
      return;
    }
    const iconPath = path.resolve(__dirname, 'public', 'live-site', 'logo-256.png');
    if (!fs.existsSync(iconPath)) {
      res.status(404).send('Icon not found');
      return;
    }
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Content-Disposition', 'attachment; filename="billionairewatch-icon-256x256.png"');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.status(200).send(fs.readFileSync(iconPath));
  });

  app.use('/mobile-vercel', express.static(path.resolve(__dirname, 'public', 'mobile-vercel')));

  const sendStaticFile = (req: Request, res: Response, absPath: string, next: NextFunction) => {
    if (!fs.existsSync(absPath) || fs.statSync(absPath).isDirectory()) {
      next();
      return;
    }
    const ext = path.extname(absPath).toLowerCase();
    const mimeMap: Record<string, string> = {
      '.html': 'text/html; charset=utf-8',
      '.json': 'application/json; charset=utf-8',
      '.js': 'application/javascript; charset=utf-8',
      '.css': 'text/css; charset=utf-8',
      '.xml': 'application/xml; charset=utf-8',
    };
    const contentType = mimeMap[ext];
    if (!contentType) {
      next();
      return;
    }
    const acceptEnc = String(req.headers['accept-encoding'] || '');
    let raw: Buffer = fs.readFileSync(absPath);
    if (ext === '.html' && isPreviewHost(req)) {
      raw = Buffer.from(injectPreviewDownloadBar(raw.toString('utf8'), req), 'utf8');
      res.setHeader('Cache-Control', 'no-store');
    } else {
      res.setHeader('Cache-Control', ext === '.json' ? 'public, max-age=300' : 'public, max-age=600');
    }
    res.setHeader('Content-Type', contentType);
    res.setHeader('Vary', 'Accept-Encoding');
    if (acceptEnc.includes('gzip')) {
      zlib.gzip(raw, (err, gz) => {
        if (err) {
          res.status(200).send(raw);
          return;
        }
        res.setHeader('Content-Encoding', 'gzip');
        res.status(200).send(gz);
      });
    } else {
      res.status(200).send(raw);
    }
  };

  // Canonical 301 redirects from .html extensions & aliases to clean URLs
  app.get('/index.html', (req: Request, res: Response) => {
    const qs = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
    res.redirect(301, `/${qs}`);
  });
  app.get(['/profiles.html', /^\/profiles\/$/], (req: Request, res: Response) => {
    const qs = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
    res.redirect(301, `/profiles${qs}`);
  });
  app.get(['/advisor.html', '/personal-financial-advisor', '/my-wealth-plan'], (req: Request, res: Response) => {
    const qs = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
    res.redirect(301, `/advisor${qs}`);
  });
  app.get(['/wealth-blueprint', '/wealth-blueprint.html', '/tools/wealth-blueprint.html'], (req: Request, res: Response) => {
    const qs = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
    res.redirect(301, `/tools/wealth-blueprint${qs}`);
  });
  app.get(['/spend-elon-money.html', '/spend-elon'], (req: Request, res: Response) => {
    const qs = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
    res.redirect(301, `/spend-elon-money${qs}`);
  });
  app.get('/privacy', (req: Request, res: Response) => {
    const qs = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
    res.redirect(301, `/privacy-policy${qs}`);
  });
  app.get(
    ['/about.html', '/analysis.html', '/articles.html', '/contact.html', '/disclaimer.html', '/privacy-policy.html', '/terms.html'],
    (req: Request, res: Response) => {
      const qs = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
      res.redirect(301, `${req.path.replace(/\.html$/i, '')}${qs}`);
    }
  );
  app.get(['/insights/index.html', '/insights/index', /^\/insights\/$/], (req: Request, res: Response) => {
    const qs = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
    res.redirect(301, `/insights${qs}`);
  });
  app.get('/insights/:slug.html', (req: Request, res: Response) => {
    const qs = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
    const slug = String(req.params.slug || '').replace(/[^a-z0-9-]/gi, '');
    res.redirect(301, slug === 'index' ? `/insights${qs}` : `/insights/${slug}${qs}`);
  });

  // Clean Extensionless Routes (200 OK)
  app.get('/', (req: Request, res: Response, next: NextFunction) => {
    sendStaticFile(req, res, path.join(LIVE_SITE_DIR, 'index.html'), next);
  });
  app.get(
    ['/profiles', '/about', '/analysis', '/articles', '/contact', '/disclaimer', '/privacy-policy', '/terms', '/spend-elon-money'],
    (req: Request, res: Response, next: NextFunction) => {
      const slug = req.path.replace(/^\/+|\/+$/g, '');
      sendStaticFile(req, res, path.join(LIVE_SITE_DIR, `${slug}.html`), next);
    }
  );
  app.get('/tools/wealth-blueprint', (req: Request, res: Response, next: NextFunction) => {
    sendStaticFile(req, res, path.join(LIVE_SITE_DIR, 'tools', 'wealth-blueprint.html'), next);
  });
  app.get('/insights', (req: Request, res: Response, next: NextFunction) => {
    sendStaticFile(req, res, path.join(LIVE_SITE_DIR, 'insights', 'index.html'), next);
  });
  app.get('/insights/:slug', (req: Request, res: Response, next: NextFunction) => {
    const slug = String(req.params.slug || '').toLowerCase();
    if (!/^[a-z0-9-]+$/.test(slug)) {
      next();
      return;
    }
    const candidate = path.join(LIVE_SITE_DIR, 'insights', `${slug}.html`);
    if (fs.existsSync(candidate)) {
      sendStaticFile(req, res, candidate, next);
      return;
    }
    next();
  });
  app.get('/billionaire/:slug', (req: Request, res: Response, next: NextFunction) => {
    const slug = String(req.params.slug || '').toLowerCase();
    if (!/^[a-z0-9-]+$/.test(slug)) {
      next();
      return;
    }
    const candidate = path.join(LIVE_SITE_DIR, 'profiles', `${slug}.html`);
    if (fs.existsSync(candidate)) {
      sendStaticFile(req, res, candidate, next);
      return;
    }
    next();
  });
  app.get('/compare/:pair', (req: Request, res: Response, next: NextFunction) => {
    const pair = String(req.params.pair || '').toLowerCase();
    const m = pair.match(/^([a-z0-9-]+)-vs-([a-z0-9-]+)$/);
    if (!m) {
      next();
      return;
    }
    const preRendered = path.join(LIVE_SITE_DIR, 'compare', `${pair}.html`);
    if (fs.existsSync(preRendered)) {
      sendStaticFile(req, res, preRendered, next);
      return;
    }
    const indexPath = path.join(LIVE_SITE_DIR, 'index.html');
    if (!fs.existsSync(indexPath)) {
      next();
      return;
    }
    const [, slugA, slugB] = m;
    const prettySlug = (s: string) =>
      s
        .split('-')
        .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
        .join(' ');
    let nameA = prettySlug(slugA);
    let nameB = prettySlug(slugB);
    let pageTitle = `${nameA} vs ${nameB} Net Worth – Live Comparison`;
    let summaryDesc = `Compare ${nameA} vs ${nameB} live net worth using SEC EDGAR & BSE/NSE filings, stock ownership breakdowns, INR conversion & per-second earnings.`;
    let ogImage = 'https://www.billionairewatch.in/images/og-image.jpg';
    let faqSchemaScript = '';

    try {
      const disk = readDiskFallbackPayload();
      const map = new Map((disk?.all || []).map((b) => [b.id, b]));
      const a = map.get(slugA);
      const b = map.get(slugB);
      if (a) nameA = a.name.replace(/\s*\(Estate.*?\)/, '').replace(/\s*& family/i, '').trim();
      if (b) nameB = b.name.replace(/\s*\(Estate.*?\)/, '').replace(/\s*& family/i, '').trim();
      if (a && b) {
        const worthA = `$${a.netWorthUsd.toFixed(1)}B`;
        const worthB = `$${b.netWorthUsd.toFixed(1)}B`;
        const gap = `$${Math.abs(a.netWorthUsd - b.netWorthUsd).toFixed(1)}B`;
        const leader = a.netWorthUsd >= b.netWorthUsd ? a : b;
        const leaderName = leader === a ? nameA : nameB;
        const trailerName = leader === a ? nameB : nameA;
        const perSecA = a.isLegacyEstate ? 0 : Math.max(10, Number(a.perSecondUsd ?? Math.round(a.netWorthUsd * 10.35)));
        const perSecB = b.isLegacyEstate ? 0 : Math.max(10, Number(b.perSecondUsd ?? Math.round(b.netWorthUsd * 10.35)));
        pageTitle = `${nameA} vs ${nameB} Net Worth (${worthA} vs ${worthB}) – Live Comparison`;
        summaryDesc = `Compare ${nameA} (${worthA}) vs ${nameB} (${worthB}) live net worth using SEC EDGAR & BSE/NSE filings, stock ownership breakdowns (${gap} gap), INR values & per-second earnings.`;
        ogImage = `https://www.billionairewatch.in/images/og-billionaires/${leader.id}.jpg`;
        const faqObj = {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: [
            {
              '@type': 'Question',
              name: `Who is richer right now: ${nameA} or ${nameB}?`,
              acceptedAnswer: { '@type': 'Answer', text: `${leaderName} leads ${trailerName} by ${gap} USD (${nameA}: ${worthA} vs ${nameB}: ${worthB}).` }
            },
            {
              '@type': 'Question',
              name: `How much do ${nameA} and ${nameB} earn per second?`,
              acceptedAnswer: { '@type': 'Answer', text: `${nameA} averages +$${perSecA.toLocaleString('en-US')}/sec while ${nameB} averages +$${perSecB.toLocaleString('en-US')}/sec.` }
            },
            {
              '@type': 'Question',
              name: `What stocks do ${nameA} and ${nameB} own?`,
              acceptedAnswer: { '@type': 'Answer', text: `${nameA}'s core stake is ${a.source} (${a.primaryTicker || 'Private'}) and ${nameB}'s core stake is ${b.source} (${b.primaryTicker || 'Private'}), verified via SEC EDGAR & BSE/NSE filings.` }
            }
          ]
        };
        const breadcrumbObj = {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Live Billionaire Net Worth Tracker', item: 'https://www.billionairewatch.in/' },
            { '@type': 'ListItem', position: 2, name: `${nameA} vs ${nameB}`, item: `https://www.billionairewatch.in/compare/${slugA}-vs-${slugB}` }
          ]
        };
        faqSchemaScript = `<!-- SEO_SCHEMA_START -->\n  <script type="application/ld+json">${JSON.stringify(breadcrumbObj)}</script>\n  <script type="application/ld+json">${JSON.stringify(faqObj)}</script>\n  <!-- SEO_SCHEMA_END -->`;
      }
    } catch {
      // fallback pretty names
    }

    const canonicalUrl = `https://www.billionairewatch.in/compare/${slugA}-vs-${slugB}`;
    let html = fs.readFileSync(indexPath, 'utf8');
    html = html
      .replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${pageTitle}</title>`)
      .replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i, () => `<meta name="description" content="${summaryDesc}" />`)
      .replace(/<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i, () => `<meta property="og:title" content="${pageTitle}" />`)
      .replace(/<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i, () => `<meta property="og:description" content="${summaryDesc}" />`)
      .replace(/<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i, () => `<meta property="og:url" content="${canonicalUrl}" />`)
      .replace(/<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i, () => `<meta property="og:image" content="${ogImage}" />`)
      .replace(/<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i, () => `<meta name="twitter:title" content="${pageTitle}" />`)
      .replace(/<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i, () => `<meta name="twitter:description" content="${summaryDesc}" />`)
      .replace(/<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i, () => `<meta name="twitter:image" content="${ogImage}" />`)
      .replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i, () => `<link rel="canonical" href="${canonicalUrl}" />`);
    if (faqSchemaScript) {
      html = html.replace(/<!-- SEO_SCHEMA_START -->[\s\S]*?<!-- SEO_SCHEMA_END -->/, () => faqSchemaScript);
    }

    if (isPreviewHost(req)) {
      html = injectPreviewDownloadBar(html, req);
      res.setHeader('Cache-Control', 'no-store');
    } else {
      res.setHeader('Cache-Control', 'public, max-age=300');
    }
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.status(200).send(html);
  });

  app.use((req: Request, res: Response, next: NextFunction) => {
    if (req.method !== 'GET' || !/\.(html|json|js|css|xml)$/i.test(req.path)) {
      next();
      return;
    }
    const rel = req.path.replace(/^\/+/, '');
    const candidate = path.resolve(LIVE_SITE_DIR, rel);
    if (!candidate.startsWith(LIVE_SITE_DIR + path.sep)) {
      next();
      return;
    }
    sendStaticFile(req, res, candidate, next);
  });
  app.use(express.static(LIVE_SITE_DIR, { index: false, maxAge: '1d' }));

  const advisorRoutes = ['/advisor'];

  const ADVISOR_META_TITLE =
    'Personal Financial Advisor & ₹ INR Wealth Plan (Free)';
  const ADVISOR_META_DESC =
    'Ask personal finance questions and build a custom ₹ INR wealth plan for SIPs, EMIs, emergency funds & goals—100% free with zero sign-up.';

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.get(advisorRoutes, async (req: Request, res: Response, next: NextFunction) => {
      if (!isPreviewHost(req)) {
        next();
        return;
      }
      try {
        const rawHtml = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawHtml);
        res
          .status(200)
          .setHeader('Content-Type', 'text/html; charset=utf-8')
          .setHeader('Cache-Control', 'no-store')
          .send(injectPreviewDownloadBar(transformed, req));
      } catch (err) {
        next(err);
      }
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath, { index: false }));

    app.get(advisorRoutes, (req: Request, res: Response) => {
      const advisorHtml = path.join(distPath, 'advisor.html');
      const legacyAdvisorHtml = path.join(distPath, '_advisor.html');
      const htmlPath = fs.existsSync(advisorHtml)
        ? advisorHtml
        : fs.existsSync(legacyAdvisorHtml)
          ? legacyAdvisorHtml
          : path.join(distPath, 'index.html');
      try {
        let html = fs.readFileSync(htmlPath, 'utf8');
        html = html
          .replace(/<title>[\s\S]*?<\/title>/i, `<title>${ADVISOR_META_TITLE}</title>`)
          .replace(
            /<meta\s+name="description"[\s\S]*?\/>/i,
            `<meta name="description" content="${ADVISOR_META_DESC}" />`
          )
          .replace(
            /<meta\s+property="og:title"[\s\S]*?\/>/i,
            `<meta property="og:title" content="${ADVISOR_META_TITLE}" />`
          )
          .replace(
            /<meta\s+property="og:description"[\s\S]*?\/>/i,
            `<meta property="og:description" content="${ADVISOR_META_DESC}" />`
          );
        if (/<link\s+rel="canonical"/i.test(html)) {
          html = html.replace(
            /<link\s+rel="canonical"[\s\S]*?>/i,
            `<link rel="canonical" href="https://www.billionairewatch.in/advisor" />`
          );
        } else {
          html = html.replace(
            '</head>',
            `  <link rel="canonical" href="https://www.billionairewatch.in/advisor" />\n  </head>`
          );
        }
        res
          .status(200)
          .setHeader('Content-Type', 'text/html; charset=utf-8')
          .send(injectPreviewDownloadBar(html, req));
      } catch {
        res.sendFile(htmlPath);
      }
    });

    app.get('*', (_req: Request, res: Response) => {
      res.status(404).sendFile(path.join(LIVE_SITE_DIR, '404.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BillionaireWatch server running at http://0.0.0.0:${PORT}`);
  });
}

createApp();
