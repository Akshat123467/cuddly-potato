import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

export interface DisclosureItem {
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

export interface PublicHoldingConfig {
  companyName: string;
  ticker: string;
  exchange: string;
  currency?: string;
  shares: number;
  fallbackPrice: number;
  exerciseOptionPrice?: number | null;
}

export interface BillionaireConfigEntry {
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

export interface HoldingsConfigFile {
  meta?: {
    cacheTtlMinutes?: number;
    defaultUsdInrRate?: number;
  };
  billionaires: BillionaireConfigEntry[];
}

export interface NormalizedBillionaire {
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

export interface LivePayload {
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

function resolveDataFile(filename: string): string {
  const moduleDir = path.dirname(fileURLToPath(import.meta.url));
  const candidates = [
    path.resolve(process.cwd(), 'public', 'live-site', 'data', filename),
    path.resolve(process.cwd(), 'dist', 'data', filename),
    path.resolve(process.cwd(), 'data', filename),
    path.resolve(moduleDir, '..', '..', 'public', 'live-site', 'data', filename),
    path.resolve(moduleDir, '..', 'public', 'live-site', 'data', filename),
    path.resolve(moduleDir, '..', '..', 'dist', 'data', filename),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return candidates[0];
}

const CACHE_TTL_MS = 15 * 60 * 1000;

export const cachedFx: { usdInr: number; usdPerEur: number; timestamp: number; updatedUtc: string } = {
  usdInr: 92.99,
  usdPerEur: 1.0939,
  timestamp: 0,
  updatedUtc: new Date().toUTCString(),
};

export const cachedLiveIndex: {
  timestamp: number;
  data: LivePayload | null;
} = {
  timestamp: 0,
  data: null,
};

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

export async function fetchLiveFxRate(force = false) {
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
        cachedFx.usdInr = parseFloat(inr.toFixed(2));
        cachedFx.usdPerEur = eur > 0.5 && eur < 1.5 ? parseFloat((1 / eur).toFixed(4)) : cachedFx.usdPerEur;
        cachedFx.timestamp = Date.now();
        cachedFx.updatedUtc = json.time_last_update_utc || new Date().toUTCString();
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

export function readDiskFallbackPayload(): LivePayload | null {
  try {
    const cachePath = resolveDataFile('billionaires.json');
    if (!fs.existsSync(cachePath)) return null;
    const raw = JSON.parse(fs.readFileSync(cachePath, 'utf8')) as {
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

export async function fetchLiveBillionaireIndex(force = false): Promise<LivePayload> {
  if (!force && cachedLiveIndex.data && Date.now() - cachedLiveIndex.timestamp < CACHE_TTL_MS) {
    return cachedLiveIndex.data;
  }

  const DISK_TTL_MS = 15 * 60 * 1000;
  const cachePath = resolveDataFile('billionaires.json');
  if (!force && fs.existsSync(cachePath)) {
    try {
      const diskPayload = readDiskFallbackPayload();
      if (diskPayload) {
        const parsedMs = Date.parse(String(diskPayload.meta?.lastUpdated || ''));
        if (Number.isFinite(parsedMs) && Date.now() - parsedMs < DISK_TTL_MS) {
          cachedLiveIndex.timestamp = Date.now();
          cachedLiveIndex.data = diskPayload;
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

  cachedLiveIndex.timestamp = Date.now();
  cachedLiveIndex.data = payload;
  return payload;
}
