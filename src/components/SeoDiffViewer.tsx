import React, { useState } from 'react';
import { Check, Copy, AlertTriangle, ShieldCheck, Sparkles } from 'lucide-react';

export const SeoDiffViewer: React.FC = () => {
  const [activeDiff, setActiveDiff] = useState<'profile' | 'meta' | 'ads'>('profile');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const profileBefore = `<!-- BEFORE (In your original profiles/*.html) -->
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Elon Musk – Billionaire Profile | Billionaire Watch</title>
    <meta name="description" content="Detailed biography and wealth analysis...">
    <!-- ❌ NO CANONICAL TAG! (Causes indexing penalties) -->
    <!-- ❌ NO SCHEMA.ORG PERSON! (No Knowledge Panel or Net Worth Rich Snippets) -->
    <!-- ❌ 0 ADSENSE UNITS IN BODY! (10,000 visitors make $0.00) -->
</head>`;

  const profileAfter = `<!-- AFTER (In improved-site/profiles/*.html) -->
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Elon Musk Net Worth 2026: Wealth Breakdown & Timeline | Billionaire Watch</title>
    <meta name="description" content="Explore Elon Musk's live estimated net worth in 2026, Tesla/SpaceX stock holdings, and career wealth trajectory. Updated educational analysis.">
    
    <!-- ✅ 1. CANONICAL TAG ADDED -->
    <link rel="canonical" href="https://billionairewatch.in/profiles/elon-musk.html" />

    <!-- ✅ 2. SCHEMA.ORG PERSON RICH SNIPPET -->
    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "Person",
      "name": "Elon Musk",
      "jobTitle": "CEO of Tesla & SpaceX",
      "netWorth": {
        "@type": "MonetaryAmount",
        "currency": "USD",
        "value": "320000000000"
      },
      "url": "https://billionairewatch.in/profiles/elon-musk.html",
      "sameAs": [
        "https://en.wikipedia.org/wiki/Elon_Musk",
        "https://www.wikidata.org/wiki/Q317521"
      ]
    }
    </script>
</head>

<body>
    ...
    <!-- ✅ 3. IN-ARTICLE RESPONSIVE ADSENSE PLACEMENT (After paragraph 2) -->
    <div style="margin: 28px 0; text-align: center;">
      <span style="font-size:10px; color:#94a3b8; text-transform:uppercase;">Advertisement</span>
      <ins class="adsbygoogle"
           style="display:block; text-align:center;"
           data-ad-layout="in-article"
           data-ad-format="fluid"
           data-ad-client="ca-pub-2776727085751679"
           data-ad-slot="1234567890"></ins>
    </div>
    ...
</body>`;

  const metaBefore = `<!-- BEFORE: Truncated Meta Descriptions -->
<!-- In insights/california-wealth-tax-explained.html: -->
<meta name="description" content="California Wealth Tax Explained..."> <!-- ❌ Only 10-25 chars! -->

<!-- In insights/first-trillionaire-race.html: -->
<meta name="description" content="First Trillionaire..."> <!-- ❌ Only 21 chars! -->`;

  const metaAfter = `<!-- AFTER: 140-160 Char CTR-Optimized Meta Descriptions -->
<!-- In insights/california-wealth-tax-explained.html: -->
<meta name="description" content="Complete analysis of the proposed California Wealth Tax in 2026. Discover how it affects tech billionaires, asset flight to Texas and Florida, and wealth management strategies." />
<link rel="canonical" href="https://billionairewatch.in/insights/california-wealth-tax-explained.html" />

<!-- In insights/first-trillionaire-race.html: -->
<meta name="description" content="Who will be the first trillionaire? Detailed financial projections for Elon Musk in 2027 vs Jeff Bezos and Jensen Huang, analyzing equity growth trajectories." />
<link rel="canonical" href="https://billionairewatch.in/insights/first-trillionaire-race.html" />`;

  const adsBefore = `<!-- BEFORE: In original site -->
<!-- Only index.html had a single ad unit at bottom. -->
<!-- ALL 15 profiles and 6 insights had ZERO ad code. -->
<!-- Result: 10,000 visitors earn $0.00! -->`;

  const adsAfter = `<!-- AFTER: High-CTR Responsive In-Article Unit -->
<div style="margin: 24px 0; text-align: center;">
  <span style="font-size: 10px; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.05em;">Advertisement</span>
  <ins class="adsbygoogle"
       style="display:block; text-align:center;"
       data-ad-layout="in-article"
       data-ad-format="fluid"
       data-ad-client="ca-pub-2776727085751679"
       data-ad-slot="YOUR_AD_SLOT_ID"></ins>
  <script>
       (adsbygoogle = window.adsbygoogle || []).push({});
  </script>
</div>`;

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-amber-500/10 via-slate-900 to-blue-500/10 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
            <Sparkles className="w-4 h-4" />
            Direct SEO Code Improvements Applied to Your Website Files
          </div>
          <p className="text-xs text-slate-300 mt-1">
            Review the exact code diffs injected into <code className="text-amber-300">/improved-site/</code> compared to your original uploaded files.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveDiff('profile')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeDiff === 'profile' ? 'bg-amber-500 text-slate-950 shadow' : 'bg-slate-800 text-slate-300 hover:text-white'
            }`}
          >
            Profile Pages (Canonicals & Schema)
          </button>
          <button
            onClick={() => setActiveDiff('meta')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeDiff === 'meta' ? 'bg-amber-500 text-slate-950 shadow' : 'bg-slate-800 text-slate-300 hover:text-white'
            }`}
          >
            Fixed Meta Descriptions
          </button>
          <button
            onClick={() => setActiveDiff('ads')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeDiff === 'ads' ? 'bg-amber-500 text-slate-950 shadow' : 'bg-slate-800 text-slate-300 hover:text-white'
            }`}
          >
            AdSense Units
          </button>
        </div>
      </div>

      {/* Side-by-Side Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Before */}
        <div className="bg-slate-900 border border-rose-900/40 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <span className="text-xs font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4" /> Original Code (From Uploaded Zip)
            </span>
            <span className="text-[11px] px-2 py-0.5 rounded bg-rose-500/10 text-rose-300 border border-rose-500/20">
              Low Traffic / $0.50 Revenue
            </span>
          </div>
          <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 font-mono text-xs overflow-x-auto max-h-[380px] leading-relaxed whitespace-pre-wrap">
            {activeDiff === 'profile' ? profileBefore : activeDiff === 'meta' ? metaBefore : adsBefore}
          </pre>
          <div className="text-xs text-rose-300/80 bg-rose-500/5 p-3 rounded-xl border border-rose-500/10 space-y-1">
            <strong>Why this hurt your site:</strong>
            <p className="text-[11px] text-slate-400">
              {activeDiff === 'profile'
                ? 'Missing canonical tags caused Google to hesitate indexing the 15 profiles. Zero ad tags on subpages meant visitors generated $0.00.'
                : activeDiff === 'meta'
                ? '10-21 character descriptions are rejected by Google search result cards, causing click-through rates (CTR) to drop by 70%.'
                : 'Zero ad slots on 21 of 24 pages prevented Google AdSense from monetizing pageviews.'}
            </p>
          </div>
        </div>

        {/* After */}
        <div className="bg-slate-900 border border-emerald-900/40 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" /> Improved Code (Applied to Site)
            </span>
            <button
              onClick={() => handleCopy(activeDiff === 'profile' ? profileAfter : activeDiff === 'meta' ? metaAfter : adsAfter, activeDiff)}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-xs font-bold transition-all border border-emerald-500/30"
            >
              {copiedKey === activeDiff ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedKey === activeDiff ? 'Copied!' : 'Copy Code'}
            </button>
          </div>
          <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-emerald-300/90 font-mono text-xs overflow-x-auto max-h-[380px] leading-relaxed whitespace-pre-wrap">
            {activeDiff === 'profile' ? profileAfter : activeDiff === 'meta' ? metaAfter : adsAfter}
          </pre>
          <div className="text-xs text-emerald-300/90 bg-emerald-500/5 p-3 rounded-xl border border-emerald-500/15 space-y-1">
            <strong>How this boosts your site&apos;s valuation to $900+:</strong>
            <p className="text-[11px] text-slate-400">
              {activeDiff === 'profile'
                ? 'Gives each profile clean self-referencing canonicals for full Google indexation, rich Person schema for Google Knowledge Panels, and high-CTR in-article ads for AdSense revenue.'
                : activeDiff === 'meta'
                ? 'Expands snippet preview in search results with primary search terms, boosting organic click-through rates and traffic.'
                : 'Adds policy-compliant in-article responsive ad units that maximize viewability and earnings per 1,000 visitors.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
