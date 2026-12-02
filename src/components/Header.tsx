import React from 'react';
import { TrendingUp, ShieldCheck, DollarSign, Globe, Award, Sparkles } from 'lucide-react';
import { SITE_METRICS } from '../data/siteAuditData';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: 'valuation', label: 'Valuation & $900 Exit', icon: DollarSign },
    { id: 'audit', label: 'Code & SEO Audit', icon: ShieldCheck, badge: '5 Issues' },
    { id: 'traffic', label: 'Organic Traffic Blueprint', icon: TrendingUp },
    { id: 'widgets', label: 'Viral Interactive Widgets', icon: Sparkles, badge: 'Ready to Embed' },
    { id: 'adsense', label: 'AdSense RPM Maximizer', icon: Award },
    { id: 'flippa', label: 'Flippa Listing Generator', icon: Globe },
  ];

  return (
    <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
      {/* Top Banner / Metrics ticker */}
      <div className="bg-gradient-to-r from-amber-500/10 via-emerald-500/10 to-blue-500/10 border-b border-slate-800/60 px-4 py-2">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between text-xs gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse mr-1.5"></span>
              Live Audit Mode
            </span>
            <span className="text-slate-400">Target Asset:</span>
            <span className="font-mono font-bold text-amber-300">{SITE_METRICS.domain}</span>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-slate-300">
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400">GoDaddy Appraisal:</span>
              <span className="font-bold text-slate-200">${SITE_METRICS.goDaddyAppraisal}</span>
            </div>
            <div className="h-3 w-px bg-slate-700"></div>
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400">Current Revenue:</span>
              <span className="font-semibold text-rose-400">${SITE_METRICS.currentRevenue.toFixed(2)}</span>
            </div>
            <div className="h-3 w-px bg-slate-700"></div>
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400">Target Sale Valuation:</span>
              <span className="font-bold text-emerald-400">$900 – $1,500+</span>
            </div>
            <div className="h-3 w-px bg-slate-700"></div>
            <div className="flex items-center gap-1 text-emerald-400">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>AdSense Approved</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-300 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-amber-500/20">
            BW
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-white tracking-tight">
                BillionaireWatch.in <span className="text-amber-400 font-medium">Growth & Valuation Suite</span>
              </h1>
              <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                v2026.1
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Audit analysis, organic SEO explosion blueprint & $900+ Flippa exit strategy
            </p>
          </div>
        </div>

        {/* Quick status pill */}
        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-lg p-1.5 px-3 text-xs">
          <div className="text-slate-400">Flippa Target:</div>
          <div className="text-emerald-400 font-semibold">$30/mo net profit</div>
          <span className="text-slate-600">→</span>
          <div className="font-bold text-amber-400">$900 Sale Multiple (30x)</div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 overflow-x-auto scrollbar-none">
        <nav className="flex space-x-1 border-t border-slate-800/80 pt-2 pb-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30 shadow-sm shadow-amber-500/10'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900 border border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-amber-400' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                      isActive
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-slate-800 text-slate-300 border border-slate-700'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
