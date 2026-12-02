import React, { useState } from 'react';
import { HelpCircle, CheckCircle2, TrendingUp, AlertTriangle, Target, ShieldCheck, Building2, Users } from 'lucide-react';
import { SITE_METRICS, BUYER_PERSONAS } from '../data/siteAuditData';

export const ValuationDashboard: React.FC = () => {
  // Simulator state
  const [monthlyVisitors, setMonthlyVisitors] = useState<number>(15000);
  const [pageviewsPerVisit, setPageviewsPerVisit] = useState<number>(1.6);
  const [tier1Ratio, setTier1Ratio] = useState<number>(25); // 25% US/UK/CA, 75% India
  const [adRpmIndia, setAdRpmIndia] = useState<number>(1.20); // $1.20 RPM for India
  const [adRpmTier1, setAdRpmTier1] = useState<number>(7.50); // $7.50 RPM for US/UK
  const [multiple, setMultiple] = useState<number>(30); // 30x monthly net profit

  // Calculations
  const totalPageviews = monthlyVisitors * pageviewsPerVisit;
  const tier1Pageviews = totalPageviews * (tier1Ratio / 100);
  const indiaPageviews = totalPageviews * ((100 - tier1Ratio) / 100);

  const monthlyTier1Revenue = (tier1Pageviews / 1000) * adRpmTier1;
  const monthlyIndiaRevenue = (indiaPageviews / 1000) * adRpmIndia;
  const totalMonthlyRevenue = monthlyTier1Revenue + monthlyIndiaRevenue;
  const blendedRpm = totalPageviews > 0 ? (totalMonthlyRevenue / totalPageviews) * 1000 : 0;

  // Hosting cost ($0 on Cloudflare / GitHub Pages, $1 domain amortized)
  const monthlyCosts = 1.00;
  const netMonthlyProfit = Math.max(0, totalMonthlyRevenue - monthlyCosts);
  const projectedValuation = netMonthlyProfit * multiple;
  const targetAchieved = projectedValuation >= 900;

  // Flippa commission (~10%)
  const flippaFee = projectedValuation * 0.10;
  const netCashInPocket = projectedValuation - flippaFee;

  return (
    <div className="space-y-8">
      {/* Valuation Reality Check Hero */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* GoDaddy Theoretical Card */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl"></div>
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                GoDaddy Automated Appraisal
              </span>
              <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                Domain Only
              </span>
            </div>
            <div className="text-4xl font-extrabold text-white mb-2 font-mono">
              ${SITE_METRICS.goDaddyAppraisal}
            </div>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Purely algorithmic valuation looking at keyword string <code className="text-amber-300 font-mono">billionaire + watch</code> and .in extension. 
              <strong> Why humans won&apos;t pay this yet:</strong> Domain bots do not look at traffic, cash flow, or bounce rates. Website buyers evaluate live financial multiples.
            </p>
          </div>
          <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
            <span>Market Liquidity:</span>
            <span className="text-rose-400 font-medium">Low without traffic</span>
          </div>
        </div>

        {/* Current Baseline Flippa Reality */}
        <div className="bg-slate-900/80 border border-rose-900/30 rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/5 rounded-full blur-2xl"></div>
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-rose-300">
                Current Asset Valuation
              </span>
              <span className="text-xs px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                Today ($0.50 Revenue)
              </span>
            </div>
            <div className="text-4xl font-extrabold text-slate-200 mb-2 font-mono">
              $50 – $120
            </div>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Your biggest current asset is <strong>Google AdSense Approval</strong>. In 2026, getting an AdSense account approved has an 80%+ rejection rate. Buyers pay $50–$100 solely to acquire a pre-approved, clean domain that saves 3 months of waiting.
            </p>
          </div>
          <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
            <span>Valuation Driver:</span>
            <span className="text-emerald-400 font-medium">Approved AdSense Status</span>
          </div>
        </div>

        {/* The $900+ Target Exit Card */}
        <div className="bg-gradient-to-br from-amber-500/15 via-slate-900 to-slate-900 border-2 border-amber-500/40 rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between shadow-xl shadow-amber-500/5">
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl"></div>
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                <Target className="w-4 h-4 text-amber-400" />
                Target Human Sale Price
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 font-bold">
                Goal: $900.00
              </span>
            </div>
            <div className="text-4xl font-extrabold text-amber-400 mb-2 font-mono">
              $900 – $1,500
            </div>
            <p className="text-xs text-slate-300 leading-relaxed mb-4">
              <strong>The Exact Math:</strong> Website investors pay <strong>28x to 36x Monthly Net Profit</strong>. 
              To sell for $900 at a 30x multiple, you only need <span className="text-emerald-400 font-bold underline">$30 per month</span> in AdSense revenue (~500 daily pageviews)!
            </p>
          </div>
          <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs">
            <span className="text-slate-300 font-medium">Required Run-Rate:</span>
            <span className="text-emerald-400 font-mono font-bold">$30.00/mo net profit</span>
          </div>
        </div>
      </div>

      {/* The Fundamental Truth: Why Buyers Won't Pay $913 Yet & How To Win */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0 text-amber-400">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white mb-1">
              The Truth About GoDaddy Appraisals vs Real Website Buyers
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              You correctly realized: <em>&ldquo;Domain appraisal from GoDaddy is $913 but the human won&apos;t just buy it for that&rdquo;</em>. Here is why website buyers think that way, and how we turn your site into something they will gladly fight to buy for $900+:
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-2">
            <div className="text-xs font-semibold text-rose-400 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4" />
              1. What Turns Buyers Away
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              $0.50 in lifetime revenue signals an abandoned or unmonetized site. Buyers fear penalty risk, thin content, or inability to rank against Forbes and Bloomberg.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-2">
            <div className="text-xs font-semibold text-amber-400 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              2. Your Hidden Superpower
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Your domain already has <strong>AdSense approval</strong> (Pub ID: <code className="text-slate-200">ca-pub-2776727085751679</code>). This bypasses the #1 barrier for digital asset flippers.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-2">
            <div className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4" />
              3. The 30-Day Turnaround
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Once we fix the missing canonical tags, add responsive in-article ads, and launch long-tail Indian keywords, reaching <strong>$30/mo</strong> unlocks a clean <strong>$900–$1,200</strong> sale on Flippa.
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Valuation & Revenue Simulator */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-amber-400" />
              Interactive Flippa Valuation & Cash Flow Simulator
            </h2>
            <p className="text-xs text-slate-400">
              Adjust monthly traffic and monetization levers to see your projected sale price and cash in pocket.
            </p>
          </div>
          {targetAchieved ? (
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold animate-pulse">
              <CheckCircle2 className="w-4 h-4" />
              $900+ Target Achieved! (${projectedValuation.toFixed(0)})
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-medium">
              Need ${(900 - projectedValuation).toFixed(0)} more in valuation to hit $900
            </div>
          )}
        </div>

        {/* Sliders Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Monthly Visitors */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300 font-medium">Monthly Visitors</span>
              <span className="text-amber-400 font-mono font-bold">{monthlyVisitors.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min="1000"
              max="60000"
              step="1000"
              value={monthlyVisitors}
              onChange={(e) => setMonthlyVisitors(Number(e.target.value))}
              aria-label="Monthly Visitors"
              className="w-full accent-amber-500 bg-slate-800 rounded-lg cursor-pointer h-2"
            />
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>1k (Struggling)</span>
              <span>15k (Target: $900)</span>
              <span>60k (Power Site)</span>
            </div>
          </div>

          {/* Pageviews per Visit */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300 font-medium">Pageviews / Visitor</span>
              <span className="text-amber-400 font-mono font-bold">{pageviewsPerVisit.toFixed(1)} pages</span>
            </div>
            <input
              type="range"
              min="1.0"
              max="3.0"
              step="0.1"
              value={pageviewsPerVisit}
              onChange={(e) => setPageviewsPerVisit(Number(e.target.value))}
              aria-label="Pageviews per Visitor"
              className="w-full accent-amber-500 bg-slate-800 rounded-lg cursor-pointer h-2"
            />
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>1.0 (Single view)</span>
              <span>1.6 (With related profiles)</span>
              <span>3.0 (Interactive tool)</span>
            </div>
          </div>

          {/* Tier 1 vs India Traffic Split */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300 font-medium">Tier 1 US/UK Traffic %</span>
              <span className="text-amber-400 font-mono font-bold">{tier1Ratio}% US / {100 - tier1Ratio}% India</span>
            </div>
            <input
              type="range"
              min="5"
              max="60"
              step="5"
              value={tier1Ratio}
              onChange={(e) => setTier1Ratio(Number(e.target.value))}
              aria-label="Tier 1 US/UK Traffic Percentage"
              className="w-full accent-amber-500 bg-slate-800 rounded-lg cursor-pointer h-2"
            />
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>5% (Strictly India)</span>
              <span>25% (Balanced)</span>
              <span>60% (Global Focus)</span>
            </div>
          </div>

          {/* India AdSense RPM */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300 font-medium">India AdSense RPM</span>
              <span className="text-amber-400 font-mono font-bold">${adRpmIndia.toFixed(2)} / 1k PV</span>
            </div>
            <input
              type="range"
              min="0.50"
              max="3.00"
              step="0.10"
              value={adRpmIndia}
              onChange={(e) => setAdRpmIndia(Number(e.target.value))}
              aria-label="India AdSense RPM"
              className="w-full accent-amber-500 bg-slate-800 rounded-lg cursor-pointer h-2"
            />
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>$0.50 (Poor layout)</span>
              <span>$1.20 (Optimized in-article)</span>
              <span>$3.00 (High-intent finance)</span>
            </div>
          </div>

          {/* Tier 1 US/UK AdSense RPM */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300 font-medium">Tier-1 US/UK AdSense RPM</span>
              <span className="text-amber-400 font-mono font-bold">${adRpmTier1.toFixed(2)} / 1k PV</span>
            </div>
            <input
              type="range"
              min="3.00"
              max="15.00"
              step="0.50"
              value={adRpmTier1}
              onChange={(e) => setAdRpmTier1(Number(e.target.value))}
              aria-label="Tier-1 US/UK AdSense RPM"
              className="w-full accent-amber-500 bg-slate-800 rounded-lg cursor-pointer h-2"
            />
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>$3.00 (Standard)</span>
              <span>$7.50 (Finance/Wealth)</span>
              <span>$15.00 (Tax/Investment)</span>
            </div>
          </div>

          {/* Flippa Profit Multiple */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300 font-medium">Flippa Exit Multiple</span>
              <span className="text-amber-400 font-mono font-bold">{multiple}x Monthly Net</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[24, 30, 36].map((m) => (
                <button
                  key={m}
                  onClick={() => setMultiple(m)}
                  className={`py-1.5 px-2 rounded-lg text-xs font-semibold border transition-all ${
                    multiple === m
                      ? 'bg-amber-500 text-slate-950 border-amber-400 shadow'
                      : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                  }`}
                >
                  {m}x Multiple
                </button>
              ))}
            </div>
            <div className="text-[10px] text-slate-500">
              {multiple === 24 ? 'Fast quick sale' : multiple === 30 ? 'Standard industry benchmark' : 'High demand / bidding war'}
            </div>
          </div>
        </div>

        {/* Live Calculation Output Card */}
        <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border border-slate-800 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="space-y-1">
            <div className="text-xs text-slate-400">Total Monthly Pageviews</div>
            <div className="text-2xl font-black text-white font-mono">
              {Math.round(totalPageviews).toLocaleString()}
            </div>
            <div className="text-[11px] text-slate-500">
              Blended RPM: <span className="text-slate-300 font-semibold">${blendedRpm.toFixed(2)}</span>
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-xs text-slate-400">Monthly Net Profit</div>
            <div className="text-2xl font-black text-emerald-400 font-mono">
              ${netMonthlyProfit.toFixed(2)}
            </div>
            <div className="text-[11px] text-slate-500">
              Annualized: <span className="text-slate-300 font-semibold">${(netMonthlyProfit * 12).toFixed(0)}/yr</span>
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-xs text-amber-300 font-medium">Estimated Site Valuation</div>
            <div className={`text-2xl font-black font-mono ${targetAchieved ? 'text-amber-400' : 'text-slate-200'}`}>
              ${projectedValuation.toFixed(0)}
            </div>
            <div className="text-[11px] text-slate-500">
              Based on {multiple}x monthly profit
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-xs text-slate-400">Net Cash After Flippa Fee</div>
            <div className="text-2xl font-black text-blue-400 font-mono">
              ${netCashInPocket.toFixed(0)}
            </div>
            <div className="text-[11px] text-slate-500">
              Direct wire / Escrow payout
            </div>
          </div>
        </div>
      </div>

      {/* Buyer Persona: Who Buys This Site & How To Sell to Them */}
      <div className="space-y-4">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-amber-400" />
            Who Are The Real Human Buyers for billionairewatch.in?
          </h2>
          <p className="text-xs text-slate-400">
            When you list on Flippa or Acquire, here are the exact 3 buyer types who will make cash offers:
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {BUYER_PERSONAS.map((buyer, idx) => (
            <div key={idx} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-white text-sm">{buyer.title}</h3>
                  <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    {buyer.budget}
                  </span>
                </div>
                <div className="text-xs text-slate-400">
                  <span className="text-slate-300 font-semibold">What they look for:</span> {buyer.whatTheyLookFor}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 text-xs text-amber-300/90 bg-amber-500/5 p-3 rounded-xl border border-amber-500/15">
                <span className="font-bold text-amber-400 block mb-1">Your Winning Sales Pitch:</span>
                {buyer.howToPitch}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Flippa 100% Exit Readiness Checklist */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <Building2 className="w-5 h-5 text-amber-400" />
          Flippa Listing Preparation Checklist (Score: 3/6 Completed)
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-950/60 border border-emerald-500/30 flex items-start gap-3">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-slate-200">Google AdSense Account Approved</span>
              <p className="text-slate-400 text-[11px]">Ready and active with Publisher ID ca-pub-2776727085751679</p>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/60 border border-emerald-500/30 flex items-start gap-3">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-slate-200">High-Authority Domain Name</span>
              <p className="text-slate-400 text-[11px]">Brandable dictionary domain appraising at $913 on GoDaddy</p>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/60 border border-emerald-500/30 flex items-start gap-3">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-slate-200">24 Comprehensive Content Pages</span>
              <p className="text-slate-400 text-[11px]">52,000+ words of researched billionaire profiles & insight essays</p>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/60 border border-amber-500/30 flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-amber-300">Technical SEO & Canonical Fixes (In Progress)</span>
              <p className="text-slate-400 text-[11px]">All 15 profile pages missing canonicals; fix ready in Audit tab</p>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/60 border border-amber-500/30 flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-amber-300">Subpage Ad Unit Placements (Urgent)</span>
              <p className="text-slate-400 text-[11px]">Only 1 ad on home page; profiles generate $0 without subpage ad tags</p>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/60 border border-amber-500/30 flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-amber-300">Reach $30/mo Consistent Profit (30 Days)</span>
              <p className="text-slate-400 text-[11px]">Deploy long-tail Indian keywords to hit 15,000 monthly pageviews</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
