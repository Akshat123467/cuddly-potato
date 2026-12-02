import React, { useState } from 'react';
import { ShieldAlert, Check, Copy, AlertTriangle, FileCode, Search, Terminal, Sparkles, ExternalLink } from 'lucide-react';
import { CODE_AUDIT_FILES, SITE_METRICS } from '../data/siteAuditData';

export const CodeAuditSection: React.FC = () => {
  const [filter, setFilter] = useState<'all' | 'profile' | 'insight' | 'root'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activeFixTab, setActiveFixTab] = useState<'canonical' | 'schema' | 'ads' | 'sitemap' | 'cleanup'>('canonical');

  const filteredFiles = CODE_AUDIT_FILES.filter((file) => {
    const matchesFilter = filter === 'all' || file.category === filter;
    const matchesSearch = file.file.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          file.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const canonicalSnippets = `<!-- PASTE INSIDE <head> OF EACH PROFILE PAGE: -->
<!-- 1. For profiles/elon-musk.html -->
<link rel="canonical" href="https://billionairewatch.in/profiles/elon-musk.html" />

<!-- 2. For profiles/mukesh-ambani.html -->
<link rel="canonical" href="https://billionairewatch.in/profiles/mukesh-ambani.html" />

<!-- 3. For profiles/gautam-adani.html -->
<link rel="canonical" href="https://billionairewatch.in/profiles/gautam-adani.html" />

<!-- 4. For profiles/jeff-bezos.html -->
<link rel="canonical" href="https://billionairewatch.in/profiles/jeff-bezos.html" />

<!-- 5. For profiles/warren-buffett.html -->
<link rel="canonical" href="https://billionairewatch.in/profiles/warren-buffett.html" />

<!-- Repeat with exact URL for all 15 profile files to eliminate duplicate content penalties -->`;

  const personSchemaSnippet = `<!-- ENHANCED SCHEMA.ORG PERSON FOR PROFILES (e.g., profiles/elon-musk.html) -->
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
    "https://www.wikidata.org/wiki/Q317521",
    "https://twitter.com/elonmusk"
  ],
  "mainEntityOfPage": {
    "@type": "WebPage",
    "@id": "https://billionairewatch.in/profiles/elon-musk.html"
  },
  "publisher": {
    "@type": "Organization",
    "name": "Billionaire Watch",
    "url": "https://billionairewatch.in"
  }
}
</script>`;

  const adSenseSnippet = `<!-- HIGH-CTR IN-ARTICLE RESPONSIVE ADSENSE UNIT (Add after Paragraph 2 of each profile) -->
<div style="margin: 28px 0; text-align: center; clear: both;">
  <span style="font-size: 10px; color: #64748b; letter-spacing: 0.05em; text-transform: uppercase; display: block; margin-bottom: 6px;">Sponsored Advertisement</span>
  <ins class="adsbygoogle"
       style="display:block; text-align:center;"
       data-ad-layout="in-article"
       data-ad-format="fluid"
       data-ad-client="ca-pub-2776727085751679"
       data-ad-slot="YOUR_AD_SLOT_ID"></ins>
  <script>
       (adsbygoogle = window.adsbygoogle || []).push({});
  </script>
</div>

<!-- AUTO-ADS ENABLER (Ensure in <head> of all 24 pages): -->
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2776727085751679" crossorigin="anonymous"></script>`;

  const sitemapSnippet = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <!-- Cleaned Sitemap with Exact Canonical URLs & Priority Optimization -->
  <url>
    <loc>https://billionairewatch.in/</loc>
    <lastmod>2026-03-25</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://billionairewatch.in/profiles/elon-musk.html</loc>
    <lastmod>2026-03-25</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>https://billionairewatch.in/profiles/mukesh-ambani.html</loc>
    <lastmod>2026-03-25</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>https://billionairewatch.in/profiles/gautam-adani.html</loc>
    <lastmod>2026-03-25</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>https://billionairewatch.in/insights/first-trillionaire-race.html</loc>
    <lastmod>2026-03-25</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
</urlset>`;

  const cleanupCommands = `# 1. Remove the accidental 2-byte typo file from root
rm indrex.html

# 2. Extract the 32KB duplicated inline CSS into a cached stylesheet
# Save root variables, resets, and typography to style.css and link:
# <link rel="stylesheet" href="/style.css"> in all HTML headers
# This cuts page transfer size from 180KB down to ~45KB, doubling Google PageSpeed score!`;

  return (
    <div className="space-y-8">
      {/* Overview Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-amber-400" />
              Comprehensive Technical & SEO Audit: <span className="text-amber-400 font-mono">billionairewatch.in</span>
            </h2>
            <p className="text-xs text-slate-400">
              Direct audit of your uploaded repository containing 24 HTML files and 52,400 words of content.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs px-2.5 py-1 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-300 font-semibold flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" /> 5 Urgent Issues Found
            </span>
            <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-semibold">
              AdSense Approved
            </span>
          </div>
        </div>

        {/* 5 Big Findings Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3 pt-2">
          <div className="p-3.5 rounded-xl bg-slate-950 border border-rose-500/30 space-y-1">
            <div className="text-[11px] font-bold text-rose-400 uppercase tracking-wider">Flaw #1: 0 Canonicals</div>
            <div className="text-xs font-semibold text-slate-200">15/15 Profiles</div>
            <p className="text-[11px] text-slate-400 leading-normal">
              Not a single billionaire profile has a canonical tag, confusing Google crawler on primary URL.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950 border border-rose-500/30 space-y-1">
            <div className="text-[11px] font-bold text-rose-400 uppercase tracking-wider">Flaw #2: Zero Ads on Subpages</div>
            <div className="text-xs font-semibold text-slate-200">21 of 24 Pages</div>
            <p className="text-[11px] text-slate-400 leading-normal">
              Only index.html has 1 ad unit! All 15 profiles and 6 insights have 0 ads. That&apos;s why revenue is $0.50!
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950 border border-amber-500/30 space-y-1">
            <div className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">Flaw #3: Truncated Meta</div>
            <div className="text-xs font-semibold text-slate-200">Insights 10–22 Chars</div>
            <p className="text-[11px] text-slate-400 leading-normal">
              California Wealth Tax meta desc is only 10 chars. Google drops snippet or displays random garbage.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950 border border-amber-500/30 space-y-1">
            <div className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">Flaw #4: 32KB Duplicate CSS</div>
            <div className="text-xs font-semibold text-slate-200">Repeated in 24 files</div>
            <p className="text-[11px] text-slate-400 leading-normal">
              Every page duplicates 32,000 characters of inline CSS without browser caching, bloating load time.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-700 space-y-1">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Flaw #5: Typo Duplicate</div>
            <div className="text-xs font-semibold text-slate-200">indrex.html</div>
            <p className="text-[11px] text-slate-400 leading-normal">
              Accidental 2-byte file in root folder should be deleted to prevent search engine indexing traps.
            </p>
          </div>
        </div>
      </div>

      {/* Code Fixes Generator (One-Click Copy) */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" />
              One-Click Code Fixes for billionairewatch.in
            </h2>
            <p className="text-xs text-slate-400">
              Copy and paste these exact code snippets directly into your site files.
            </p>
          </div>

          {/* Fix Tabs */}
          <div className="flex flex-wrap gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveFixTab('canonical')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeFixTab === 'canonical' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              1. Canonical Tags
            </button>
            <button
              onClick={() => setActiveFixTab('schema')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeFixTab === 'schema' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              2. Person Schema
            </button>
            <button
              onClick={() => setActiveFixTab('ads')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeFixTab === 'ads' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              3. AdSense In-Article
            </button>
            <button
              onClick={() => setActiveFixTab('sitemap')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeFixTab === 'sitemap' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              4. Sitemap.xml
            </button>
            <button
              onClick={() => setActiveFixTab('cleanup')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeFixTab === 'cleanup' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              5. Clean indrex.html
            </button>
          </div>
        </div>

        {/* Fix Content Box */}
        <div className="relative">
          <div className="absolute top-3 right-3 z-10">
            <button
              onClick={() => {
                const map: Record<string, string> = {
                  canonical: canonicalSnippets,
                  schema: personSchemaSnippet,
                  ads: adSenseSnippet,
                  sitemap: sitemapSnippet,
                  cleanup: cleanupCommands
                };
                handleCopy(map[activeFixTab], activeFixTab);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow-lg transition-all"
            >
              {copiedKey === activeFixTab ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedKey === activeFixTab ? 'Copied to Clipboard!' : 'Copy Snippet'}
            </button>
          </div>

          <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 font-mono text-xs overflow-x-auto max-h-[300px] leading-relaxed">
            {activeFixTab === 'canonical' && canonicalSnippets}
            {activeFixTab === 'schema' && personSchemaSnippet}
            {activeFixTab === 'ads' && adSenseSnippet}
            {activeFixTab === 'sitemap' && sitemapSnippet}
            {activeFixTab === 'cleanup' && cleanupCommands}
          </pre>
        </div>
      </div>

      {/* Deep File Inspection Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-white text-sm">Site Code Inventory & Diagnosis</h3>
            <p className="text-xs text-slate-400">Review status for individual pages in your uploaded zip archive.</p>
          </div>

          <div className="flex items-center gap-3">
            {/* Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search file or billionaire..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            {/* Filter buttons */}
            <div className="flex gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
              {(['all', 'profile', 'insight', 'root'] as const).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setFilter(cat)}
                  className={`px-2.5 py-1 rounded text-xs capitalize ${
                    filter === cat ? 'bg-slate-800 text-white font-medium' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">File Name</th>
                <th className="py-3 px-3">Word Count</th>
                <th className="py-3 px-3">Canonical Tag</th>
                <th className="py-3 px-3">AdSense Slots</th>
                <th className="py-3 px-3">Schema.org</th>
                <th className="py-3 px-4">Diagnosis & Fix</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 bg-slate-900/60 font-sans">
              {filteredFiles.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4 font-mono font-medium text-slate-200">
                    <span className="text-amber-400/80 mr-1.5">/</span>{item.file}
                  </td>
                  <td className="py-3 px-3 text-slate-300 font-mono">
                    {item.wordCount.toLocaleString()}
                  </td>
                  <td className="py-3 px-3">
                    {item.hasCanonical ? (
                      <span className="inline-flex items-center gap-1 text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded text-[11px]">
                        <Check className="w-3 h-3" /> Valid
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded text-[11px] font-semibold">
                        <AlertTriangle className="w-3 h-3" /> Missing!
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-3">
                    {item.adUnits > 0 ? (
                      <span className="text-emerald-400 font-mono font-semibold">{item.adUnits} Unit</span>
                    ) : (
                      <span className="text-rose-400 font-mono font-bold bg-rose-500/10 px-2 py-0.5 rounded">0 Units</span>
                    )}
                  </td>
                  <td className="py-3 px-3">
                    {item.hasJsonLd ? (
                      <span className="text-slate-300">Basic JSON-LD</span>
                    ) : (
                      <span className="text-slate-500">None</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-slate-300 max-w-xs">
                    <div className="text-[11px] leading-tight space-y-1">
                      <div className="text-amber-300/90 font-medium">{item.criticalIssues[0] || 'Clean'}</div>
                      <div className="text-slate-400 text-[10px]">{item.recommendedFix}</div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
