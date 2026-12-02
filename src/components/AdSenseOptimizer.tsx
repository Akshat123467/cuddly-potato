import React, { useState } from 'react';
import { Award, AlertCircle, TrendingUp, DollarSign, CheckCircle2, Layout, Zap, ArrowRight, ShieldCheck, Eye } from 'lucide-react';
import { SITE_METRICS } from '../data/siteAuditData';

export const AdSenseOptimizer: React.FC = () => {
  const [activeAdSlot, setActiveAdSlot] = useState<string>('in-article');

  return (
    <div className="space-y-8">
      {/* Root Cause Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center shrink-0 text-rose-400">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white mb-1">
              Why Total Money Is Just $0.50 — The Direct Code Cause
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              When inspecting your files, we found the single biggest reason your site made only $0.50:
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-xl bg-slate-950 border border-rose-500/30 space-y-2">
            <div className="text-xs font-bold text-rose-400">1. Subpages Had ZERO Ads</div>
            <p className="text-xs text-slate-400 leading-relaxed">
              <strong>21 out of 24 pages had 0 ad units!</strong> All 15 billionaire profiles (Elon Musk, Mukesh Ambani, Warren Buffett) and all 6 insight essays had zero ad tags. Even if 5,000 people read your articles, you made $0.00!
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-amber-500/30 space-y-2">
            <div className="text-xs font-bold text-amber-400">2. Only 1 Ad on Homepage</div>
            <p className="text-xs text-slate-400 leading-relaxed">
              The homepage is over 11,800 words long, but only contains <strong>1 single ad tag</strong> at the bottom. Most visitors never scrolled far enough to trigger an ad view, giving near-zero ad impressions.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-emerald-500/30 space-y-2">
            <div className="text-xs font-bold text-emerald-400">3. The Huge Silver Lining</div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Your AdSense account <code className="text-amber-300 text-[11px]">ca-pub-2776727085751679</code> is <strong>100% active and approved</strong>! That is the hardest part. Now you just need to place the ad codes where readers actually click.
            </p>
          </div>
        </div>
      </div>

      {/* Visual Ad Placement Architecture Blueprint */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Layout className="w-5 h-5 text-amber-400" />
            The High-RPM Ad Placement Blueprint (Google Policy Compliant)
          </h3>
          <p className="text-xs text-slate-400">
            Click each ad slot below to see its CTR potential, placement rules, and code implementation.
          </p>
        </div>

        {/* Blueprint Interactive Diagram */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Mock Article Wireframe */}
          <div className="lg:col-span-7 bg-slate-950 rounded-2xl p-5 border border-slate-800 space-y-3 font-sans">
            {/* Header */}
            <div className="h-6 w-1/3 bg-slate-800 rounded"></div>
            <div className="h-8 w-3/4 bg-slate-700 rounded mt-2"></div>

            {/* Top Leaderboard Slot */}
            <div
              onClick={() => setActiveAdSlot('top-banner')}
              className={`p-3 rounded-xl border text-center cursor-pointer transition-all ${
                activeAdSlot === 'top-banner'
                  ? 'bg-amber-500/15 border-amber-400 text-amber-300 shadow-md'
                  : 'bg-slate-900/80 border-slate-700 text-slate-400 hover:border-slate-500'
              }`}
            >
              <div className="text-xs font-bold flex items-center justify-center gap-1.5">
                <Eye className="w-3.5 h-3.5" /> Slot #1: Top Responsive Banner (Under H1 Title)
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">High viewability (90%+ impressions)</div>
            </div>

            {/* Paragraph 1 */}
            <div className="space-y-1.5 py-1">
              <div className="h-3 w-full bg-slate-800/80 rounded"></div>
              <div className="h-3 w-5/6 bg-slate-800/80 rounded"></div>
              <div className="h-3 w-4/6 bg-slate-800/80 rounded"></div>
            </div>

            {/* In-Article Slot (The Money Maker) */}
            <div
              onClick={() => setActiveAdSlot('in-article')}
              className={`p-4 rounded-xl border text-center cursor-pointer transition-all ${
                activeAdSlot === 'in-article'
                  ? 'bg-emerald-500/15 border-emerald-400 text-emerald-300 shadow-lg'
                  : 'bg-slate-900/80 border-slate-700 text-slate-400 hover:border-slate-500'
              }`}
            >
              <div className="text-xs font-bold flex items-center justify-center gap-1.5">
                <DollarSign className="w-4 h-4 text-emerald-400" /> Slot #2: In-Article Fluid Unit (After Paragraph 2)
              </div>
              <div className="text-[10px] text-emerald-400/90 font-semibold mt-0.5">
                ⭐ #1 Highest CTR (Represents 65% of all AdSense earnings)
              </div>
            </div>

            {/* Paragraph 2 & Table */}
            <div className="space-y-1.5 py-1">
              <div className="h-3 w-full bg-slate-800/80 rounded"></div>
              <div className="h-3 w-3/4 bg-slate-800/80 rounded"></div>
            </div>

            {/* Mid Article Slot */}
            <div
              onClick={() => setActiveAdSlot('mid-article')}
              className={`p-3 rounded-xl border text-center cursor-pointer transition-all ${
                activeAdSlot === 'mid-article'
                  ? 'bg-blue-500/15 border-blue-400 text-blue-300 shadow-md'
                  : 'bg-slate-900/80 border-slate-700 text-slate-400 hover:border-slate-500'
              }`}
            >
              <div className="text-xs font-bold">Slot #3: Mid-Article Net Worth Breakdown Unit</div>
              <div className="text-[10px] text-slate-400">Captures reader attention between data tables</div>
            </div>

            {/* Sticky Mobile Anchor Slot */}
            <div
              onClick={() => setActiveAdSlot('anchor')}
              className={`p-2.5 rounded-lg border text-center cursor-pointer transition-all ${
                activeAdSlot === 'anchor'
                  ? 'bg-purple-500/15 border-purple-400 text-purple-300'
                  : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500'
              }`}
            >
              <div className="text-xs font-bold">Slot #4: Sticky Bottom Mobile Anchor Ad (Auto-Ads)</div>
              <div className="text-[10px] text-slate-400">Remains on screen as user scrolls (100% viewability)</div>
            </div>
          </div>

          {/* Slot Details Panel */}
          <div className="lg:col-span-5 bg-slate-950 rounded-2xl p-5 border border-slate-800 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400 font-mono">
                  Ad Slot Specification
                </span>
                <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                  Publisher: {SITE_METRICS.adSensePublisherId.substring(0, 10)}...
                </span>
              </div>

              {activeAdSlot === 'in-article' && (
                <div className="space-y-2">
                  <h4 className="text-white font-bold text-sm">Slot #2: In-Article Native Unit</h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    This unit blends into the typography of your article. Readers scrolling on mobile naturally pause here. In the finance and wealth niche, this unit regularly hits <strong>1.8% to 3.2% CTR</strong>.
                  </p>
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 space-y-1">
                    <div><strong>Format:</strong> Fluid / In-Article Native</div>
                    <div><strong>Expected RPM:</strong> $1.80 – $4.50 (India) / $8.00 – $14.00 (Tier 1)</div>
                    <div><strong>Google Policy:</strong> Must be separated by at least 150 words from other ads</div>
                  </div>
                </div>
              )}

              {activeAdSlot === 'top-banner' && (
                <div className="space-y-2">
                  <h4 className="text-white font-bold text-sm">Slot #1: Top Responsive Banner</h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Placed right below the H1 page title and above the primary introductory paragraph. Ensures immediate ad viewability for all landing page traffic.
                  </p>
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 space-y-1">
                    <div><strong>Format:</strong> Responsive Display / Leaderboard</div>
                    <div><strong>Expected Viewability:</strong> 92%</div>
                  </div>
                </div>
              )}

              {activeAdSlot === 'mid-article' && (
                <div className="space-y-2">
                  <h4 className="text-white font-bold text-sm">Slot #3: Mid-Article Net Worth Card</h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Placed just before the historical net worth chart or career timeline. Keeps high ad density while maintaining positive user experience.
                  </p>
                </div>
              )}

              {activeAdSlot === 'anchor' && (
                <div className="space-y-2">
                  <h4 className="text-white font-bold text-sm">Slot #4: Mobile Sticky Bottom Anchor Ad</h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Enabled inside your Google AdSense Dashboard under <em>Ads &gt; By site &gt; Auto ads &gt; Overlay formats &gt; Anchor ads</em>. Sticks to the bottom of mobile screens and provides steady viewability revenue.
                  </p>
                </div>
              )}
            </div>

            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300/90">
              <span className="font-bold text-amber-400 block mb-0.5">Quick Implementation Tip:</span>
              Don&apos;t create 50 separate ad units. Create 1 responsive display unit and 1 in-article unit in AdSense, and reuse them across all 15 profile files.
            </div>
          </div>
        </div>
      </div>

      {/* Revenue Projections Ladder */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-400" />
            AdSense Earnings & Site Valuation Escalation Table
          </h3>
          <p className="text-xs text-slate-400">
            See how your monthly profit and Flippa valuation scale as you add traffic and optimized ads:
          </p>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Traffic Milestone</th>
                <th className="py-3 px-3">Est. Pageviews</th>
                <th className="py-3 px-3">Blended RPM</th>
                <th className="py-3 px-3">Monthly Revenue</th>
                <th className="py-3 px-3">Flippa Multiple (30x)</th>
                <th className="py-3 px-4">Status & Next Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 bg-slate-900/40">
              <tr className="bg-slate-950/60">
                <td className="py-3 px-4 font-bold text-slate-400">Current (Baseline)</td>
                <td className="py-3 px-3 font-mono text-slate-400">~250 PV</td>
                <td className="py-3 px-3 font-mono text-slate-400">$2.00</td>
                <td className="py-3 px-3 font-mono font-bold text-rose-400">$0.50</td>
                <td className="py-3 px-3 font-mono font-bold text-slate-400">$15 – $40</td>
                <td className="py-3 px-4 text-rose-300 text-[11px]">Subpages missing ad tags</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-bold text-slate-200">Stage 1: Technical Fix</td>
                <td className="py-3 px-3 font-mono text-slate-300">3,000 PV</td>
                <td className="py-3 px-3 font-mono text-slate-300">$2.20</td>
                <td className="py-3 px-3 font-mono font-bold text-emerald-400">$6.60 / mo</td>
                <td className="py-3 px-3 font-mono font-bold text-slate-200">$200</td>
                <td className="py-3 px-4 text-slate-300 text-[11px]">Deploy in-article ad tags</td>
              </tr>
              <tr className="bg-amber-500/10 border-amber-500/30">
                <td className="py-3 px-4 font-bold text-amber-300 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
                  Stage 2: Target $900 Milestone!
                </td>
                <td className="py-3 px-3 font-mono text-amber-300 font-bold">15,000 PV</td>
                <td className="py-3 px-3 font-mono text-amber-300 font-bold">$2.10</td>
                <td className="py-3 px-3 font-mono font-extrabold text-emerald-400 text-sm">$31.50 / mo</td>
                <td className="py-3 px-3 font-mono font-extrabold text-amber-400 text-sm">$945 (Goal Met!)</td>
                <td className="py-3 px-4 text-emerald-300 font-semibold text-[11px]">List on Flippa for $950 Buy-It-Now</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-bold text-white">Stage 3: Scale to $2k+</td>
                <td className="py-3 px-3 font-mono text-slate-200">35,000 PV</td>
                <td className="py-3 px-3 font-mono text-slate-200">$2.60</td>
                <td className="py-3 px-3 font-mono font-bold text-emerald-400">$91.00 / mo</td>
                <td className="py-3 px-3 font-mono font-bold text-emerald-400">$2,730</td>
                <td className="py-3 px-4 text-slate-300 text-[11px]">Acquire / Empire Flippers territory</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
