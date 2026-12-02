import fs from 'fs';
import path from 'path';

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
  global: NormalizedBillionaire[];
  india: NormalizedBillionaire[];
  usa: NormalizedBillionaire[];
  meta: Record<string, unknown>;
}

function resolveDataFile(filename: string): string {
  const candidates = [
    path.resolve(process.cwd(), 'public', 'live-site', 'data', filename),
    path.resolve(process.cwd(), 'dist', 'data', filename),
    path.resolve(process.cwd(), 'data', filename),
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
  allNormalized.sort((a, b) => Number(b.netWorthUsd) - Number(a.netWorthUsd));
  allNormalized.forEach((b, idx) => {
    b.globalRank = idx + 1;
  });

  const globalTop50 = allNormalized.slice(0, 50).map((b) => ({ ...b }));
  const indiaList = allNormalized
    .filter((b) => b.country === 'IN')
    .sort((a, b) => Number(b.netWorthUsd) - Number(a.netWorthUsd))
    .map((b, idx) => ({ ...b, countryRank: idx + 1, indiaRank: idx + 1 }));
  const usaList = allNormalized
    .filter((b) => b.country === 'US')
    .sort((a, b) => Number(b.netWorthUsd) - Number(a.netWorthUsd))
    .map((b, idx) => ({ ...b, countryRank: idx + 1 }));

  return {
    all: allNormalized,
    global: globalTop50,
    india: indiaList,
    usa: usaList,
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
      const worthUsd = Number(r.netWorthUsd || 0);
      const id = String(r.id || '');
      const pct = Number(r.dailyChangePct ?? r.dailyChange ?? 0);
      const dailyUsd = Number(r.dailyChangeUsd ?? parseFloat(((worthUsd * pct) / 100).toFixed(2)));
      return {
        id,
        name: String(r.name || ''),
        country: String(r.country || 'US'),
        countryName: String(r.countryName || 'United States'),
        industry: String(r.industry || 'Diversified'),
        netWorth: worthUsd,
        netWorthUsd: worthUsd,
        publicEquityUsd: Number(r.publicEquityUsd || 0),
        vestedOptionsUsd: Number(r.vestedOptionsUsd || 0),
        privateAssetsUsd: Number(r.privateAssetsUsd || 0),
        netWorthInrCrore: Number(r.netWorthInrCrore || Math.round(worthUsd * fxUsdInr * 100)),
        dailyChange: pct,
        dailyChangePct: pct,
        dailyChangeUsd: dailyUsd,
        perSecondUsd: typeof r.perSecondUsd === 'number' ? r.perSecondUsd : undefined,
        perSecondInr: typeof r.perSecondInr === 'number' ? r.perSecondInr : undefined,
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
        profileUrl: `profiles/${id}.html`,
        hasDedicatedProfile: true,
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

  const configPath = resolveDataFile('holdings-config.json');
  if (!fs.existsSync(configPath)) {
    const fallback = readDiskFallbackPayload();
    if (fallback) return fallback;
    throw new Error('Holdings configuration not found.');
  }

  const config = JSON.parse(fs.readFileSync(configPath, 'utf8')) as HoldingsConfigFile;
  const fx = await fetchLiveFxRate(force);

  const uniqueTickers = new Set<string>();
  for (const cfg of config.billionaires) {
    for (const h of cfg.publicHoldings || []) {
      uniqueTickers.add(h.ticker);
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
        // Fallback prices apply per holding
      }
    })
  );

  const diskMap = new Map<string, NormalizedBillionaire>();
  const disk = readDiskFallbackPayload();
  if (disk) {
    for (const row of disk.all) diskMap.set(row.id, row);
  }

  const normalized: NormalizedBillionaire[] = config.billionaires.map((cfg) => {
    let publicEquityB = 0;
    let vestedOptionsB = 0;
    let privateAssetsB = 0;
    let weightedChangeSum = 0;
    let weightedChangeWeight = 0;
    const disclosures: DisclosureItem[] = [];

    for (const h of cfg.publicHoldings || []) {
      const liveQuote = quotes.get(h.ticker);
      const hasLive = Boolean(liveQuote && liveQuote.priceLocal > 0);
      const rawPriceLocal = hasLive ? liveQuote!.priceLocal : Number(h.fallbackPrice || 0);
      let priceUsd = rawPriceLocal;

      if (h.currency === 'INR') {
        priceUsd = rawPriceLocal / fx.usdInr;
      } else if (h.currency === 'EUR') {
        priceUsd = rawPriceLocal * fx.usdPerEur;
      }

      const pctChange = hasLive ? liveQuote!.dailyChangePct : Number(cfg.baselineDailyChange || 0);
      const isOpt = h.exerciseOptionPrice !== null && h.exerciseOptionPrice !== undefined;
      const spread = isOpt ? Math.max(0, priceUsd - Number(h.exerciseOptionPrice)) : priceUsd;
      const valB = (Number(h.shares) * spread) / 1e9;

      if (isOpt) vestedOptionsB += valB;
      else publicEquityB += valB;

      weightedChangeSum += valB * pctChange;
      weightedChangeWeight += valB;

      disclosures.push({
        companyName: h.companyName,
        ticker: h.ticker,
        exchange: h.exchange,
        shares: h.shares,
        priceUsd: parseFloat(priceUsd.toFixed(2)),
        exerciseOptionPriceUsd: isOpt ? Number(h.exerciseOptionPrice) : null,
        isOption: isOpt,
        valueBillions: parseFloat(valB.toFixed(2)),
      });
    }

    for (const p of cfg.privateAndOptionHoldings || []) {
      const valB = Number(p.valueBillions || 0);
      if (p.isOption) vestedOptionsB += valB;
      else privateAssetsB += valB;
      disclosures.push({ ...p });
    }

    disclosures.sort((a, b) => Number(b.valueBillions) - Number(a.valueBillions));

    const totalB = parseFloat((publicEquityB + vestedOptionsB + privateAssetsB).toFixed(1));
    const finalWorthB = totalB > 0 ? totalB : Number(cfg.baselineNetWorthUsd || 0);
    const inrCrore = Math.round(finalWorthB * fx.usdInr * 100);
    const dailyPct =
      weightedChangeWeight > 0
        ? parseFloat((weightedChangeSum / weightedChangeWeight).toFixed(2))
        : Number(cfg.baselineDailyChange || 0);
    const prevDisk = diskMap.get(cfg.id);

    return {
      id: cfg.id,
      name: cfg.name,
      country: cfg.country,
      countryName: cfg.countryName,
      industry: cfg.industries?.[0] || prevDisk?.industry || 'Diversified',
      netWorth: finalWorthB,
      netWorthUsd: finalWorthB,
      publicEquityUsd: parseFloat(publicEquityB.toFixed(1)),
      vestedOptionsUsd: parseFloat(vestedOptionsB.toFixed(1)),
      privateAssetsUsd: parseFloat(privateAssetsB.toFixed(1)),
      netWorthInrCrore: inrCrore,
      dailyChange: dailyPct,
      dailyChangePct: dailyPct,
      dailyChangeUsd: parseFloat(((finalWorthB * dailyPct) / 100).toFixed(2)),
      perSecondUsd: prevDisk?.perSecondUsd,
      perSecondInr: prevDisk?.perSecondInr,
      primaryTicker:
        prevDisk?.primaryTicker || cfg.publicHoldings?.[0]?.ticker || undefined,
      verification: prevDisk?.verification,
      source: cfg.source,
      industries: cfg.industries || prevDisk?.industries || [],
      age: cfg.age,
      image: `images/avatars/${cfg.id}.jpg`,
      bio: cfg.bio,
      globalRank: 0,
      countryRank: 0,
      profileUrl: `profiles/${cfg.id}.html`,
      hasDedicatedProfile: true,
      disclosures,
      philanthropy: prevDisk?.philanthropy,
      careerTimeline: prevDisk?.careerTimeline,
      historicalYears: prevDisk?.historicalYears,
      historicalValues: prevDisk?.historicalValues,
      methodology:
        'Public SEC Form 4 / Schedule 13D & BSE/NSE promoter shareholding filings × public market quotes + tender-round private equity estimates.',
      sourceAttribution: 'SEC EDGAR, BSE/NSE Disclosures & Open Market/FX APIs',
    };
  });

  const configuredIds = new Set(normalized.map((b) => b.id));
  if (disk) {
    for (const extra of disk.all) {
      if (!configuredIds.has(extra.id)) {
        normalized.push({
          ...extra,
          netWorthInrCrore: Math.round(extra.netWorthUsd * fx.usdInr * 100),
        });
      }
    }
  }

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
