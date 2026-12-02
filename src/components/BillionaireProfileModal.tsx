import React from 'react';
import {
  Building2,
  Calendar,
  ExternalLink,
  HeartHandshake,
  ShieldAlert,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import { formatBillionaireNetWorth } from '../lib/financialEngine';
import type { BillionaireRecord, CurrencyCode } from '../types/wealth';

interface BillionaireProfileModalProps {
  billionaire: BillionaireRecord | null;
  lastUpdated: string;
  currency: CurrencyCode;
  usdToInr: number;
  eurToUsd: number;
  onClose: () => void;
}

export const BillionaireProfileModal: React.FC<BillionaireProfileModalProps> = ({
  billionaire,
  lastUpdated,
  currency,
  usdToInr,
  eurToUsd,
  onClose,
}) => {
  if (!billionaire) return null;

  const years =
    billionaire.historicalYears && billionaire.historicalYears.length >= 3
      ? billionaire.historicalYears
      : [2020, 2021, 2022, 2023, 2024, 2025, 2026];

  const values =
    billionaire.historicalValues && billionaire.historicalValues.length === years.length
      ? billionaire.historicalValues
      : years.map((_, i) =>
          parseFloat(
            (
              billionaire.netWorthUsd *
              (0.45 + (0.55 * i) / Math.max(1, years.length - 1))
            ).toFixed(1)
          )
        );

  const chartData = years.map((year, idx) => ({ year, value: values[idx] }));
  const chartW = 540;
  const chartH = 190;
  const padL = 46;
  const padR = 16;
  const padT = 16;
  const padB = 26;
  const innerW = chartW - padL - padR;
  const innerH = chartH - padT - padB;
  const maxVal = Math.max(10, ...chartData.map((d) => d.value)) * 1.12;

  const coords = chartData.map((d, i) => {
    const x = padL + (i / Math.max(1, chartData.length - 1)) * innerW;
    const y = padT + innerH - (d.value / maxVal) * innerH;
    return { ...d, x, y };
  });

  const linePath = coords
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath =
    coords.length > 0
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padT + innerH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padT + innerH).toFixed(1)} Z`
      : '';

  const totalComp = Math.max(
    0.1,
    billionaire.publicEquityUsd + billionaire.vestedOptionsUsd + billionaire.privateAssetsUsd
  );
  const pubPct = Math.round((billionaire.publicEquityUsd / totalComp) * 100);
  const optPct = Math.round((billionaire.vestedOptionsUsd / totalComp) * 100);
  const privPct = Math.max(0, 100 - pubPct - optPct);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={`${billionaire.name} wealth profile`}
    >
      <div className="bg-[#0c1729] border border-slate-700 rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Sticky Modal Header */}
        <div className="sticky top-0 z-10 bg-[#0c1729]/95 backdrop-blur border-b border-slate-800 px-6 py-4 flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-emerald-400 font-mono mb-1">
              <span>Global Rank #{billionaire.globalRank}</span>
              {billionaire.indiaRank && <span>· India #{billionaire.indiaRank}</span>}
              <span>· {billionaire.countryName}</span>
              <span>· {billionaire.industry}</span>
            </div>
            <h2 className="text-2xl font-extrabold text-white">{billionaire.name}</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Source of wealth: {billionaire.source}
              {billionaire.age ? ` · Age ${billionaire.age}` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile"
            className="p-2 rounded-lg border border-slate-700 text-slate-300 hover:text-white hover:bg-[#12223d] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Estimate & Timestamp Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-lg bg-[#08101e] border border-emerald-400/30 p-4">
              <span className="text-xs text-slate-400 block">Estimated Net Worth ({currency})</span>
              <span className="text-2xl font-mono font-extrabold text-emerald-400 tabular-nums mt-1 block">
                {formatBillionaireNetWorth(billionaire.netWorthUsd, currency, usdToInr, eurToUsd)}
              </span>
              <span className="text-[11px] font-mono text-slate-400 mt-0.5 block">
                ${billionaire.netWorthUsd.toFixed(1)}B USD · ₹{billionaire.netWorthInrCrore.toLocaleString('en-IN')} Cr
              </span>
            </div>

            <div className="rounded-lg bg-[#08101e] border border-slate-800 p-4">
              <span className="text-xs text-slate-400 block">Daily Equity Movement</span>
              <div
                className={`flex items-center gap-1.5 text-xl font-mono font-bold tabular-nums mt-1 ${
                  billionaire.dailyChangePct >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {billionaire.dailyChangePct >= 0 ? (
                  <TrendingUp className="w-5 h-5" />
                ) : (
                  <TrendingDown className="w-5 h-5" />
                )}
                <span>
                  {billionaire.dailyChangePct >= 0 ? '+' : ''}
                  {billionaire.dailyChangePct.toFixed(2)}%
                </span>
              </div>
              <span className="text-[11px] text-slate-400 mt-0.5 block">
                {billionaire.dailyChangeUsd >= 0 ? '+' : ''}${billionaire.dailyChangeUsd.toFixed(2)}B est. session move
              </span>
            </div>

            <div className="rounded-lg bg-[#08101e] border border-slate-800 p-4">
              <span className="text-xs text-slate-400 block">Last Verified Snapshot</span>
              <span className="text-sm font-mono font-bold text-white mt-1 block">
                {new Date(lastUpdated).toLocaleDateString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                })}
              </span>
              <span className="text-[11px] text-slate-400 mt-0.5 block">
                {billionaire.sourceAttribution}
              </span>
            </div>
          </div>

          {/* Wealth Composition Stacked Bar */}
          <div className="rounded-lg bg-[#08101e] border border-slate-800 p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3">
              Filing-Backed Asset Composition
            </h3>
            <div className="w-full h-3 rounded-sm overflow-hidden flex bg-slate-900 mb-3">
              <div className="bg-emerald-400 h-full" style={{ width: `${pubPct}%` }} title={`Public Equity ${pubPct}%`} />
              <div className="bg-sky-400 h-full" style={{ width: `${optPct}%` }} title={`Vested Options ${optPct}%`} />
              <div className="bg-slate-400 h-full" style={{ width: `${privPct}%` }} title={`Private Holdings ${privPct}%`} />
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div>
                <span className="inline-block w-2 h-2 bg-emerald-400 mr-1.5" />
                <span className="text-slate-400">Public Equity:</span>{' '}
                <strong className="font-mono text-white">${billionaire.publicEquityUsd.toFixed(1)}B ({pubPct}%)</strong>
              </div>
              <div>
                <span className="inline-block w-2 h-2 bg-sky-400 mr-1.5" />
                <span className="text-slate-400">Vested Options:</span>{' '}
                <strong className="font-mono text-white">${billionaire.vestedOptionsUsd.toFixed(1)}B ({optPct}%)</strong>
              </div>
              <div>
                <span className="inline-block w-2 h-2 bg-slate-400 mr-1.5" />
                <span className="text-slate-400">Private Assets:</span>{' '}
                <strong className="font-mono text-white">${billionaire.privateAssetsUsd.toFixed(1)}B ({privPct}%)</strong>
              </div>
            </div>
          </div>

          {/* Biography & Historical D3 Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="rounded-lg bg-white text-slate-900 p-5 border border-slate-200">
              <h3 className="text-sm font-extrabold text-[#08101e] mb-2">Biography &amp; Business Focus</h3>
              <p className="text-sm text-slate-700 leading-relaxed">{billionaire.bio}</p>
              {billionaire.philanthropy && (
                <div className="mt-4 pt-3 border-t border-slate-200 flex items-start gap-2 text-xs text-slate-600">
                  <HeartHandshake className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{billionaire.philanthropy}</span>
                </div>
              )}
            </div>

            <div className="rounded-lg bg-[#08101e] border border-slate-800 p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
                Historical Net Worth Trajectory (USD Billions, Estimated)
              </h3>
              <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-48">
                {[0.25, 0.5, 0.75, 1].map((ratio) => {
                  const yPos = padT + innerH * (1 - ratio);
                  const valLabel = Math.round(maxVal * ratio);
                  return (
                    <g key={ratio}>
                      <line
                        x1={padL}
                        x2={chartW - padR}
                        y1={yPos}
                        y2={yPos}
                        stroke="#1e293b"
                        strokeDasharray="3 3"
                      />
                      <text x={4} y={yPos + 3} fill="#94a3b8" fontSize="10" fontFamily="monospace">
                        ${valLabel}B
                      </text>
                    </g>
                  );
                })}
                {areaPath && <path d={areaPath} fill="rgba(52, 211, 153, 0.16)" />}
                {linePath && <path d={linePath} fill="none" stroke="#34d399" strokeWidth="2.5" />}
                {coords.map((pt) => (
                  <g key={pt.year}>
                    <circle cx={pt.x} cy={pt.y} r="3.5" fill="#34d399" stroke="#08101e" strokeWidth="1.5" />
                    <text
                      x={pt.x}
                      y={chartH - 6}
                      textAnchor="middle"
                      fill="#94a3b8"
                      fontSize="10"
                      fontFamily="monospace"
                    >
                      {pt.year}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          </div>

          {/* Disclosed Business Holdings */}
          {billionaire.disclosures && billionaire.disclosures.length > 0 && (
            <div className="rounded-lg bg-[#08101e] border border-slate-800 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-800 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-emerald-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                  Disclosed Business Interests &amp; Filings
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#0c1729] text-slate-400 uppercase">
                    <tr>
                      <th className="px-4 py-2.5">Company / Asset</th>
                      <th className="px-4 py-2.5">Ticker / Venue</th>
                      <th className="px-4 py-2.5">Estimated Value</th>
                      <th className="px-4 py-2.5">Filing Source</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {billionaire.disclosures.map((d, idx) => (
                      <tr key={idx} className="hover:bg-[#0c1729]/60">
                        <td className="px-4 py-2.5 font-semibold text-white">{d.companyName}</td>
                        <td className="px-4 py-2.5 font-mono text-slate-300">
                          {d.ticker} · {d.exchange}
                        </td>
                        <td className="px-4 py-2.5 font-mono text-emerald-400 font-bold">
                          ${Number(d.valueBillions || 0).toFixed(2)}B
                        </td>
                        <td className="px-4 py-2.5 text-slate-400">
                          {d.secUrl ? (
                            <a
                              href={d.secUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-emerald-400 hover:underline"
                            >
                              <span>{d.filingRef || d.sourceCategory || 'Filing'}</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          ) : (
                            <span>{d.filingRef || d.sourceCategory || 'Disclosed Estimate'}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Career Timeline */}
          {billionaire.careerTimeline && billionaire.careerTimeline.length > 0 && (
            <div className="rounded-lg bg-[#08101e] border border-slate-800 p-4">
              <div className="flex items-center gap-2 mb-3">
                <Calendar className="w-4 h-4 text-emerald-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                  Key Business Milestones
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                {billionaire.careerTimeline.map((m, idx) => (
                  <div key={idx} className="rounded border border-slate-800 bg-[#0c1729] p-2.5 flex gap-2.5">
                    <span className="font-mono font-bold text-emerald-400 shrink-0">{m.year}</span>
                    <span className="text-slate-300">{m.event}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Methodology Notice */}
          <div className="flex items-start gap-2 rounded-lg bg-[#08101e] border border-slate-800 p-3 text-xs text-slate-400">
            <ShieldAlert className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>
              Estimate Disclosure: {billionaire.methodology} Market quotes and private company
              valuations carry inherent uncertainty and do not represent spendable cash.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
