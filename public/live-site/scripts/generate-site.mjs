#!/usr/bin/env node
/**
 * BillionaireWatch.in - Static Pre-Renderer & Multi-Page Profile Generator
 *
 * Reads synchronized valuations from data/billionaires.json and editorial metadata
 * from data/holdings-config.json to:
 *   1. Generate all 65 individual billionaire dossiers (profiles/<id>.html)
 *   2. Sync embedded fallback JSON, <noscript> directory, modified_time, and JSON-LD in index.html
 *   3. Update sitemap.xml & robots.txt with accurate lastmod timestamps
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SITE_ROOT = path.resolve(__dirname, '..');

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getInitials(name) {
  const cleaned = String(name || 'BW')
    .replace(/\([^)]*\)/g, '')
    .replace(/& family/gi, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'BW';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function formatInrCrores(crores) {
  if (Number.isNaN(Number(crores))) return '0';
  const rounded = Math.round(Number(crores)).toString();
  let lastThree = rounded.slice(-3);
  const rest = rounded.slice(0, -3);
  if (rest !== '') lastThree = ',' + lastThree;
  return rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + lastThree;
}

function formatInrLakhCr(crores) {
  const num = Number(crores || 0);
  const lakhCr = num / 100000;
  if (lakhCr >= 1) return `₹${lakhCr.toFixed(2)} Lakh Cr`;
  return `₹${formatInrCrores(num)} Cr`;
}

function formatInrTitleCompact(crores) {
  const num = Number(crores || 0);
  const lakhCr = num / 100000;
  if (lakhCr >= 1) return `₹${lakhCr.toFixed(1)}L Cr`;
  return `₹${formatInrCrores(num)} Cr`;
}

function getCleanShortName(name, fallback = '') {
  const cleaned = String(name || fallback)
    .replace(/\s*\(Estate.*?\)/i, '')
    .replace(/\s*& family/gi, '')
    .trim();
  return cleaned || fallback;
}

const COMPARE_PAIR_SLUGS = [
  'elon-musk-vs-jeff-bezos',
  'gautam-adani-vs-mukesh-ambani',
  'rob-walton-vs-jim-walton',
  'elon-musk-vs-mark-zuckerberg',
  'larry-page-vs-sergey-brin',
  'bernard-arnault-vs-jeff-bezos',
  'shiv-nadar-vs-gautam-adani',
  'warren-buffett-vs-bill-gates'
];

function summarizeStocks(person) {
  const list = Array.isArray(person.disclosures) ? person.disclosures : [];
  if (list.length > 0) {
    return list
      .slice(0, 3)
      .map((d) => `${d.companyName}${d.ticker && d.ticker !== 'PRIVATE' ? ` (${d.ticker})` : ''}: $${Number(d.valueBillions).toFixed(2)}B`)
      .join(', ');
  }
  return `${person.source} (${person.primaryTicker || 'Private Holdings'})`;
}

function buildRequiredFaqs(person, { isLegacy, usdStr, inrCrore, fxRate, perSecFormatted, lastUpdatedHuman }) {
  const shortName = getCleanShortName(person.name, person.id);
  const stocksSummary = summarizeStocks(person);
  const pubPct = Math.min(99, Math.max(1, Math.round((Number(person.publicEquityUsd || 0) / Math.max(0.1, Number(person.netWorthUsd || 1))) * 100)));
  const inrLakhCr = formatInrLakhCr(inrCrore);
  const inrCrFull = `₹${formatInrCrores(inrCrore)} Crore INR`;

  return [
    {
      q: `What is ${shortName}'s net worth today?`,
      a: isLegacy
        ? `${shortName}'s settled legacy estate is valued at ${usdStr} USD (${inrLakhCr} / ${inrCrFull}) at ₹${fxRate.toFixed(2)} per USD as of ${lastUpdatedHuman}. Archived at Legacy Estate #${person.globalRank} following his passing on December 1, 2026 (~99.5% goes to charitable trusts).`
        : `${shortName}'s live net worth today is ${usdStr} USD (${inrLakhCr} / ${inrCrFull}) at ₹${fxRate.toFixed(2)} per USD, ranking Global #${person.globalRank} as of ${lastUpdatedHuman}.`
    },
    {
      q: `How much money does ${shortName} make per second?`,
      a: isLegacy
        ? `${shortName}'s legacy estate earns $0 per second because his Berkshire Hathaway shares are frozen in a settled charitable trust transition (~99.5% committed to philanthropy after $60B+ in lifetime giving).`
        : `${shortName} makes an estimated +$${perSecFormatted} per second (about +$${Math.round(Number(perSecFormatted.replace(/,/g, '')) * 60).toLocaleString('en-US')}/minute) in annualized paper-wealth velocity driven by stock compounding across ${person.source}.`
    },
    {
      q: `Which companies and stocks make up ${shortName}'s wealth?`,
      a: `Verified SEC EDGAR and BSE/NSE filings as of ${lastUpdatedHuman} show ${shortName}'s wealth (${pubPct}% public equity) comes primarily from ${stocksSummary}.`
    }
  ];
}

function formatHumanDate(iso) {
  try {
    return new Date(iso).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC'
    });
  } catch {
    return String(iso).slice(0, 10);
  }
}

function formatShortUtc(iso) {
  try {
    const d = new Date(iso);
    return `${d.toISOString().slice(0, 10)} ${d.toISOString().slice(11, 16)} UTC`;
  } catch {
    return String(iso).slice(0, 10);
  }
}

function buildElonDeepDive(elon, allMerged) {
  const topPeers = allMerged.slice(1, 4);
  const muskWorth = Number(elon.netWorthUsd).toFixed(1);
  const cardsHtml = topPeers.map((p) => {
    const diff = Math.max(0, elon.netWorthUsd - p.netWorthUsd).toFixed(1);
    return `
      <a href="/billionaire/${escapeHtml(p.id)}" class="block rounded-xl border border-hairline bg-canvas p-4 transition hover:border-gold">
        <div class="font-mono text-xs text-mutedInk">World #${p.globalRank}</div>
        <div class="mt-1 font-display text-base font-bold text-ink">${escapeHtml(p.name)}</div>
        <div class="mt-2 font-mono text-xl font-bold text-gold tabular-nums">$${Number(p.netWorthUsd).toFixed(1)}B</div>
        <div class="mt-1 text-xs text-mutedInk tabular-nums">~$${diff}B behind #1</div>
      </a>
    `;
  }).join('\n');

  return `
    <section class="ledger-panel rounded-2xl p-6 sm:p-8 space-y-6">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-hairline pb-5">
        <div>
          <div class="text-xs font-semibold uppercase tracking-wider text-gold">Interactive Money Game</div>
          <h2 class="mt-1 font-display text-2xl font-bold text-ink">Spend Elon Musk's Fortune</h2>
          <p class="mt-1 text-sm text-mutedInk max-w-2xl">
            Ever wondered what you could buy with $${muskWorth}B? Test-spend it on sports teams, islands, and rockets right here.
          </p>
        </div>
        <a href="/spend-elon-money" class="whitespace-nowrap shrink-0 rounded-lg border border-hairline bg-surfaceSoft px-4 py-2 text-xs font-bold text-gold hover:bg-goldBtn hover:text-goldInk hover:border-goldBtn transition">
          Open Fullscreen $1T Mode &rarr;
        </a>
      </div>
      <div id="spend-elon-game-container"></div>
    </section>

    <div class="grid gap-6 md:grid-cols-2">
      <section class="ledger-panel rounded-2xl p-6 space-y-3">
        <h2 class="font-display text-xl font-bold text-ink">SpaceX (NASDAQ: SPCX) Stake</h2>
        <p class="text-sm leading-relaxed text-mutedInk">
          Following SpaceX's landmark June 12, 2026 NASDAQ listing under ticker <span class="font-mono font-semibold text-gold">SPCX</span>, Musk's rocket and Starlink broadband shares now trade live on public markets every day.
        </p>
      </section>

      <section class="ledger-panel rounded-2xl p-6 space-y-3">
        <h2 class="font-display text-xl font-bold text-ink">How Tesla Stock Moves His Fortune</h2>
        <p class="text-sm leading-relaxed text-mutedInk">
          Every $10 change in Tesla's share price adds or subtracts roughly $3.96 billion from Musk's disclosed 395.6M share stake.
        </p>
      </section>
    </div>

    <section class="ledger-panel rounded-2xl p-6 space-y-4">
      <div>
        <h2 class="font-display text-xl font-bold text-ink">How Far Ahead of #2–#4?</h2>
        <p class="mt-1 text-xs text-mutedInk">Live comparison against Ranks #2 through #4.</p>
      </div>
      <div class="grid gap-4 sm:grid-cols-3">
        ${cardsHtml}
      </div>
    </section>
  `;
}

function buildBuffettDeepDive(person, allMerged, fxRate) {
  const usdVal = Number(person.netWorthUsd || 157.5);
  const estateTrustUsd = parseFloat((usdVal * 0.995).toFixed(1));
  const familyShareUsd = parseFloat((usdVal * 0.005).toFixed(2));
  const combinedTotalUsd = parseFloat((60 + estateTrustUsd).toFixed(1));
  const topPeers = allMerged
    .filter((p) => !p.isLegacyEstate && Math.abs(Number(p.netWorthUsd) - usdVal) < 6)
    .slice(0, 4);

  const peerRows = topPeers.map((p) => `
    <a href="/billionaire/${escapeHtml(p.id)}" class="block rounded-xl border border-hairline bg-canvas p-4 transition hover:border-gold">
      <div class="font-mono text-xs text-gold">Active World #${p.globalRank}</div>
      <div class="mt-1 font-display text-sm font-bold text-ink truncate">${escapeHtml(p.name)}</div>
      <div class="mt-1.5 font-mono text-lg font-bold text-gold tabular-nums">$${Number(p.netWorthUsd).toFixed(1)}B</div>
      <div class="mt-1 text-[11px] text-mutedInk">Moved up after Dec 2026</div>
    </a>
  `).join('\n');

  return `
    <section class="ledger-panel rounded-2xl p-6 sm:p-8 space-y-6">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-hairline pb-5">
        <div>
          <div class="text-xs font-semibold uppercase tracking-wider text-gold">Estate Valuation Dossier &middot; ~99.5% Given Away</div>
          <h2 class="mt-1 font-display text-2xl font-bold text-ink">Warren Buffett's Final Fortune &amp; Philanthropy Ledger</h2>
          <p class="mt-1 text-sm text-mutedInk max-w-2xl">
            This dossier audits Warren Buffett's settled $${usdVal.toFixed(1)}B (${formatInrLakhCr(person.netWorthInrCrore)}) Berkshire Hathaway estate and SEC Form 4 share conversion schedule. Looking for the full life tribute? Read our companion story: <a href="/insights/warren-buffett-legacy" class="font-semibold text-gold hover:underline">Warren Buffett Legacy (1930–2026)</a>.
          </p>
        </div>
        <a href="/insights/warren-buffett-legacy" class="whitespace-nowrap shrink-0 rounded-lg bg-goldBtn px-4 py-2 text-xs font-bold text-goldInk hover:brightness-105 transition">
          Read Full Life Tribute &rarr;
        </a>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full min-w-[560px] text-left text-xs sm:text-sm">
          <thead class="border-b border-hairline text-xs text-mutedInk">
            <tr>
              <th class="pb-2.5 pr-4 font-medium">Allocation Stage</th>
              <th class="pb-2.5 pr-4 font-medium">Share / Destination</th>
              <th class="pb-2.5 pr-4 text-right font-medium">USD Valuation</th>
              <th class="pb-2.5 text-right font-medium">INR Equivalent (@ ₹${fxRate.toFixed(2)})</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-hairline tabular-nums">
            <tr>
              <td class="py-3 pr-4 font-medium text-ink">Lifetime Charitable Giving (2006–2026)</td>
              <td class="py-3 pr-4 text-mutedInk">Gates Foundation + 4 Family Foundations</td>
              <td class="py-3 pr-4 text-right font-mono font-bold text-gainGreen">$60.0B+</td>
              <td class="py-3 text-right font-mono text-mutedInk">₹5.58 Lakh Cr+</td>
            </tr>
            <tr>
              <td class="py-3 pr-4 font-medium text-ink">Final Settled Estate Charitable Trust (~99.5%)</td>
              <td class="py-3 pr-4 text-mutedInk">10-Year Sunset Trust (Susie, Howard &amp; Peter Buffett)</td>
              <td class="py-3 pr-4 text-right font-mono font-bold text-gold">$${estateTrustUsd}B</td>
              <td class="py-3 text-right font-mono text-gold">${formatInrLakhCr(Math.round(estateTrustUsd * fxRate * 100))}</td>
            </tr>
            <tr>
              <td class="py-3 pr-4 font-medium text-ink">Family &amp; Personal Bequests (~0.5% Guideline)</td>
              <td class="py-3 pr-4 text-mutedInk">Direct Estate Transition Reserve</td>
              <td class="py-3 pr-4 text-right font-mono text-ink">~$${familyShareUsd}B</td>
              <td class="py-3 text-right font-mono text-mutedInk">₹${formatInrCrores(Math.round(familyShareUsd * fxRate * 100))} Cr</td>
            </tr>
            <tr class="bg-canvas/50">
              <td class="py-3 pr-4 font-bold text-ink">Combined Lifetime Societal Philanthropy</td>
              <td class="py-3 pr-4 font-medium text-ink">~99.5% Wealth Returned to Society</td>
              <td class="py-3 pr-4 text-right font-mono font-extrabold text-gold">$${combinedTotalUsd}B+</td>
              <td class="py-3 text-right font-mono font-bold text-gold">${formatInrLakhCr(Math.round(combinedTotalUsd * fxRate * 100))}+</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="grid gap-4 md:grid-cols-2 pt-2">
        <div class="rounded-xl border border-hairline bg-canvas p-4 space-y-2">
          <h3 class="font-display text-base font-bold text-ink">Berkshire Hathaway 10-Year Sunset Trust</h3>
          <p class="text-xs leading-relaxed text-mutedInk">
            Rather than creating a permanent foundation, Buffett structured his 197,000 Class A Berkshire share pool to convert orderly into Class B shares and distribute 100% of principal and dividends within roughly 10 years—requiring unanimous approval from Susie, Howard, and Peter Buffett while Greg Abel leads Berkshire operations as CEO.
          </p>
        </div>
        <div class="rounded-xl border border-hairline bg-canvas p-4 space-y-2">
          <h3 class="font-display text-base font-bold text-ink">Why His Final $157.5B Rank Reads Legacy Estate #65</h3>
          <p class="text-xs leading-relaxed text-mutedInk">
            Had Buffett never donated $60B+ since 2006, un-donated Berkshire shares would have compounded past $350B by late 2026. Archiving his settled $157.5B estate at #65 ($0/sec velocity) honors that record cleanly while advancing living Top 10 peers—such as Rob Walton ($158.4B) and Alice Walton ($154.3B)—by one rank.
          </p>
        </div>
      </div>

      ${peerRows ? `<div class="space-y-2 pt-1">
        <div class="text-xs font-semibold text-ink">Top 10 Successors Who Moved Up After December 1, 2026</div>
        <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">${peerRows}</div>
      </div>` : ''}

      <div class="flex flex-wrap gap-2.5 border-t border-hairline pt-4 text-xs">
        <a href="/insights/warren-buffett-legacy" class="rounded-lg border border-gold/50 bg-canvas px-3 py-1.5 font-semibold text-gold hover:border-gold transition">Warren Buffett Legacy Story &rarr;</a>
        <a href="/compare/warren-buffett-vs-bill-gates" class="rounded-lg border border-hairline bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-gold transition">Compare Buffett vs Bill Gates</a>
        <a href="/insights/walton-heirs-buffett-beat-big-tech-2026" class="rounded-lg border border-hairline bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-gold transition">Walton Heirs &amp; Berkshire Analysis</a>
        <a href="/insights/billionaire-philanthropy-2026" class="rounded-lg border border-hairline bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-gold transition">2026 Giving Pledge Report</a>
      </div>
    </section>
  `;
}

function buildDisclosuresRows(person) {
  const list = Array.isArray(person.disclosures) && person.disclosures.length > 0
    ? person.disclosures
    : [];

  if (list.length === 0) {
    return `<tr><td colspan="4" class="py-3 text-mutedInk">Consolidated holdings across ${escapeHtml(person.source)} ($${Number(person.netWorthUsd).toFixed(2)}B USD).</td></tr>`;
  }

  return list.map((d) => {
    const sharesText = d.shares > 100
      ? Number(d.shares).toLocaleString('en-US')
      : (d.isOption ? 'Option Pool' : 'Private Stake');
    const badge = d.isOption ? ' <span class="text-xs text-mutedInk">(Options)</span>' : '';
    return `<tr>
      <td class="py-3 pr-3 font-medium text-ink">${escapeHtml(d.companyName)}${badge}</td>
      <td class="py-3 pr-3 font-mono text-xs text-mutedInk">${escapeHtml(d.ticker || 'PRIVATE')}</td>
      <td class="py-3 pr-3 text-right font-mono text-ink">${sharesText}</td>
      <td class="py-3 text-right font-mono font-bold text-gold">$${Number(d.valueBillions).toFixed(2)}B</td>
    </tr>`;
  }).join('\n');
}

function buildRelatedCard(p, showCountryRank) {
  const isLegacy = Boolean(p.isLegacyEstate || p.status === 'legacy-estate');
  const rankLine = isLegacy
    ? `Legacy Estate #${p.globalRank} · 1930–2026`
    : p.country === 'IN' && showCountryRank
    ? `#${p.indiaRank || p.countryRank} India · World #${p.globalRank}`
    : `World #${p.globalRank} · ${escapeHtml(p.countryName || p.country)}`;
  return `
    <a href="/billionaire/${escapeHtml(p.id)}" class="block rounded-xl border border-hairline bg-surface p-4 transition hover:border-gold hover:bg-surfaceSoft">
      <div class="flex items-baseline justify-between gap-2">
        <span class="font-display text-sm font-bold text-ink truncate">${escapeHtml(p.name)}</span>
        <span class="font-mono text-sm font-bold text-gold tabular-nums shrink-0">$${Number(p.netWorthUsd).toFixed(1)}B</span>
      </div>
      <div class="mt-1.5 text-xs text-mutedInk truncate">${rankLine} · ${escapeHtml(p.source)}</div>
    </a>
  `;
}

function synthesizeHistory(worth) {
  const w = Math.max(1, Number(worth || 10));
  const ratios = [0.24, 0.28, 0.33, 0.38, 0.44, 0.54, 0.63, 0.72, 0.81, 0.91, 1.0];
  return ratios.map((r) => parseFloat((w * r).toFixed(1)));
}

function buildComposition(person) {
  if (Array.isArray(person.wealthComposition) && person.wealthComposition.length > 0) {
    return person.wealthComposition.map((c, idx) => ({
      ...c,
      color: idx === 0 ? 'var(--bw-gold-btn, #f9c74f)' : 'var(--bw-blue, #60a5fa)'
    }));
  }
  const total = Math.max(0.1, Number(person.netWorthUsd || 1));
  const pubPct = Math.min(98, Math.max(5, Math.round((Number(person.publicEquityUsd || 0) / total) * 100)));
  const privPct = 100 - pubPct;
  const list = [
    { name: `${person.source} Public Stock`, value: pubPct, color: 'var(--bw-gold-btn, #f9c74f)' }
  ];
  if (privPct > 0) {
    list.push({ name: 'Private Companies & Cash', value: privPct, color: 'var(--bw-blue, #60a5fa)' });
  }
  return list;
}

export function generateSite() {
  const configPath = path.join(SITE_ROOT, 'data', 'holdings-config.json');
  const dataPath = path.join(SITE_ROOT, 'data', 'billionaires.json');
  const templatePath = path.join(SITE_ROOT, 'scripts', 'profile-template.html');

  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  const liveData = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  const template = fs.readFileSync(templatePath, 'utf8');

  const configMap = new Map(config.billionaires.map((c) => [c.id, c]));
  const fxRate = Number(liveData.usdToInr || liveData.meta?.currencyUsdInrRate || config.meta?.defaultUsdInrRate || 92.54);
  const lastUpdatedIso = liveData.lastUpdated || liveData.meta?.lastUpdated || new Date().toISOString();
  const lastUpdatedDate = lastUpdatedIso.slice(0, 10);
  const lastUpdatedHuman = liveData.lastUpdatedFormatted || formatHumanDate(lastUpdatedIso);
  const lastUpdatedShort = formatShortUtc(lastUpdatedIso);

  // Merge live figures + config editorial metadata & sort descending
  const mergedList = liveData.billionaires
    .map((b) => {
      const cfg = configMap.get(b.id) || {};
      const worth = Number(b.netWorthUSD ?? b.netWorthUsd ?? cfg.baselineNetWorthUsd ?? 0);
      const inrCrore = Number(b.netWorthINR_Cr ?? b.netWorthInrCrore ?? Math.round(worth * fxRate * 100));
      const disclosures = Array.isArray(b.disclosures) && b.disclosures.length > 0
        ? b.disclosures
        : [
            ...(cfg.publicHoldings || []).map((ph) => ({
              companyName: ph.companyName,
              ticker: ph.ticker,
              exchange: ph.exchange,
              shares: ph.shares,
              priceUsd: ph.fallbackPrice,
              exerciseOptionPriceUsd: ph.exerciseOptionPrice,
              isOption: Boolean(ph.exerciseOptionPrice),
              valueBillions: parseFloat(((ph.shares * ph.fallbackPrice) / 1e9).toFixed(2))
            })),
            ...(cfg.privateAndOptionHoldings || [])
          ];

      const publicEq = Number(b.publicStakeUSD_Billions ?? b.publicEquityUsd ?? worth * 0.8);
      const privEq = Number(b.privateAssetsBillions ?? b.privateAssetsUsd ?? Math.max(0, worth - publicEq));

      const isLegacy = Boolean(b.isLegacyEstate || b.status === 'legacy-estate' || cfg.isLegacyEstate || cfg.status === 'legacy-estate');

      return {
        ...cfg,
        ...b,
        isLegacyEstate: isLegacy,
        netWorthUsd: parseFloat(worth.toFixed(2)),
        netWorthInrCrore: inrCrore,
        publicEquityUsd: publicEq.toFixed(1),
        vestedOptionsUsd: Number(b.vestedOptionsUsd ?? 0).toFixed(1),
        privateAssetsUsd: privEq.toFixed(1),
        primarySector: cfg.primarySector || b.industry || 'Global Markets',
        disclosures,
        profileUrl: `billionaire/${b.id}`,
        hasDedicatedProfile: true
      };
    })
    .sort((a, b) => Number(Boolean(a.isLegacyEstate)) - Number(Boolean(b.isLegacyEstate)) || Number(b.netWorthUsd) - Number(a.netWorthUsd));

  // Re-assign clean 1-based global and country ranks (living first, legacy estate at #65)
  const countryCounters = {};
  mergedList.forEach((b, idx) => {
    b.globalRank = idx + 1;
    if (!b.isLegacyEstate) {
      countryCounters[b.country] = (countryCounters[b.country] || 0) + 1;
      b.countryRank = countryCounters[b.country];
      if (b.country === 'IN') b.indiaRank = b.countryRank;
    } else {
      b.countryRank = 0;
    }
  });

  // 1. Render all 65 profile pages
  const profilesDir = path.join(SITE_ROOT, 'profiles');
  if (!fs.existsSync(profilesDir)) fs.mkdirSync(profilesDir, { recursive: true });

  for (const person of mergedList) {
    const isLegacy = Boolean(person.isLegacyEstate);
    const usdNum = Number(person.netWorthUsd);
    const usdStr = `$${usdNum.toFixed(1)}B`;
    const inrStr = `${formatInrLakhCr(person.netWorthInrCrore)} · ₹${formatInrCrores(person.netWorthInrCrore)} Cr`;
    const dailyNum = isLegacy ? 0 : Number(person.dailyChangePct ?? person.dailyChange ?? 0);
    const sign = dailyNum >= 0 ? '+' : '';
    const dailyDollar = isLegacy ? 0 : Number(person.dailyDollarChangeBillions ?? (usdNum * dailyNum) / 100);
    const dailyStr = isLegacy ? 'Donated ~99.5% to Charity · Settled Trust' : `${sign}${dailyNum.toFixed(2)}% (${sign}$${Math.abs(dailyDollar).toFixed(2)}B) today`;
    const dailyDeltaClass = isLegacy ? 'text-gold' : dailyNum >= 0 ? 'text-gainGreen' : 'text-lossRed';

    const historyArr = Array.isArray(person.history) && person.history.length >= 10
      ? [...person.history.slice(0, 10), parseFloat(usdNum.toFixed(1))]
      : synthesizeHistory(usdNum);

    const compList = buildComposition(person);

    const compBarHtml = compList.map((c) =>
      `<div style="width:${c.value}%; background:${escapeHtml(c.color)};" title="${escapeHtml(c.name)}: ${c.value}%"></div>`
    ).join('');
    const compLegendHtml = compList.map((c) =>
      `<span class="inline-flex items-center gap-1.5"><span class="inline-block h-2 w-2 rounded-full" style="background:${escapeHtml(c.color)};"></span><span>${escapeHtml(c.name)} (${c.value}%)</span></span>`
    ).join('');

    const defaultTimeline = [
      { year: 'Foundation', event: `Built controlling founder or family enterprise anchor in ${person.source}.` },
      { year: 'Scale', event: `Expanded operating cash flow across ${person.primarySector} and international equity markets.` },
      { year: 'Dec 2026', event: `Ranked Global #${person.globalRank} at ${usdStr} USD (${formatInrLakhCr(person.netWorthInrCrore)}).` }
    ];
    const timelineItems = Array.isArray(person.careerTimeline) && person.careerTimeline.length
      ? person.careerTimeline
      : defaultTimeline;

    const timelineHtml = timelineItems.map((t) =>
      `<li class="flex gap-3 border-b border-hairline/60 pb-2.5 last:border-0 last:pb-0">
        <span class="font-mono text-xs font-bold text-gold shrink-0 w-20">${escapeHtml(t.year)}</span>
        <span class="text-sm text-ink">${escapeHtml(t.event)}</span>
      </li>`
    ).join('\n');

    const perSecNum = isLegacy ? 0 : Number(person.perSecondUSD ?? person.perSecondUsd ?? Math.round(usdNum * 10.35));
    const perSecFormatted = perSecNum.toLocaleString('en-US');
    const shortName = getCleanShortName(person.name, person.id);
    const inrTitleStr = formatInrTitleCompact(person.netWorthInrCrore);

    const faqs = buildRequiredFaqs(person, {
      isLegacy,
      usdStr,
      inrCrore: person.netWorthInrCrore,
      fxRate,
      perSecFormatted,
      lastUpdatedHuman
    });

    const faqHtml = faqs.map((f) =>
      `<div class="py-4 first:pt-2 last:pb-0">
        <h3 class="font-display text-sm font-bold text-ink sm:text-base">${escapeHtml(f.q)}</h3>
        <p class="mt-1.5 text-sm leading-relaxed text-mutedInk">${escapeHtml(f.a)}</p>
      </div>`
    ).join('\n');

    const countryAnchor = person.country === 'IN' ? 'india-pulse' : 'index';
    const countryRankPlain = isLegacy
      ? 'Omaha, USA · 1930–2026'
      : person.country === 'IN'
      ? `#${person.countryRank} in India`
      : `#${person.countryRank} in ${escapeHtml(person.countryName || person.country)}`;

    const adjacentRanks = mergedList
      .filter((p) => p.id !== person.id && !p.isLegacyEstate)
      .sort((a, b) =>
        isLegacy
          ? Math.abs(Number(a.netWorthUsd) - usdNum) - Math.abs(Number(b.netWorthUsd) - usdNum)
          : Math.abs(a.globalRank - person.globalRank) - Math.abs(b.globalRank - person.globalRank)
      )
      .slice(0, 4);
    const adjIds = new Set([person.id, ...adjacentRanks.map((p) => p.id)]);
    const sameCountryPeers = mergedList
      .filter((p) => !adjIds.has(p.id) && p.country === person.country && !p.isLegacyEstate)
      .slice(0, 4);
    const sameSectorPeers = mergedList
      .filter((p) => !adjIds.has(p.id) && p.primarySector === person.primarySector && !p.isLegacyEstate)
      .slice(0, 4);

    const introParagraph = isLegacy
      ? `${person.name} (${usdStr} USD / ${formatInrLakhCr(person.netWorthInrCrore)} settled estate) is preserved in the BillionaireWatch Legacy Archive at position #${person.globalRank} following his passing on December 1, 2026.`
      : `${person.name} holds Global Rank #${person.globalRank} with an independent estimated net worth of ${usdStr} USD (${formatInrLakhCr(person.netWorthInrCrore)}) as of ${lastUpdatedHuman}. Wealth is anchored primarily in ${person.source}.`;
    const bioParagraph = person.bio || `${person.name} ranks #${person.globalRank} worldwide and ${countryRankPlain}, with core equity exposure in ${person.source}. Live market prices and reference USD/INR exchange rates update daily.`;

    const schemaOrg = {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'BillionaireWatch',
      url: 'https://www.billionairewatch.in/',
      logo: 'https://www.billionairewatch.in/logo.png',
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'Editorial Desk',
        email: 'coder96xd@gmail.com'
      }
    };

    const schemaPerson = {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: person.name,
      description: introParagraph,
      url: `https://www.billionairewatch.in/billionaire/${person.id}`,
      image: `https://www.billionairewatch.in/images/og-billionaires/${person.id}.jpg`,
      jobTitle: person.source,
      nationality: person.countryName || person.country,
      ...(person.id === 'warren-buffett'
        ? {
            birthDate: '1930-08-30',
            deathDate: '2026-12-01',
            sameAs: [
              'https://en.wikipedia.org/wiki/Warren_Buffett',
              'https://www.wikidata.org/wiki/Q47213'
            ],
            mainEntityOfPage: {
              '@type': 'ProfilePage',
              '@id': `https://www.billionairewatch.in/billionaire/${person.id}`,
              dateModified: lastUpdatedIso
            }
          }
        : {}),
      netWorth: {
        '@type': 'MonetaryAmount',
        currency: 'USD',
        value: Math.round(usdNum * 1e9)
      },
      knowsAbout: person.industries || [person.primarySector]
    };

    const schemaBreadcrumb = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.billionairewatch.in/' },
        { '@type': 'ListItem', position: 2, name: person.countryName || person.country, item: `https://www.billionairewatch.in/#${countryAnchor}` },
        { '@type': 'ListItem', position: 3, name: person.name, item: `https://www.billionairewatch.in/billionaire/${person.id}` }
      ]
    };

    const schemaFaq = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a }
      }))
    };

    const matchingComparePair = COMPARE_PAIR_SLUGS.find((pair) => {
      const m = pair.match(/^([a-z0-9-]+)-vs-([a-z0-9-]+)$/);
      return m && (m[1] === person.id || m[2] === person.id);
    });
    const comparePeerId = adjacentRanks[0]?.id || (person.id === 'elon-musk' ? 'jeff-bezos' : 'elon-musk');
    const compareCtaHref = matchingComparePair
      ? `/compare/${matchingComparePair}`
      : `/?compare=${encodeURIComponent(person.id)},${encodeURIComponent(comparePeerId)}#compare`;

    const spendCtaHref = person.id === 'elon-musk'
      ? '/spend-elon-money'
      : `/spend-elon-money?who=${encodeURIComponent(person.id)}&name=${encodeURIComponent(shortName)}&worth=${usdNum.toFixed(1)}`;
    const spendCtaLabel = person.id === 'elon-musk'
      ? "Spend Elon's Fortune ($1T Game)"
      : `Spend ${shortName}'s Fortune`;

    const legacyBannerHtml = isLegacy
      ? `<section class="ledger-panel rounded-2xl border-gold/50 p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div class="space-y-1">
            <div class="text-xs font-mono uppercase tracking-wider text-gold">In Memoriam · Legacy Estate Dossier (1930–2026)</div>
            <p class="text-sm text-ink">Following Warren Buffett's passing on December 1, 2026 at age 96, after donating $60B+ during his lifetime, ~99.5% of his final $157.5B Berkshire Hathaway estate goes directly to charitable trusts. Active Top 10 ranks have been updated.</p>
          </div>
          <a href="/insights/warren-buffett-legacy" class="whitespace-nowrap shrink-0 rounded-lg bg-goldBtn px-4 py-2 text-xs font-bold text-goldInk hover:brightness-105 transition">Read Warren Buffett Legacy &rarr;</a>
        </section>`
      : '';

    const exactProfileTitle = `${shortName} Net Worth Today: ${usdStr} (${inrTitleStr}) | BillionaireWatch`;
    const exactProfileDesc = isLegacy
      ? `Track ${shortName}'s settled net worth (${usdStr}) from SEC Form 4 filings. See charitable trust details ($0/sec) and Berkshire Hathaway stock holdings.`
      : `Track ${shortName}'s live net worth (${usdStr}) updated daily from SEC & BSE/NSE filings. See real-time per-second earnings (+$${perSecFormatted}/sec) and stock holdings.`;

    let html = template;
    const replacements = {
      '{{ID}}': person.id,
      '{{NAME}}': escapeHtml(person.name),
      '{{SHORT_NAME}}': escapeHtml(shortName),
      '{{SPEND_CTA_HREF}}': spendCtaHref,
      '{{SPEND_CTA_LABEL}}': escapeHtml(spendCtaLabel),
      '{{COMPARE_CTA_HREF}}': compareCtaHref,
      '{{INITIALS}}': escapeHtml(getInitials(person.name)),
      '{{IS_LEGACY_ESTATE}}': isLegacy ? 'true' : 'false',
      '{{LEGACY_BANNER_HTML}}': legacyBannerHtml,
      '{{PAGE_TITLE}}': escapeHtml(exactProfileTitle),
      '{{META_DESCRIPTION}}': escapeHtml(exactProfileDesc),
      '{{OG_TITLE}}': escapeHtml(exactProfileTitle),
      '{{OG_DESCRIPTION}}': escapeHtml(exactProfileDesc),
      '{{MODIFIED_ISO}}': lastUpdatedIso,
      '{{LAST_UPDATED_HUMAN}}': escapeHtml(lastUpdatedHuman),
      '{{LAST_UPDATED_SHORT}}': escapeHtml(lastUpdatedShort),
      '{{COUNTRY_ANCHOR}}': countryAnchor,
      '{{COUNTRY_NAME}}': escapeHtml(person.countryName || person.country),
      '{{COUNTRY_RANK_PLAIN}}': countryRankPlain,
      '{{RANK_LABEL}}': isLegacy ? `Legacy Estate (#${person.globalRank})` : `World #${person.globalRank}`,
      '{{AGE_LABEL}}': isLegacy ? '1930–2026 (Age 96)' : `Age ${person.age || 'N/A'}`,
      '{{VALUATION_LABEL}}': isLegacy ? 'Settled Charitable Estate' : 'Estimated Total Net Worth',
      '{{SINCE_OPEN_PREFIX}}': isLegacy ? 'Charity Pledge:' : 'Since page opened:',
      '{{SINCE_OPEN_DEFAULT}}': isLegacy ? '~99.5% Donated' : '+$0',
      '{{PER_SECOND_DISPLAY}}': isLegacy ? '$0/sec (Charitable Trust)' : `+$${perSecFormatted}/sec`,
      '{{GLOBAL_RANK}}': String(person.globalRank),
      '{{PRIMARY_SECTOR}}': escapeHtml(person.primarySector),
      '{{USD_SHORT}}': usdStr,
      '{{USD_DISPLAY}}': `${usdStr} USD`,
      '{{INR_DISPLAY}}': inrStr,
      '{{FX_RATE}}': fxRate.toFixed(2),
      '{{DAILY_CHANGE_DISPLAY}}': dailyStr,
      '{{DAILY_DELTA_CLASS}}': dailyDeltaClass,
      '{{PRIMARY_TICKER}}': escapeHtml(person.primaryTicker || 'PRIVATE'),
      '{{PER_SECOND_USD}}': perSecFormatted,
      '{{AGE}}': person.age ? String(person.age) : 'N/A',
      '{{SOURCE}}': escapeHtml(person.source),
      '{{INTRO_PARAGRAPH}}': escapeHtml(introParagraph),
      '{{BIO_PARAGRAPH}}': escapeHtml(bioParagraph),
      '{{PUBLIC_EQUITY_USD}}': person.publicEquityUsd,
      '{{VESTED_OPTIONS_USD}}': person.vestedOptionsUsd,
      '{{PRIVATE_ASSETS_USD}}': person.privateAssetsUsd,
      '{{DISCLOSURES_ROWS}}': buildDisclosuresRows(person),
      '{{COMPOSITION_BAR_HTML}}': compBarHtml,
      '{{COMPOSITION_LEGEND_HTML}}': compLegendHtml,
      '{{CAREER_TIMELINE_HTML}}': timelineHtml,
      '{{PHILANTHROPY_TEXT}}': escapeHtml(person.philanthropy || `${person.name} channels charitable initiatives across education, healthcare, and capital endowments aligned with family holdings.`),
      '{{ELON_DEEP_DIVE_SECTION}}': person.id === 'elon-musk' ? buildElonDeepDive(person, mergedList) : '',
      '{{BUFFETT_DEEP_DIVE_SECTION}}': person.id === 'warren-buffett' ? buildBuffettDeepDive(person, mergedList, fxRate) : '',
      '{{ELON_EXTRA_SCRIPTS}}': person.id === 'elon-musk' ? '<script src="/assets/js/spend-elon-game.js" defer></script>' : '',
      '{{FAQ_HTML}}': faqHtml,
      '{{RELATED_COUNTRY_HTML}}': sameCountryPeers.length
        ? sameCountryPeers.map((p) => buildRelatedCard(p, true)).join('\n')
        : sameSectorPeers.map((p) => buildRelatedCard(p, false)).join('\n'),
      '{{RELATED_SECTOR_HTML}}': sameSectorPeers.length
        ? sameSectorPeers.map((p) => buildRelatedCard(p, false)).join('\n')
        : mergedList.slice(0, 4).filter((p) => p.id !== person.id).map((p) => buildRelatedCard(p, false)).join('\n'),
      '{{RELATED_ADJACENT_HTML}}': adjacentRanks.map((p) => buildRelatedCard(p, false)).join('\n'),
      '{{HISTORY_JSON}}': JSON.stringify(historyArr),
      '{{CHART_COLOR}}': '#f9c74f',
      '{{COMPOSITION_LABELS_JSON}}': JSON.stringify(compList.map((c) => c.name)),
      '{{COMPOSITION_VALUES_JSON}}': JSON.stringify(compList.map((c) => c.value)),
      '{{COMPOSITION_COLORS_JSON}}': JSON.stringify(compList.map((c) => c.color)),
      '{{SCHEMA_ORGANIZATION_JSON}}': JSON.stringify(schemaOrg),
      '{{SCHEMA_PERSON_JSON}}': JSON.stringify(schemaPerson),
      '{{SCHEMA_BREADCRUMB_JSON}}': JSON.stringify(schemaBreadcrumb),
      '{{SCHEMA_FAQ_JSON}}': JSON.stringify(schemaFaq)
    };

    for (const [token, val] of Object.entries(replacements)) {
      html = html.split(token).join(val);
    }

    fs.writeFileSync(path.join(profilesDir, `${person.id}.html`), html, 'utf8');
  }

  // 2. Sync index.html markers without overwriting its layout
  const indexPath = path.join(SITE_ROOT, 'index.html');
  if (fs.existsSync(indexPath)) {
    let indexHtml = fs.readFileSync(indexPath, 'utf8');

    const topActive = mergedList.find((b) => !b.isLegacyEstate) || mergedList[0];
    const topShortName = getCleanShortName(topActive.name, topActive.id);
    const homeTitle = `Live Billionaire Net Worth Tracker (2026): #1 ${topShortName} ($${Number(topActive.netWorthUsd).toFixed(1)}B)`;
    const homeDesc = `Track live billionaire net worth (2026) led by #1 ${topShortName} ($${Number(topActive.netWorthUsd).toFixed(1)}B). Audited SEC & BSE/NSE filings, rankings & per-second earnings.`;

    indexHtml = indexHtml
      .replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${escapeHtml(homeTitle)}</title>`)
      .replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i, () => `<meta name="description" content="${escapeHtml(homeDesc)}" />`)
      .replace(/<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i, () => `<meta property="og:title" content="${escapeHtml(homeTitle)}" />`)
      .replace(/<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i, () => `<meta property="og:description" content="${escapeHtml(homeDesc)}" />`)
      .replace(/<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i, () => `<meta name="twitter:title" content="${escapeHtml(homeTitle)}" />`)
      .replace(/<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i, () => `<meta name="twitter:description" content="${escapeHtml(homeDesc)}" />`)
      .replace(
        /<meta\s+property="article:modified_time"\s+content="[^"]*"\s*\/?>/i,
        () => `<meta property="article:modified_time" content="${lastUpdatedIso}" />`
      );

    const indiaLeader = mergedList.find((b) => b.country === 'IN') || mergedList[0];
    const schemaBlock = `<!-- SEO_SCHEMA_START -->
  <script type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'BillionaireWatch — Live Billionaire Net Worth Tracker & Wealth Rankings',
      alternateName: 'BillionaireWatch.in',
      url: 'https://www.billionairewatch.in/',
      description: 'Live billionaire net worth tracker and real-time wealth rankings covering the World Top 50 and India Top 15 Richest List in USD ($B) and INR (₹ Crores), audited via SEC EDGAR, BSE/NSE filings, and live quotes.',
      dateModified: lastUpdatedIso,
      publisher: {
        '@type': 'Organization',
        name: 'BillionaireWatch',
        url: 'https://www.billionairewatch.in/',
        logo: 'https://www.billionairewatch.in/logo.png',
        contactPoint: { '@type': 'ContactPoint', contactType: 'Editorial Desk', email: 'coder96xd@gmail.com' }
      }
    })}</script>
  <script type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'BillionaireWatch — Live Billionaire Net Worth Tracker & What-If Simulator',
      url: 'https://www.billionairewatch.in/',
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'All',
      isAccessibleForFree: true,
      description: 'Interactive real-time wealth rankings tracker with market crash stress simulation, USD/INR Crores converter, side-by-side comparison tool, and SEC Form 4 & BSE/NSE verification.',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }
    })}</script>
  <script type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Dataset',
      name: 'Global Top 50 & India Richest List Net Worth Dataset (2026)',
      description: 'Synchronized equity-audited dataset tracking public shareholdings, SEC Form 4 / Schedule 13D disclosures, BSE/NSE promoter filings, and private tender round benchmarks.',
      url: 'https://www.billionairewatch.in/data/billionaires.json',
      license: 'https://creativecommons.org/licenses/by/4.0/',
      isAccessibleForFree: true,
      keywords: [
        'Live Billionaire Net Worth Tracker',
        'Real-Time Wealth Rankings',
        'World & India Richest List',
        'SEC Form 4 Disclosures',
        'BSE NSE Promoter Shareholding'
      ],
      dateModified: lastUpdatedIso,
      creator: {
        '@type': 'Organization',
        name: 'BillionaireWatch',
        url: 'https://www.billionairewatch.in/'
      },
      distribution: [
        {
          '@type': 'DataDownload',
          encodingFormat: 'application/json',
          contentUrl: 'https://www.billionairewatch.in/data/billionaires.json'
        }
      ]
    })}</script>
  <script type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'World & India Richest List: Global Top 10 Live Wealth Rankings',
      numberOfItems: 10,
      itemListElement: mergedList.filter((b) => !b.isLegacyEstate).slice(0, 10).map((b) => ({
        '@type': 'ListItem',
        position: b.globalRank,
        url: `https://www.billionairewatch.in/billionaire/${b.id}`,
        name: `${b.name} ($${Number(b.netWorthUsd).toFixed(1)}B)`
      }))
    })}</script>
  <script type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'Who is #1 on the live billionaire net worth tracker right now?',
          acceptedAnswer: { '@type': 'Answer', text: `${mergedList[0].name} holds Rank #1 globally at $${Number(mergedList[0].netWorthUsd).toFixed(1)}B USD as of ${lastUpdatedHuman}.` }
        },
        {
          '@type': 'Question',
          name: 'Who leads the India Richest List in INR Crores?',
          acceptedAnswer: { '@type': 'Answer', text: `${indiaLeader.name} ranks #1 in India at ${formatInrLakhCr(indiaLeader.netWorthInrCrore)} ($${Number(indiaLeader.netWorthUsd).toFixed(1)}B USD).` }
        },
        {
          '@type': 'Question',
          name: 'What happened to Warren Buffett on the BillionaireWatch rankings?',
          acceptedAnswer: { '@type': 'Answer', text: 'Following Warren Buffett’s passing on December 1, 2026 at age 96, having already given $60B+ in his lifetime, ~99.5% of his final $157.5B Berkshire Hathaway estate went to charitable trusts. His profile moved to Legacy Estate #65, moving living ranks #7 through #64 up one spot.' }
        },
        {
          '@type': 'Question',
          name: 'Are real-time earnings per second paid out in cash?',
          acceptedAnswer: { '@type': 'Answer', text: 'No. Per-second counters illustrate annualized paper-wealth velocity derived from underlying equity appreciation and compounding, rather than liquid cash payouts.' }
        },
        {
          '@type': 'Question',
          name: 'Can I simulate how a 20% market crash affects billionaire rankings?',
          acceptedAnswer: { '@type': 'Answer', text: 'Yes. The interactive What-If Equity Shock & USD/INR Stress Simulator on BillionaireWatch shocks public stakes by up to ±30% while leaving private tender valuations anchored and re-ranks the Top 10 live.' }
        },
        {
          '@type': 'Question',
          name: 'How are private companies like ByteDance or Red Bull valued?',
          acceptedAnswer: { '@type': 'Answer', text: 'Unlisted holdings use dated institutional tender offer benchmarks, secondary share sale disclosures, and public peer EV/EBITDA multiples.' }
        }
      ]
    })}</script>
  <!-- SEO_SCHEMA_END -->`;

    const seoMarkerRegex = /<!-- SEO_SCHEMA_START -->[\s\S]*?<!-- SEO_SCHEMA_END -->/;
    if (seoMarkerRegex.test(indexHtml)) {
      indexHtml = indexHtml.replace(seoMarkerRegex, () => schemaBlock);
    }

    const activeList = mergedList.filter((b) => !b.isLegacyEstate);
    const exactTop10Usd = parseFloat(activeList.slice(0, 10).reduce((s, b) => s + Number(b.netWorthUsd), 0).toFixed(1));
    const eurToUsdNum = Number(liveData.eurToUsd || 1.0939);
    const usdToEurNum = Number((1 / eurToUsdNum).toFixed(4));
    const topSurgeEarly = [...activeList].sort((a, b) => Number(b.dailyChangePct || 0) - Number(a.dailyChangePct || 0))[0];

    const fallbackPayload = {
      lastUpdated: lastUpdatedIso,
      lastUpdatedFormatted: lastUpdatedHuman,
      usdToInr: fxRate,
      eurToUsd: eurToUsdNum,
      top10CombinedUSD: exactTop10Usd,
      indiaTop5CombinedINR_Cr: mergedList.filter((b) => b.country === 'IN').slice(0, 5).reduce((s, b) => s + Number(b.netWorthInrCrore), 0),
      biggestGainer: liveData.biggestGainer || null,
      biggestLoser: liveData.biggestLoser || null,
      auditReport: liveData.auditReport || null,
      billionaires: liveData.billionaires
    };
    const fallbackScript = `<!-- BW_FALLBACK_DATA_START -->\n  <script id="bw-fallback-data" type="application/json">${JSON.stringify(fallbackPayload)}</script>\n  <!-- BW_FALLBACK_DATA_END -->`;
    const fallbackRegex = /<!-- BW_FALLBACK_DATA_START -->[\s\S]*?<!-- BW_FALLBACK_DATA_END -->/;
    if (fallbackRegex.test(indexHtml)) {
      indexHtml = indexHtml.replace(fallbackRegex, () => fallbackScript);
    }

    // Sync Hero KPIs, FX stamps, stress simulator initial values & FAQ #1 from the single source of truth
    const replaceByIdText = (src, id, text, classAttr) => {
      const rx = new RegExp(`(<[a-z0-9]+\\b[^>]*id="${id}"[^>]*>)([\\s\\S]*?)(<\\/[a-z0-9]+>)`, 'i');
      return src.replace(rx, (_m, open, _inner, close) => {
        const updatedOpen = classAttr ? open.replace(/class="[^"]*"/i, `class="${classAttr}"`) : open;
        return `${updatedOpen}${escapeHtml(text)}${close}`;
      });
    };

    indexHtml = replaceByIdText(indexHtml, 'fxStamp', `1 USD = ₹${fxRate.toFixed(2)} · €${usdToEurNum.toFixed(3)}`);
    indexHtml = replaceByIdText(indexHtml, 'fxCardInr', fxRate.toFixed(2));
    indexHtml = replaceByIdText(indexHtml, 'fxCardEur', usdToEurNum.toFixed(4));
    indexHtml = replaceByIdText(indexHtml, 'kpiGlobal1Name', topActive.name);
    indexHtml = replaceByIdText(indexHtml, 'kpiGlobal1Val', `$${Number(topActive.netWorthUsd).toFixed(1)}B`);
    indexHtml = replaceByIdText(indexHtml, 'kpiIndia1Name', indiaLeader.name);
    indexHtml = replaceByIdText(indexHtml, 'kpiIndia1Val', `$${Number(indiaLeader.netWorthUsd).toFixed(1)}B`);
    indexHtml = replaceByIdText(indexHtml, 'kpiTop10Val', `$${exactTop10Usd.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}B`);
    indexHtml = replaceByIdText(indexHtml, 'stressTop10Out', `$${exactTop10Usd.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}B`);
    indexHtml = replaceByIdText(indexHtml, 'stressIndia1Out', `$${Number(indiaLeader.netWorthUsd).toFixed(1)}B`);
    if (topSurgeEarly) {
      const sp = Number(topSurgeEarly.dailyChangePct || 0);
      indexHtml = replaceByIdText(indexHtml, 'kpiMoverName', topSurgeEarly.name);
      indexHtml = replaceByIdText(
        indexHtml,
        'kpiMoverDelta',
        `${sp >= 0 ? '+' : ''}${sp.toFixed(2)}%`,
        `mt-0.5 font-mono text-lg font-bold tabular-nums ${sp >= 0 ? 'text-gainGreen' : 'text-lossRed'}`
      );
    }
    indexHtml = replaceByIdText(
      indexHtml,
      'faqNum1',
      `${topActive.name} holds #1 globally at $${Number(topActive.netWorthUsd).toFixed(1)}B thanks to stakes in ${topActive.source}.`
    );

    const directoryRows = mergedList.map((b) => {
      const computedInrCr = Math.round(Number(b.netWorthUsd) * fxRate * 100);
      return `<tr class="hover:bg-surfaceSoft/50 transition"><td class="px-4 py-2 font-mono font-semibold ${b.isLegacyEstate || b.globalRank <= 3 ? 'text-gold' : 'text-mutedInk'} whitespace-nowrap">${b.isLegacyEstate ? `Estate #${b.globalRank}` : `#${b.globalRank}`}</td><td class="px-4 py-2"><a href="/billionaire/${escapeHtml(b.id)}" class="font-semibold text-ink hover:text-gold">${escapeHtml(b.name)}</a></td><td class="px-4 py-2 text-mutedInk whitespace-nowrap">${escapeHtml(b.countryName || b.country)}</td><td class="px-4 py-2 text-right font-mono text-gold tabular-nums whitespace-nowrap">$${Number(b.netWorthUsd).toFixed(1)}B</td><td class="px-4 py-2 text-right font-mono text-mutedInk tabular-nums whitespace-nowrap">₹${formatInrCrores(computedInrCr)} Cr</td><td class="px-4 py-2 text-mutedInk">${escapeHtml(b.source)}</td></tr>`;
    }).join('');
    const completeDirBlock = `<!-- COMPLETE_DIRECTORY_START -->\n  <section id="completeDirectorySection" class="mx-auto max-w-7xl px-4 pb-6 sm:px-6">\n    <details class="bw-panel rounded-2xl overflow-hidden">\n      <summary class="cursor-pointer list-none px-6 py-4 flex flex-wrap items-center justify-between gap-2 hover:bg-surfaceSoft/50 transition">\n        <span id="completeDirectoryHeading" class="font-display text-sm sm:text-base font-bold text-ink">Complete Billionaire Net Worth Directory (${escapeHtml(lastUpdatedHuman)})</span>\n        <span class="font-mono text-[11px] text-gold">Show / Hide All ${mergedList.length} Synced Rows &darr;</span>\n      </summary>\n      <div class="bw-scroll-x overflow-x-auto border-t border-hairline">\n        <table class="w-full min-w-[680px] text-left text-xs">\n          <thead class="border-b border-hairline bg-surfaceSoft/70 text-mutedInk">\n            <tr><th class="px-4 py-2.5">Rank</th><th class="px-4 py-2.5">Name</th><th class="px-4 py-2.5">Country</th><th class="px-4 py-2.5 text-right">USD</th><th class="px-4 py-2.5 text-right">INR</th><th class="px-4 py-2.5">Source</th></tr>\n          </thead>\n          <tbody id="completeDirectoryTbody" class="divide-y divide-hairline">${directoryRows}</tbody>\n        </table>\n      </div>\n    </details>\n  </section>\n  <!-- COMPLETE_DIRECTORY_END -->`;
    const completeDirRegex = /<!-- COMPLETE_DIRECTORY_START -->[\s\S]*?<!-- COMPLETE_DIRECTORY_END -->/;
    if (completeDirRegex.test(indexHtml)) {
      indexHtml = indexHtml.replace(completeDirRegex, () => completeDirBlock);
    }

    const noscriptRows = mergedList.map((b) => {
      const computedInrCr = Math.round(Number(b.netWorthUsd) * fxRate * 100);
      return `<tr><td>${b.isLegacyEstate ? `Estate #${b.globalRank}` : `#${b.globalRank}`}</td><td><a href="/billionaire/${escapeHtml(b.id)}">${escapeHtml(b.name)}</a></td><td>${escapeHtml(b.countryName || b.country)}</td><td>$${Number(b.netWorthUsd).toFixed(1)}B</td><td>₹${formatInrCrores(computedInrCr)} Cr</td><td>${escapeHtml(b.source)}</td></tr>`;
    }).join('');
    const noscriptBlock = `<!-- NOSCRIPT_TABLE_START -->\n  <noscript><section style="max-width:1100px;margin:24px auto;padding:16px;color:inherit;"><h2>Complete Billionaire Net Worth Directory (${escapeHtml(lastUpdatedHuman)})</h2><table style="width:100%;border-collapse:collapse;"><thead><tr><th>Rank</th><th>Name</th><th>Country</th><th>USD</th><th>INR</th><th>Source</th></tr></thead><tbody>${noscriptRows}</tbody></table></section></noscript>\n  <!-- NOSCRIPT_TABLE_END -->`;
    const noscriptRegex = /<!-- NOSCRIPT_TABLE_START -->[\s\S]*?<!-- NOSCRIPT_TABLE_END -->/;
    if (noscriptRegex.test(indexHtml)) {
      indexHtml = indexHtml.replace(noscriptRegex, () => noscriptBlock);
    }

    // Sync SSR Market Pulse Bar, Top 25 Ledger Rows & Sync Stamp (zero "Loading..." placeholders for crawlers)
    const activeMovers = activeList;
    const topSurge = topSurgeEarly;
    const topDrop = [...activeMovers].sort((a, b) => Number(a.dailyChangePct || 0) - Number(b.dailyChangePct || 0))[0];
    const upCount = activeMovers.filter((b) => Number(b.dailyChangePct || 0) > 0).length;
    const downCount = activeMovers.filter((b) => Number(b.dailyChangePct || 0) < 0).length;

    if (topSurge && topDrop) {
      const surgeDelta = Math.abs(Number(topSurge.dailyDollarChangeBillions ?? (topSurge.netWorthUsd * Number(topSurge.dailyChangePct || 0)) / 100));
      const dropDelta = Math.abs(Number(topDrop.dailyDollarChangeBillions ?? (topDrop.netWorthUsd * Number(topDrop.dailyChangePct || 0)) / 100));
      const marketBarHtml = `<!-- MARKET_PULSE_BAR_START -->
      <div class="grid gap-2.5 sm:grid-cols-3 text-xs">
        <button id="marketTopSurgeBtn" type="button" data-view-profile="${escapeHtml(topSurge.id)}" class="flex items-center justify-between gap-2 rounded-xl border border-gainGreen/30 bg-canvas px-3.5 py-2.5 text-left hover:border-gainGreen transition cursor-pointer">
          <div class="min-w-0">
            <span class="block text-[10px] font-bold uppercase tracking-wider text-gainGreen">▲ Biggest Surge Today</span>
            <span id="marketTopSurgeName" class="block truncate font-semibold text-ink mt-0.5">${escapeHtml(topSurge.name)} (+$${surgeDelta.toFixed(2)}B)</span>
          </div>
          <span id="marketTopSurgeVal" class="font-mono font-bold text-gainGreen tabular-nums shrink-0">+${Number(topSurge.dailyChangePct || 0).toFixed(2)}%</span>
        </button>

        <button id="marketTopDropBtn" type="button" data-view-profile="${escapeHtml(topDrop.id)}" class="flex items-center justify-between gap-2 rounded-xl border border-lossRed/30 bg-canvas px-3.5 py-2.5 text-left hover:border-lossRed transition cursor-pointer">
          <div class="min-w-0">
            <span class="block text-[10px] font-bold uppercase tracking-wider text-lossRed">▼ Biggest Drop Today</span>
            <span id="marketTopDropName" class="block truncate font-semibold text-ink mt-0.5">${escapeHtml(topDrop.name)} (${Number(topDrop.dailyChangePct || 0) >= 0 ? '+' : '-'}$${dropDelta.toFixed(2)}B)</span>
          </div>
          <span id="marketTopDropVal" class="font-mono font-bold ${Number(topDrop.dailyChangePct || 0) < 0 ? 'text-lossRed' : 'text-gainGreen'} tabular-nums shrink-0">${Number(topDrop.dailyChangePct || 0).toFixed(2)}%</span>
        </button>

        <div class="flex items-center justify-between gap-2 rounded-xl border border-hairline bg-canvas px-3.5 py-2.5">
          <div class="min-w-0">
            <span class="block text-[10px] font-bold uppercase tracking-wider text-gold">Live Stock Market Pulse</span>
            <span id="marketBreadthText" class="block truncate font-semibold text-ink mt-0.5">${upCount} Surging · ${downCount} Dropping today</span>
          </div>
          <span class="font-mono text-[10px] font-bold text-gold border border-gold/40 rounded px-1.5 py-0.5 shrink-0">15m Live</span>
        </div>
      </div>
      <!-- MARKET_PULSE_BAR_END -->`;
      const pulseMarker = /<!-- MARKET_PULSE_BAR_START -->[\s\S]*?<!-- MARKET_PULSE_BAR_END -->/;
      if (pulseMarker.test(indexHtml)) {
        indexHtml = indexHtml.replace(pulseMarker, () => marketBarHtml);
      }
    }

    const ssrLedgerRows = mergedList.slice(0, 25).map((b) => {
      const legacy = Boolean(b.isLegacyEstate);
      const pct = Number(b.dailyChangePct ?? 0);
      const deltaUsd = Math.abs(Number(b.dailyDollarChangeBillions ?? (b.netWorthUsd * pct) / 100));
      const sign = pct >= 0 ? '+' : '-';
      const pubUsd = Number(b.publicStakeUSD_Billions ?? b.publicEquityUsd ?? 0);
      const privUsd = Number(b.privateAssetsBillions ?? b.privateAssetsUsd ?? 0);
      const perSec = legacy ? 0 : Math.max(10, Number(b.perSecondUSD ?? b.perSecondUsd ?? Math.round(b.netWorthUsd * 10.35)));
      const pubLabel = b.verification?.publicSource || (pubUsd > 0 ? `${b.primaryTicker || 'Stock'} Holdings` : 'Private Business');
      const tenderLabel = b.verification?.tenderBenchmark || (privUsd > 0 ? 'Private Shares & Cash' : '—');
      return `<tr class="transition hover:bg-surfaceSoft/60">
        <td class="sticky left-0 z-10 bg-surface px-3 sm:px-4 py-3.5 font-mono text-xs font-bold ${b.globalRank <= 3 || legacy ? 'text-gold' : 'text-mutedInk'} tabular-nums whitespace-nowrap">${legacy ? 'Estate' : `#${b.globalRank}`}</td>
        <td class="px-4 py-3.5">
          <div class="flex items-center gap-3">
            <div class="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-hairline bg-canvas">
              <img src="/images/avatars/${escapeHtml(b.id)}.jpg" alt="${escapeHtml(b.name)}" loading="lazy" class="h-full w-full object-cover" referrerpolicy="no-referrer" />
            </div>
            <div class="min-w-0">
              <button type="button" data-view-profile="${escapeHtml(b.id)}" class="text-left block truncate font-display font-bold text-ink hover:text-gold">${escapeHtml(b.name)}</button>
              <div class="text-xs text-mutedInk">${escapeHtml(b.countryName || b.country)} · ${escapeHtml(b.source)}</div>
            </div>
          </div>
        </td>
        <td class="px-4 py-3.5 text-right tabular-nums"><div class="font-mono font-bold text-gold">$${Number(b.netWorthUsd).toFixed(1)}B</div></td>
        <td class="px-4 py-3.5 text-right font-mono text-xs font-semibold tabular-nums ${legacy ? 'text-mutedInk' : (pct >= 0 ? 'text-gainGreen' : 'text-lossRed')}">${legacy ? '<div>Settled Trust</div><div class="text-[11px]">Dec 1, 2026</div>' : `<div>${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%</div><div class="text-[11px]">${sign}$${deltaUsd.toFixed(2)}B</div>`}</td>
        <td class="px-4 py-3.5 text-right font-mono tabular-nums whitespace-nowrap">${legacy ? '<div class="text-xs font-bold text-gold">Legacy Estate</div><div class="text-[11px] text-mutedInk">$0/sec</div>' : `<div class="text-xs font-bold text-gainGreen" data-live-earned="${escapeHtml(b.id)}">+$0</div><div class="text-[11px] text-mutedInk">+$${perSec.toLocaleString('en-US')}/sec</div>`}</td>
        <td class="px-4 py-3.5 max-w-[230px]"><div class="font-mono text-xs font-semibold text-ink tabular-nums">$${pubUsd.toFixed(2)}B <span class="text-mutedInk font-normal">(${escapeHtml(b.primaryTicker || 'PRIVATE')})</span></div><div class="truncate text-[11px] text-gold">${escapeHtml(pubLabel)}</div></td>
        <td class="px-4 py-3.5 max-w-[210px]"><div class="font-mono text-xs font-semibold text-privateBlue tabular-nums">$${privUsd.toFixed(2)}B</div><div class="truncate text-[11px] text-mutedInk">${escapeHtml(tenderLabel)}</div></td>
        <td class="px-4 py-3.5 text-right font-mono text-xs text-mutedInk tabular-nums">${legacy ? '1930–2026' : (b.age || '—')}</td>
        <td class="px-4 py-3.5 text-right whitespace-nowrap"><button type="button" data-view-profile="${escapeHtml(b.id)}" class="mr-1.5 rounded-md bg-goldBtn px-2.5 py-1 text-[11px] font-bold text-goldInk hover:brightness-105 transition">View Detailed Profile</button><a href="/billionaire/${escapeHtml(b.id)}" class="rounded-md border border-hairline bg-canvas px-2 py-1 text-[11px] font-semibold text-mutedInk hover:border-gold hover:text-ink transition">Story &rarr;</a></td>
      </tr>`;
    }).join('\n');

    const ledgerMarker = /<!-- LEDGER_TBODY_START -->[\s\S]*?<!-- LEDGER_TBODY_END -->/;
    if (ledgerMarker.test(indexHtml)) {
      indexHtml = indexHtml.replace(ledgerMarker, () => `<!-- LEDGER_TBODY_START -->\n${ssrLedgerRows}\n<!-- LEDGER_TBODY_END -->`);
    }

    const syncCardMarker = /<!-- SYNC_CARD_STAMP_START -->[\s\S]*?<!-- SYNC_CARD_STAMP_END -->/;
    if (syncCardMarker.test(indexHtml)) {
      indexHtml = indexHtml.replace(syncCardMarker, () => `<!-- SYNC_CARD_STAMP_START -->\n          <div class="rounded-lg border border-hairline bg-canvas px-3 py-2 font-mono text-[11px] text-gold" data-bw-sync-stamp>Last Synced: ${escapeHtml(lastUpdatedShort)}</div>\n          <!-- SYNC_CARD_STAMP_END -->`);
    }

    fs.writeFileSync(indexPath, indexHtml, 'utf8');
  }

  // 3. Regenerate clean extensionless sitemap.xml & robots.txt
  const coreUrls = [
    { loc: 'https://www.billionairewatch.in/', lastmod: lastUpdatedDate, changefreq: 'daily', priority: '1.0' },
    { loc: 'https://www.billionairewatch.in/profiles', lastmod: lastUpdatedDate, changefreq: 'daily', priority: '0.96' },
    { loc: 'https://www.billionairewatch.in/tools/wealth-blueprint', lastmod: lastUpdatedDate, changefreq: 'weekly', priority: '0.96' },
    { loc: 'https://www.billionairewatch.in/advisor', lastmod: lastUpdatedDate, changefreq: 'weekly', priority: '0.94' },
    { loc: 'https://www.billionairewatch.in/spend-elon-money', lastmod: lastUpdatedDate, changefreq: 'daily', priority: '0.92' },
    { loc: 'https://www.billionairewatch.in/articles', lastmod: lastUpdatedDate, changefreq: 'weekly', priority: '0.90' },
    { loc: 'https://www.billionairewatch.in/insights', lastmod: lastUpdatedDate, changefreq: 'weekly', priority: '0.88' },
    { loc: 'https://www.billionairewatch.in/analysis', lastmod: lastUpdatedDate, changefreq: 'weekly', priority: '0.85' },
    { loc: 'https://www.billionairewatch.in/about', lastmod: lastUpdatedDate, changefreq: 'monthly', priority: '0.75' },
    { loc: 'https://www.billionairewatch.in/contact', lastmod: lastUpdatedDate, changefreq: 'monthly', priority: '0.70' },
    { loc: 'https://www.billionairewatch.in/privacy-policy', lastmod: lastUpdatedDate, changefreq: 'monthly', priority: '0.50' },
    { loc: 'https://www.billionairewatch.in/terms', lastmod: lastUpdatedDate, changefreq: 'monthly', priority: '0.50' },
    { loc: 'https://www.billionairewatch.in/disclaimer', lastmod: lastUpdatedDate, changefreq: 'monthly', priority: '0.50' }
  ];

  const profileUrls = mergedList.map((b) => ({
    loc: `https://www.billionairewatch.in/billionaire/${b.id}`,
    lastmod: lastUpdatedDate,
    changefreq: 'daily',
    priority: b.globalRank <= 10 || b.country === 'IN' ? '0.95' : '0.88'
  }));

  const comparePairs = [
    'elon-musk-vs-jeff-bezos',
    'gautam-adani-vs-mukesh-ambani',
    'rob-walton-vs-jim-walton',
    'elon-musk-vs-mark-zuckerberg',
    'larry-page-vs-sergey-brin',
    'bernard-arnault-vs-jeff-bezos',
    'shiv-nadar-vs-gautam-adani',
    'warren-buffett-vs-bill-gates'
  ].map((pair) => ({
    loc: `https://www.billionairewatch.in/compare/${pair}`,
    lastmod: lastUpdatedDate,
    changefreq: 'daily',
    priority: '0.86'
  }));

  const insightSlugs = [
    'warren-buffett-legacy',
    'adani-vs-ambani-india-rich-list-2026',
    'ai-hardware-selloff-jensen-huang-dell-2026',
    'spacex-spcx-ipo-elon-musk-trillionaire-math',
    'walton-heirs-buffett-beat-big-tech-2026',
    'private-vs-public-billionaires-bytedance-redbull-2026',
    'billionaire-investment-strategy-2026',
    'california-wealth-tax-explained',
    'first-trillionaire-race',
    'billionaire-wealth-strategies',
    'billionaire-philanthropy-2026',
    'mukesh-ambani-family-office'
  ].map((slug) => ({
    loc: `https://www.billionairewatch.in/insights/${slug}`,
    lastmod: lastUpdatedDate,
    changefreq: 'weekly',
    priority: slug === 'warren-buffett-legacy' ? '0.92' : '0.85'
  }));

  const allUrls = [...coreUrls, ...profileUrls, ...insightSlugs, ...comparePairs];
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls.map((u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`).join('\n')}
</urlset>
`;
  fs.writeFileSync(path.join(SITE_ROOT, 'sitemap.xml'), sitemapXml, 'utf8');

  const robotsTxt = `User-agent: *
Allow: /
Disallow: /scripts/
Disallow: /netlify/

Sitemap: https://www.billionairewatch.in/sitemap.xml
`;
  fs.writeFileSync(path.join(SITE_ROOT, 'robots.txt'), robotsTxt, 'utf8');

  // 4. Pre-render static SEO HTML files for all compare matchups (/compare/<pair>.html)
  const compareDir = path.join(SITE_ROOT, 'compare');
  if (!fs.existsSync(compareDir)) fs.mkdirSync(compareDir, { recursive: true });
  const mergedMap = new Map(mergedList.map((b) => [b.id, b]));
  const baseCompareHtml = fs.existsSync(indexPath) ? fs.readFileSync(indexPath, 'utf8') : '';
  const compareSlugs = COMPARE_PAIR_SLUGS;

  if (baseCompareHtml) {
    for (const pair of compareSlugs) {
      const m = pair.match(/^([a-z0-9-]+)-vs-([a-z0-9-]+)$/);
      if (!m) continue;
      const a = mergedMap.get(m[1]);
      const b = mergedMap.get(m[2]);
      const nameA = getCleanShortName(a?.name, m[1]);
      const nameB = getCleanShortName(b?.name, m[2]);
      const worthA = a ? `$${Number(a.netWorthUsd).toFixed(1)}B` : '$0.0B';
      const worthB = b ? `$${Number(b.netWorthUsd).toFixed(1)}B` : '$0.0B';
      const gap = a && b ? `$${Math.abs(Number(a.netWorthUsd) - Number(b.netWorthUsd)).toFixed(1)}B` : '$0.0B';
      const leader = (a && b && Number(a.netWorthUsd) >= Number(b.netWorthUsd)) ? a : (b || a);
      const trailer = leader === a ? b : a;
      const leaderName = leader === a ? nameA : nameB;
      const trailerName = trailer === a ? nameA : nameB;

      const pageTitle = `${nameA} vs ${nameB} Net Worth (${worthA} vs ${worthB}) Live`;
      const pageDesc = a && b
        ? `Compare ${nameA} (${worthA}) vs ${nameB} (${worthB}) live net worth from SEC & BSE/NSE filings. See the ${gap} gap, INR values & per-second earnings.`
        : `Compare ${nameA} vs ${nameB} live net worth, SEC & BSE/NSE stock disclosures, INR conversion and real-time per-second earnings on BillionaireWatch.`;
      const canonicalUrl = `https://www.billionairewatch.in/compare/${pair}`;
      const ogImageUrl = leader
        ? `https://www.billionairewatch.in/images/og-billionaires/${leader.id}.jpg`
        : 'https://www.billionairewatch.in/images/og-image.jpg';

      const perSecA = a?.isLegacyEstate ? 0 : Math.max(10, Number(a?.perSecondUSD ?? a?.perSecondUsd ?? Math.round((a?.netWorthUsd || 1) * 10.35)));
      const perSecB = b?.isLegacyEstate ? 0 : Math.max(10, Number(b?.perSecondUSD ?? b?.perSecondUsd ?? Math.round((b?.netWorthUsd || 1) * 10.35)));
      const compareFaqSchema = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: `What is ${nameA} vs ${nameB}'s net worth today?`,
            acceptedAnswer: {
              '@type': 'Answer',
              text: `${leaderName} leads ${trailerName} by ${gap} USD as of ${lastUpdatedHuman}: ${nameA} is worth ${worthA} (${a ? formatInrLakhCr(a.netWorthInrCrore) : 'N/A'}) and ${nameB} is worth ${worthB} (${b ? formatInrLakhCr(b.netWorthInrCrore) : 'N/A'}).`
            }
          },
          {
            '@type': 'Question',
            name: `How much money do ${nameA} and ${nameB} make per second?`,
            acceptedAnswer: {
              '@type': 'Answer',
              text: `${nameA} makes ${a?.isLegacyEstate ? '$0/sec (Settled Charitable Trust)' : `+$${perSecA.toLocaleString('en-US')}/sec`}, while ${nameB} makes ${b?.isLegacyEstate ? '$0/sec (Settled Charitable Trust)' : `+$${perSecB.toLocaleString('en-US')}/sec`} in annualized paper-wealth velocity.`
            }
          },
          {
            '@type': 'Question',
            name: `Which companies and stocks make up ${nameA} and ${nameB}'s wealth?`,
            acceptedAnswer: {
              '@type': 'Answer',
              text: `${nameA}'s wealth is anchored in ${a ? summarizeStocks(a) : 'tracked holdings'}, while ${nameB}'s wealth comes from ${b ? summarizeStocks(b) : 'tracked holdings'}, verified from SEC EDGAR and BSE/NSE filings.`
            }
          }
        ]
      };

      const pairSchema = `<script type="application/ld+json">${JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.billionairewatch.in/' },
          { '@type': 'ListItem', position: 2, name: 'Compare', item: 'https://www.billionairewatch.in/#compare' },
          { '@type': 'ListItem', position: 3, name: `${nameA} vs ${nameB}`, item: canonicalUrl }
        ]
      })}</script>\n  <script type="application/ld+json">${JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: pageTitle,
        description: pageDesc,
        url: canonicalUrl,
        dateModified: lastUpdatedIso
      })}</script>\n  <script type="application/ld+json">${JSON.stringify(compareFaqSchema)}</script>`;

      const renderSsrCompareCard = (p, shortN, perSecVal) => {
        if (!p) return '';
        const pubUsd = Number(p.publicStakeUSD_Billions ?? p.publicEquityUsd ?? 0);
        const privUsd = Number(p.privateAssetsBillions ?? p.privateAssetsUsd ?? 0);
        const pubPct = Math.round((pubUsd / Math.max(0.1, Number(p.netWorthUsd || 1))) * 100);
        return `<div class="rounded-xl border border-hairline bg-canvas p-4 space-y-2.5">
          <div class="flex items-baseline justify-between gap-2">
            <a href="/billionaire/${escapeHtml(p.id)}" class="font-display text-base font-bold text-ink hover:text-gold">${escapeHtml(shortN)}</a>
            <span class="font-mono text-xs text-mutedInk">${p.isLegacyEstate ? 'Legacy Estate' : `#${p.globalRank}`} · ${escapeHtml(p.countryName || p.country)}</span>
          </div>
          <div class="flex items-baseline justify-between gap-2">
            <div class="font-mono text-xl font-bold text-gold tabular-nums">$${Number(p.netWorthUsd).toFixed(1)}B</div>
            <span class="font-mono text-xs font-semibold text-gainGreen tabular-nums">${formatInrLakhCr(p.netWorthInrCrore)}</span>
          </div>
          <div class="grid grid-cols-2 gap-2 pt-1 text-[11px] font-mono tabular-nums text-mutedInk border-t border-hairline/60">
            <div>Stocks: <span class="text-ink">${pubPct}% ($${pubUsd.toFixed(1)}B)</span></div>
            <div class="text-right">Pace: <span class="text-gainGreen font-bold">${p.isLegacyEstate ? '$0/s (Estate)' : `+$${perSecVal.toLocaleString('en-US')}/s`}</span></div>
          </div>
          <div class="truncate text-[11px] text-mutedInk">${escapeHtml(p.source)} (${escapeHtml(p.primaryTicker || 'Private')}) · Private: $${privUsd.toFixed(1)}B</div>
        </div>`;
      };

      const cmpSsrHeadline = `<!-- HERO_HEADLINE_START -->
          <h1 class="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-5xl leading-[1.08]" style="text-wrap: balance;">
            ${escapeHtml(nameA)} vs ${escapeHtml(nameB)} Net Worth (${worthA} vs ${worthB})
          </h1>
          <p class="max-w-2xl text-sm leading-relaxed text-mutedInk sm:text-base">
            Live wealth comparison (${escapeHtml(gap)} spread) backed by <strong class="text-ink">SEC EDGAR &amp; BSE/NSE filings</strong>, public vs. private stock breakdowns, INR Crores conversion, and real-time per-second earnings.
          </p>
          <!-- HERO_HEADLINE_END -->`;

      let cmpHtml = baseCompareHtml
        .replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${escapeHtml(pageTitle)}</title>`)
        .replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i, () => `<meta name="description" content="${escapeHtml(pageDesc)}" />`)
        .replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i, () => `<link rel="canonical" href="${canonicalUrl}" />`)
        .replace(/<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i, () => `<meta property="og:url" content="${canonicalUrl}" />`)
        .replace(/<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i, () => `<meta property="og:title" content="${escapeHtml(pageTitle)}" />`)
        .replace(/<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i, () => `<meta property="og:description" content="${escapeHtml(pageDesc)}" />`)
        .replace(/<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i, () => `<meta property="og:image" content="${ogImageUrl}" />`)
        .replace(/<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i, () => `<meta name="twitter:title" content="${escapeHtml(pageTitle)}" />`)
        .replace(/<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i, () => `<meta name="twitter:description" content="${escapeHtml(pageDesc)}" />`)
        .replace(/<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i, () => `<meta name="twitter:image" content="${ogImageUrl}" />`)
        .replace(/<!-- SEO_SCHEMA_START -->[\s\S]*?<!-- SEO_SCHEMA_END -->/, () => `<!-- SEO_SCHEMA_START -->\n  ${pairSchema}\n  <!-- SEO_SCHEMA_END -->`)
        .replace(/<!-- HERO_HEADLINE_START -->[\s\S]*?<!-- HERO_HEADLINE_END -->/, () => cmpSsrHeadline)
        .replace(/<!-- CMP_RESULT_START -->[\s\S]*?<!-- CMP_RESULT_END -->/, () => `<!-- CMP_RESULT_START -->${renderSsrCompareCard(a, nameA, perSecA)}${renderSsrCompareCard(b, nameB, perSecB)}<!-- CMP_RESULT_END -->`);

      fs.writeFileSync(path.join(compareDir, `${pair}.html`), cmpHtml, 'utf8');
    }
  }

  // 5. Sync crawlable <noscript> directory in profiles.html
  const profilesHtmlPath = path.join(SITE_ROOT, 'profiles.html');
  if (fs.existsSync(profilesHtmlPath)) {
    let profilesHtml = fs.readFileSync(profilesHtmlPath, 'utf8');
    const profilesNoscript = `<!-- PROFILES_NOSCRIPT_START -->
  <noscript><section style="max-width:1280px;margin:24px auto;padding:16px;"><h2>All 65 Billionaire Dossiers (${escapeHtml(lastUpdatedHuman)})</h2><ul>${mergedList.map((b) => `<li><a href="/billionaire/${escapeHtml(b.id)}">${b.isLegacyEstate ? `Legacy Estate #${b.globalRank}` : `#${b.globalRank}`} ${escapeHtml(b.name)} ($${Number(b.netWorthUsd).toFixed(1)}B)</a></li>`).join('')}</ul><h3>Popular Wealth Matchups</h3><ul>${compareSlugs.map((pair) => `<li><a href="/compare/${pair}">${pair.replace(/-/g, ' ')}</a></li>`).join('')}</ul></section></noscript>
  <!-- PROFILES_NOSCRIPT_END -->`;
    const pMarker = /<!-- PROFILES_NOSCRIPT_START -->[\s\S]*?<!-- PROFILES_NOSCRIPT_END -->/;
    if (pMarker.test(profilesHtml)) {
      profilesHtml = profilesHtml.replace(pMarker, () => profilesNoscript);
      fs.writeFileSync(profilesHtmlPath, profilesHtml, 'utf8');
    }
  }

  console.log(`[Site Generator] Generated ${mergedList.length} profiles, ${compareSlugs.length} compare pages, synced index.html, and wrote ${allUrls.length} URLs to sitemap.xml.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  generateSite();
}
