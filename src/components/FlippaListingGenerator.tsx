import React, { useState } from 'react';
import { Globe, Copy, Check, Calendar, MessageSquare } from 'lucide-react';

export const FlippaListingGenerator: React.FC = () => {
  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const [reservePrice, setReservePrice] = useState<number>(650);
  const [buyItNowPrice, setBuyItNowPrice] = useState<number>(950);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(id);
    setTimeout(() => setCopiedSection(null), 2500);
  };

  const flippaTitle = `BillionaireWatch.in | Approved Google AdSense Asset | Premium Dictionary Domain ($913 GoDaddy Appraisal) | 24 In-Depth Wealth Profiles`;

  const flippaDescription = `=====================================================
WEBSITE LISTING: BILLIONAIREWATCH.IN
CATEGORY: Business & Finance / Wealth / Digital Media
=====================================================

OVERVIEW:
BillionaireWatch.in is a premium, established wealth intelligence database and billionaire net worth tracking portal. 

Featuring over 52,000 words of deeply researched biographies, net worth breakdowns, and career timelines for the world's richest individuals (Elon Musk, Mukesh Ambani, Gautam Adani, Warren Buffett, Bernard Arnault, and more).

KEY HIGHLIGHTS FOR INVESTORS:
1. APPROVED GOOGLE ADSENSE ACCOUNT STATUS:
   The site is already verified and approved for Google AdSense monetization (Publisher ID: ca-pub-2776727085751679). In 2026, getting an AdSense account approved on a new domain has an 80%+ rejection rate. Buying this site completely bypasses months of approval waiting time!

2. PREMIUM BRANDABLE DICTIONARY DOMAIN ($913 APPRAISAL):
   Evaluated by GoDaddy automated appraisal at $913.00 USD. The name "BillionaireWatch" is highly memorable, brandable, and authoritative in the financial publishing space.

3. UNTAPPED GEOGRAPHIC ADVANTAGE (.IN TLD):
   Because the site operates on a .in ccTLD, it receives natural geographic ranking preference in Google India for ultra-high-volume search queries ("Mukesh Ambani net worth in rupees", "richest person in India", "Shark Tank India net worth").

4. CLEAN CODEBASE & FAST LOADING:
   Zero bloated CMS overhead or fragile WordPress plugins. Clean static architecture that can be hosted on Cloudflare Pages or GitHub Pages for $0/month in server costs. 100% pure profit margin.

GROWTH OPPORTUNITIES FOR BUYER:
• Broker Affiliate Deals: Add affiliate links for Demat and stock trading accounts (Zerodha, AngelOne, Groww, Interactive Brokers) which pay $10-$30 per lead.
• Interactive Wealth Tools: Embed viral "Billionaire vs Your Salary" calculators to drive massive social traffic from Reddit and Twitter.
• YouTube Shorts / Instagram Reels Channel: Repurpose the rich profile data into automated 60-second net worth comparison shorts.

WHAT IS INCLUDED IN THE SALE:
• Domain Name: billionairewatch.in (Pushed free to your registrar)
• 100% of Website Codebase & Assets (All 24 HTML pages, responsive CSS, brand logo, sitemap.xml, ads.txt)
• Full Guidance on transferring Google AdSense ads to your account
• 30 Days of Post-Sale Email Support for seamless transition

REASON FOR SALE:
Seller is a developer who focuses on building and launching turnkey digital web assets, now offering it to a content operator who can scale the traffic and reap the long-term cash flow.

BUY IT NOW: $${buyItNowPrice} USD
STARTING RESERVE: $${reservePrice} USD`;

  const counterOfferScript = `Hi [Buyer Name],

Thank you for your offer on BillionaireWatch.in.

While I appreciate your interest, I cannot accept a low valuation. The domain alone carries an official GoDaddy appraisal of $913, and more importantly, the domain comes with active Google AdSense Approval already verified (Publisher ID: ca-pub-2776727085751679). As you know, obtaining AdSense approval in the financial niche takes months of strict compliance.

Furthermore, the site includes 52,000+ words of researched content across 24 profiles and essays that cost far more to produce than standard starter sites.

I am willing to meet you at $850 for a fast, hassle-free Escrow transfer today. Let me know if that works for you and I will update the Buy-It-Now price immediately.

Best regards,
BillionaireWatch.in Owner`;

  return (
    <div className="space-y-8">
      {/* 30-Day Execution Roadmap */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
        <div>
          <div className="flex items-center gap-2 text-amber-400 font-bold text-base">
            <Calendar className="w-5 h-5" />
            30-Day Action Roadmap: Turn billionairewatch.in into a $900+ Cash Exit
          </div>
          <p className="text-xs text-slate-400">
            Follow this exact 4-week timeline to hit the $30/mo net profit threshold and list on Flippa.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider">
              Week 1 (Days 1–7)
            </div>
            <h4 className="font-bold text-white text-xs">Technical SEO & Ad Slots</h4>
            <ul className="text-[11px] text-slate-300 space-y-1.5 list-disc list-inside">
              <li>Add canonical links to all 15 profile pages (copy from Audit tab).</li>
              <li>Delete 2-byte typo file <code className="text-rose-300">indrex.html</code>.</li>
              <li>Insert In-Article AdSense unit into every profile page.</li>
              <li>Submit updated <code className="text-amber-300">sitemap.xml</code> in Google Search Console.</li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="text-xs font-mono font-bold text-blue-400 uppercase tracking-wider">
              Week 2 (Days 8–14)
            </div>
            <h4 className="font-bold text-white text-xs">Rupee Localization & Keywords</h4>
            <ul className="text-[11px] text-slate-300 space-y-1.5 list-disc list-inside">
              <li>Add &ldquo;₹ Crores&rdquo; tables to Ambani, Adani, and Shiv Nadar profiles.</li>
              <li>Publish 1 new article: &ldquo;Shark Tank India Judges Net Worth 2026&rdquo;.</li>
              <li>Optimize title tags with year brackets: [2026 Estimates].</li>
              <li>Enable Auto-Ads Anchor in AdSense dashboard.</li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="text-xs font-mono font-bold text-purple-400 uppercase tracking-wider">
              Week 3 (Days 15–21)
            </div>
            <h4 className="font-bold text-white text-xs">Viral Distribution Spike</h4>
            <ul className="text-[11px] text-slate-300 space-y-1.5 list-disc list-inside">
              <li>Embed the &ldquo;Billionaire Salary vs Yours&rdquo; interactive widget.</li>
              <li>Post live calculator to r/IndiaInvestments & r/IndianStreetBets.</li>
              <li>Drive 2,500–5,000 visitors to produce immediate AdSense earnings spike.</li>
              <li>Capture Google Analytics 4 traffic & geo charts for listing proof.</li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-emerald-500/30 space-y-2 bg-emerald-500/5">
            <div className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider">
              Week 4 (Days 22–30)
            </div>
            <h4 className="font-bold text-white text-xs">Flippa Listing Launch</h4>
            <ul className="text-[11px] text-slate-300 space-y-1.5 list-disc list-inside">
              <li>Create Flippa auction listing using our pre-written copy below.</li>
              <li>Set Reserve at $650, Buy-It-Now at $950.</li>
              <li>Highlight verified AdSense + $913 GoDaddy appraisal as dual anchors.</li>
              <li>Close sale via Flippa Escrow and transfer domain!</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Ready-to-Use Flippa Listing Pitch Generator */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Globe className="w-5 h-5 text-amber-400" />
              Pre-Written Flippa Listing Pitch (Copy & Paste)
            </h3>
            <p className="text-xs text-slate-400">
              Professionally structured for high buyer conversion, answering every investor due-diligence question upfront.
            </p>
          </div>

          <button
            onClick={() => handleCopy(flippaDescription, 'flippa-pitch')}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/10 transition-all self-start sm:self-auto"
          >
            {copiedSection === 'flippa-pitch' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copiedSection === 'flippa-pitch' ? 'Copied Full Pitch!' : 'Copy Listing Pitch'}
          </button>
        </div>

        {/* Pricing inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-300">Your Flippa Starting Reserve Price</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">$</span>
              <input
                type="number"
                value={reservePrice}
                onChange={(e) => setReservePrice(Number(e.target.value))}
                className="w-full py-2 pl-7 pr-3 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white font-mono focus:border-amber-500"
              />
            </div>
            <div className="text-[10px] text-slate-500">Suggested: $600 – $750 to stimulate bidding wars</div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-300">Your &ldquo;Buy It Now&rdquo; Price (BIN)</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">$</span>
              <input
                type="number"
                value={buyItNowPrice}
                onChange={(e) => setBuyItNowPrice(Number(e.target.value))}
                className="w-full py-2 pl-7 pr-3 rounded-xl bg-slate-950 border border-slate-700 text-xs text-amber-400 font-mono font-bold focus:border-amber-500"
              />
            </div>
            <div className="text-[10px] text-slate-500">Matches GoDaddy appraisal ($913) + AdSense premium</div>
          </div>
        </div>

        {/* Listing Title Box */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>High-Click Listing Title:</span>
            <button
              onClick={() => handleCopy(flippaTitle, 'title')}
              className="text-amber-400 hover:underline flex items-center gap-1 text-[11px]"
            >
              {copiedSection === 'title' ? 'Copied!' : 'Copy Title'}
            </button>
          </div>
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white font-medium">
            {flippaTitle}
          </div>
        </div>

        {/* Description Box */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Full Markdown / Plain Text Listing Pitch:</span>
          </div>
          <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 font-mono text-xs overflow-x-auto max-h-[360px] leading-relaxed whitespace-pre-wrap">
            {flippaDescription}
          </pre>
        </div>
      </div>

      {/* Buyer Negotiation & Counter-Offer Script */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-blue-400" />
              How to Handle Lowball Offers (Negotiation Script)
            </h3>
            <p className="text-xs text-slate-400">
              When buyers offer $100–$250, use this counter-offer script to steer them back to $850–$900:
            </p>
          </div>

          <button
            onClick={() => handleCopy(counterOfferScript, 'negotiation')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 self-start sm:self-auto"
          >
            {copiedSection === 'negotiation' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedSection === 'negotiation' ? 'Copied Script!' : 'Copy Counter-Offer'}
          </button>
        </div>

        <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 font-mono text-xs overflow-x-auto leading-relaxed whitespace-pre-wrap">
          {counterOfferScript}
        </pre>
      </div>
    </div>
  );
};
