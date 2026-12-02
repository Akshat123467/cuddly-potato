import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Clock,
  Search,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { formatBillionaireNetWorth } from '../lib/financialEngine';
import type { BillionaireRecord, CurrencyCode } from '../types/wealth';

interface BillionaireDirectoryProps {
  billionaires: BillionaireRecord[];
  lastUpdated: string;
  currency: CurrencyCode;
  usdToInr: number;
  eurToUsd: number;
  loading: boolean;
  onSelectBillionaire: (b: BillionaireRecord) => void;
  compactMode?: boolean;
  onViewFullDirectory?: () => void;
}

export const BillionaireDirectory: React.FC<BillionaireDirectoryProps> = ({
  billionaires,
  lastUpdated,
  currency,
  usdToInr,
  eurToUsd,
  loading,
  onSelectBillionaire,
  compactMode = false,
  onViewFullDirectory,
}) => {
  const [regionFilter, setRegionFilter] = useState<'all' | 'IN' | 'US'>(
    compactMode ? 'IN' : 'all'
  );
  const [industryFilter, setIndustryFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'rank' | 'gainers'>('rank');

  const industries = useMemo(() => {
    const set = new Set<string>();
    billionaires.forEach((b) => {
      if (b.industry) set.add(b.industry);
    });
    return ['All', ...Array.from(set).sort()];
  }, [billionaires]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = billionaires.filter((b) => {
      if (regionFilter === 'IN' && b.country !== 'IN') return false;
      if (regionFilter === 'US' && b.country !== 'US') return false;
      if (industryFilter !== 'All' && b.industry !== industryFilter) return false;
      if (q) {
        return (
          b.name.toLowerCase().includes(q) ||
          b.source.toLowerCase().includes(q) ||
          b.countryName.toLowerCase().includes(q) ||
          b.industry.toLowerCase().includes(q)
        );
      }
      return true;
    });

    if (sortBy === 'gainers') {
      list = [...list].sort((a, b) => b.dailyChangePct - a.dailyChangePct);
    } else {
      list = [...list].sort((a, b) => a.globalRank - b.globalRank);
    }

    return compactMode ? list.slice(0, 10) : list;
  }, [billionaires, regionFilter, industryFilter, searchQuery, sortBy, compactMode]);

  const topMovers = useMemo(() => {
    if (billionaires.length === 0) return [];
    return [...billionaires]
      .sort((a, b) => Math.abs(b.dailyChangePct) - Math.abs(a.dailyChangePct))
      .slice(0, 4);
  }, [billionaires]);

  return (
    <section className="space-y-5">
      {/* Header & Honest Timestamp */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white">
            {compactMode
              ? 'Featured Billionaire Estimates & Market Movers'
              : 'Searchable Billionaire Directory'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
              <Clock className="w-3.5 h-3.5" />
              Snapshot Updated:{' '}
              {new Date(lastUpdated).toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              })}
            </span>
            <span>· Independent Estimates (SEC EDGAR &amp; BSE/NSE Disclosures)</span>
          </p>
        </div>

        {compactMode && onViewFullDirectory && (
          <button
            type="button"
            onClick={onViewFullDirectory}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#102038] border border-emerald-400/40 text-xs font-bold text-emerald-300 hover:bg-emerald-400 hover:text-[#06281e] transition-colors cursor-pointer self-start"
          >
            <span>Explore Full Directory ({billionaires.length})</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Biggest Session Movers Strip */}
      {topMovers.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {topMovers.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => onSelectBillionaire(m)}
              className="text-left rounded-lg bg-[#0c1729] border border-slate-800 hover:border-emerald-400/60 p-3.5 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-mono text-slate-400">#{m.globalRank} · {m.country}</span>
                <span
                  className={`inline-flex items-center gap-0.5 font-mono font-bold ${
                    m.dailyChangePct >= 0 ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {m.dailyChangePct >= 0 ? (
                    <TrendingUp className="w-3 h-3" />
                  ) : (
                    <TrendingDown className="w-3 h-3" />
                  )}
                  {m.dailyChangePct >= 0 ? '+' : ''}
                  {m.dailyChangePct.toFixed(2)}%
                </span>
              </div>
              <p className="text-sm font-bold text-white truncate">{m.name}</p>
              <p className="text-xs font-mono text-emerald-400 mt-0.5">
                {formatBillionaireNetWorth(m.netWorthUsd, currency, usdToInr, eurToUsd)}
              </p>
            </button>
          ))}
        </div>
      )}

      {/* Search & Filters */}
      <div className="bg-[#0c1729] border border-slate-800 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              ['all', 'All Global'],
              ['IN', 'India Leaders'],
              ['US', 'United States'],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setRegionFilter(val)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                regionFilter === val
                  ? 'bg-emerald-400 text-[#06281e]'
                  : 'bg-[#08101e] border border-slate-700 text-slate-300 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 flex-1 lg:justify-end">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, company, country..."
              className="w-full rounded-lg bg-[#08101e] border border-slate-700 pl-9 pr-3 py-1.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none"
            />
          </div>

          {!compactMode && (
            <select
              value={industryFilter}
              onChange={(e) => setIndustryFilter(e.target.value)}
              aria-label="Filter by industry"
              className="rounded-lg bg-[#08101e] border border-slate-700 px-3 py-1.5 text-xs text-white focus:border-emerald-400 focus:outline-none"
            >
              {industries.map((ind) => (
                <option key={ind} value={ind}>
                  {ind === 'All' ? 'All Industries' : ind}
                </option>
              ))}
            </select>
          )}

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'rank' | 'gainers')}
            aria-label="Sort billionaires"
            className="rounded-lg bg-[#08101e] border border-slate-700 px-3 py-1.5 text-xs text-white focus:border-emerald-400 focus:outline-none"
          >
            <option value="rank">Sort: Net Worth</option>
            <option value="gainers">Sort: Daily % Change</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-[#0c1729] border border-slate-800 rounded-xl overflow-hidden shadow-xl">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-400">
            Loading filing-backed billionaire estimates...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-400">
            No matching profiles found. Try clearing your search filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#08101e] border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-4 py-3">Rank</th>
                  <th className="px-4 py-3">Name &amp; Primary Holdings</th>
                  <th className="px-4 py-3">Country</th>
                  <th className="px-4 py-3">Est. Net Worth ({currency})</th>
                  <th className="px-4 py-3">Session Delta</th>
                  <th className="px-4 py-3 text-right">Profile</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filtered.map((b) => (
                  <tr
                    key={b.id}
                    onClick={() => onSelectBillionaire(b)}
                    className="hover:bg-[#102038]/80 transition-colors cursor-pointer"
                  >
                    <td className="px-4 py-3 font-mono font-bold text-slate-300 tabular-nums">
                      #{b.globalRank}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-white">{b.name}</p>
                      <p className="text-xs text-slate-400 truncate max-w-xs">{b.source}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-300">
                      {b.countryName}
                      <span className="block text-[11px] text-slate-500">{b.industry}</span>
                    </td>
                    <td className="px-4 py-3 font-mono font-extrabold text-emerald-400 tabular-nums">
                      {formatBillionaireNetWorth(b.netWorthUsd, currency, usdToInr, eurToUsd)}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs tabular-nums">
                      <span
                        className={
                          b.dailyChangePct >= 0 ? 'text-emerald-400' : 'text-rose-400'
                        }
                      >
                        {b.dailyChangePct >= 0 ? '+' : ''}
                        {b.dailyChangePct.toFixed(2)}%
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-300">
                        View <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};
