import React, { useState } from 'react';
import { TrendingUp, Search, Compass, Globe, Sparkles, Filter, ChevronRight, Zap, ArrowUpRight, Share2, BookOpen } from 'lucide-react';
import { KEYWORD_ROADMAP, KeywordOpportunity } from '../data/siteAuditData';

export const TrafficStrategy: React.FC = () => {
  const [selectedRegion, setSelectedRegion] = useState<'All' | 'India' | 'Global / US'>('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredKeywords = KEYWORD_ROADMAP.filter((kw) => {
    const matchesRegion = selectedRegion === 'All' || kw.focusRegion === selectedRegion;
    const matchesDiff = selectedDifficulty === 'All' || kw.difficulty === selectedDifficulty;
    const matchesSearch = kw.keyword.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          kw.growthTactic.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesRegion && matchesDiff && matchesSearch;
  });

  const totalTargetSearches = filteredKeywords.reduce((acc, curr) => acc + curr.monthlySearches, 0);

  return (
    <div className="space-y-8">
      {/* Hero Banner: Why Current Traffic is Low & The Secret Superpower */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/30 border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold">
            <Zap className="w-3.5 h-3.5" />
            Organic Traffic Blueprint: 0 to 30,000 Monthly Pageviews
          </div>
          <h2 className="text-xl md:text-2xl font-black text-white tracking-tight">
            Why Forbes Beats You On Generic Terms — And How <span className="text-amber-400">billionairewatch.in</span> Wins
          </h2>
          <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
            Targeting generic keywords like <code className="text-rose-300 font-mono bg-rose-950/40 px-1 py-0.5 rounded">&ldquo;Elon Musk net worth&rdquo;</code> head-to-head is why your traffic is near zero. Forbes ($50M domain authority) and Wikipedia have 15 years of backlinks.
            <br className="hidden md:block" />
            <strong className="text-emerald-400"> Your Unfair Advantage:</strong> You own a <strong>.in</strong> domain! Google’s geographic search algorithm automatically awards prime local ranking to .in websites for Indian wealth searches, currency conversions in <span className="text-amber-300">₹ Crores</span>, and Indian business magnates that US sites completely ignore.
          </p>
        </div>

        {/* 4 Pillars Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1.5">
            <div className="text-amber-400 font-mono font-bold text-xs uppercase tracking-wider">Pillar 1: Rupee Localization</div>
            <h3 className="text-white font-semibold text-xs">&ldquo;₹ Crores&rdquo; Net Worth Hubs</h3>
            <p className="text-[11px] text-slate-400">
              Indians don&apos;t think in USD. Convert Ambani, Adani, Musk to ₹ Crores. Fast rankability in 14-21 days.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1.5">
            <div className="text-blue-400 font-mono font-bold text-xs uppercase tracking-wider">Pillar 2: Viral Micro-Velocity</div>
            <h3 className="text-white font-semibold text-xs">Earnings Per Second</h3>
            <p className="text-[11px] text-slate-400">
              &ldquo;How much does Elon Musk make per second&rdquo; (33k searches). Users stay 3+ minutes, multiplying AdSense RPM.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1.5">
            <div className="text-emerald-400 font-mono font-bold text-xs uppercase tracking-wider">Pillar 3: High-CPC Global Gold</div>
            <h3 className="text-white font-semibold text-xs">Family Office & Wealth Tax</h3>
            <p className="text-[11px] text-slate-400">
              Low search volume, but $14.50 CPC. A single US visitor clicking a private banking ad can make $3–$8 in one click.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1.5">
            <div className="text-purple-400 font-mono font-bold text-xs uppercase tracking-wider">Pillar 4: Pop-Culture Wealth</div>
            <h3 className="text-white font-semibold text-xs">Shark Tank India Judges</h3>
            <p className="text-[11px] text-slate-400">
              135,000 monthly searches for Shark Tank India judges (Peyush Bansal, Aman Gupta, Namita Thapar net worth).
            </p>
          </div>
        </div>
      </div>

      {/* Filterable High-ROI Keyword Matrix */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Compass className="w-5 h-5 text-amber-400" />
              Target Keyword Masterlist (Low Competition, High Volume)
            </h3>
            <p className="text-xs text-slate-400">
              Showing {filteredKeywords.length} vetted target keywords representing{' '}
              <span className="text-amber-400 font-mono font-bold">{totalTargetSearches.toLocaleString()} monthly searches</span>.
            </p>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Filter keywords..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            {/* Region Filter */}
            <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
              {(['All', 'India', 'Global / US'] as const).map((reg) => (
                <button
                  key={reg}
                  onClick={() => setSelectedRegion(reg)}
                  className={`px-2.5 py-1 rounded text-xs transition-all ${
                    selectedRegion === reg ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {reg}
                </button>
              ))}
            </div>

            {/* Difficulty Filter */}
            <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
              {['All', 'Very Low', 'Low', 'Medium'].map((diff) => (
                <button
                  key={diff}
                  onClick={() => setSelectedDifficulty(diff)}
                  className={`px-2 py-1 rounded text-xs transition-all ${
                    selectedDifficulty === diff ? 'bg-slate-800 text-white font-medium' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Target Keyword</th>
                <th className="py-3 px-3">Monthly Vol</th>
                <th className="py-3 px-3">KD Score</th>
                <th className="py-3 px-3">Est. Ad CPC</th>
                <th className="py-3 px-3">Focus Geo</th>
                <th className="py-3 px-3">Target URL</th>
                <th className="py-3 px-4">Actionable Growth Tactic</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 bg-slate-900/40">
              {filteredKeywords.map((kw, idx) => (
                <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4 font-medium text-white">
                    {kw.keyword}
                  </td>
                  <td className="py-3 px-3 font-mono font-bold text-amber-300">
                    {kw.monthlySearches.toLocaleString()}
                  </td>
                  <td className="py-3 px-3">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold ${
                        kw.difficulty === 'Very Low'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : kw.difficulty === 'Low'
                          ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                          : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      }`}
                    >
                      KD {kw.kdScore} ({kw.difficulty})
                    </span>
                  </td>
                  <td className="py-3 px-3 font-mono text-emerald-400 font-semibold">
                    {kw.cpc}
                  </td>
                  <td className="py-3 px-3">
                    <span className="text-slate-300 font-medium">{kw.focusRegion}</span>
                  </td>
                  <td className="py-3 px-3 font-mono text-[11px] text-amber-400/90">
                    {kw.targetUrl}
                  </td>
                  <td className="py-3 px-4 text-slate-300 text-[11px] max-w-xs leading-normal">
                    {kw.growthTactic}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* The Zero-Dollar Viral Social Traffic Blitz */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center shrink-0 text-purple-400">
            <Share2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white mb-1">
              Zero-Dollar Viral Distribution Plan (2,000–5,000 Visitors in 48 Hours)
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Google SEO takes 3 to 6 weeks to fully index and rank. In the meantime, you can jumpstart your traffic and earnings to show Flippa buyers proof of traffic right now:
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-200">
              <span>Reddit Communities</span>
              <span className="text-[10px] text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded">High Engagement</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Post your interactive widget to <strong>r/IndiaInvestments</strong> and <strong>r/IndianStreetBets</strong>:
              <br />
              <code className="text-amber-300 text-[10px] block mt-1 bg-slate-900 p-1.5 rounded">
                &ldquo;I built a free tool that calculates how many seconds it takes Ambani & Adani to earn your yearly salary in ₹ Crores. Here are the numbers...&rdquo;
              </code>
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-200">
              <span>Twitter / X Wealth Threads</span>
              <span className="text-[10px] text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded">Viral Quotes</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Tag prominent Indian startup handles with comparative infographics (e.g. &ldquo;Mukesh Ambani earns ₹3.2 Lakhs every 10 seconds. Here is the visual breakdown:&rdquo;) linking back to your profile.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-200">
              <span>LinkedIn Infographics</span>
              <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">Professional Clicks</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              LinkedIn audiences love family office and wealth preservation topics. Share excerpts from your <em>&ldquo;Mukesh Ambani Family Office&rdquo;</em> article to attract high-earning readers with $10+ AdSense CPM.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
