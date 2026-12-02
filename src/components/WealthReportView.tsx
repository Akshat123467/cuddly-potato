import React from 'react';
import {
  AlertTriangle,
  Award,
  Briefcase,
  Calculator,
  CalendarCheck,
  CheckCircle2,
  Download,
  Flag,
  Lightbulb,
  Printer,
  Save,
  ShieldAlert,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { formatDisplayCurrencyFromInr } from '../lib/financialEngine';
import type { CurrencyCode, WealthPlanReportData } from '../types/wealth';
import { buildBlueprintUrlFromInput } from './MyWealthPlanWizard';

interface WealthReportViewProps {
  report: WealthPlanReportData;
  currency: CurrencyCode;
  usdToInr: number;
  eurToUsd: number;
  isSaved: boolean;
  saving?: boolean;
  onSaveReport?: () => void;
  onEditInputs?: () => void;
}

export const WealthReportView: React.FC<WealthReportViewProps> = ({
  report,
  currency,
  usdToInr,
  eurToUsd,
  isSaved,
  saving = false,
  onSaveReport,
  onEditInputs,
}) => {
  const { metrics, sections, inputs } = report;

  const fmt = (valInr: number, compact = false) =>
    formatDisplayCurrencyFromInr(valInr, currency, usdToInr, eurToUsd, compact);

  const blueprintHref = buildBlueprintUrlFromInput(inputs, metrics, currency, usdToInr);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `billionairewatch-wealth-plan-${report.id.slice(0, 8)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header & Action Bar */}
      <div className="bw-panel rounded-xl p-6 shadow-xl border-gold/40">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold text-gold mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {report.sourceMode === 'gemini'
                  ? 'Personalized AI Explanation + Exact Deterministic Math'
                  : 'Deterministic Financial Engine Report'}
              </span>
              <span className="text-mutedInk">·</span>
              <span className="text-mutedInk font-normal">
                Generated {new Date(report.createdAt).toLocaleDateString('en-IN')}
              </span>
            </div>
            <h2 className="font-display text-2xl font-extrabold text-ink">{report.title}</h2>
            <p className="mt-2 text-sm text-mutedInk leading-relaxed max-w-3xl">
              {sections.executiveSummary}
            </p>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2 shrink-0">
            {onEditInputs && (
              <button
                type="button"
                onClick={onEditInputs}
                className="px-3.5 py-2 rounded-lg border border-hairline bg-canvas text-xs font-semibold text-ink hover:border-gold cursor-pointer"
              >
                Edit Answers
              </button>
            )}
            <a
              href={blueprintHref}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-gold bg-canvas text-xs font-bold text-gold hover:brightness-105"
            >
              <Calculator className="w-3.5 h-3.5" />
              Model in Wealth Blueprint →
            </a>
            <button
              type="button"
              onClick={exportJson}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-hairline bg-canvas text-xs font-semibold text-ink hover:border-gold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export JSON
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-hairline bg-canvas text-xs font-semibold text-ink hover:border-gold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / PDF
            </button>
            {onSaveReport && (
              <button
                type="button"
                disabled={saving || isSaved}
                onClick={onSaveReport}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                  isSaved
                    ? 'bg-gold/20 border border-gold text-gold'
                    : 'bg-goldBtn text-goldInk hover:brightness-105'
                }`}
              >
                <Save className="w-3.5 h-3.5" />
                {saving ? 'Saving...' : isSaved ? 'Saved to Dashboard' : 'Save Plan'}
              </button>
            )}
          </div>
        </div>

        {/* Verified Deterministic KPI Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-6 pt-6 border-t border-hairline">
          <div className="rounded-lg bg-canvas border border-hairline p-3">
            <span className="text-[11px] text-mutedInk block">Monthly Cash Flow</span>
            <span
              className={`text-lg font-mono font-bold tabular-nums mt-0.5 block ${
                metrics.monthlyDisposableCashFlowInr >= 0 ? 'text-gainGreen' : 'text-lossRed'
              }`}
            >
              {fmt(metrics.monthlyDisposableCashFlowInr)}
            </span>
          </div>

          <div className="rounded-lg bg-canvas border border-hairline p-3">
            <span className="text-[11px] text-mutedInk block">Estimated Net Worth</span>
            <span className="text-lg font-mono font-bold tabular-nums text-ink mt-0.5 block">
              {fmt(metrics.estimatedNetWorthInr, true)}
            </span>
          </div>

          <div className="rounded-lg bg-canvas border border-hairline p-3">
            <span className="text-[11px] text-mutedInk block">Savings Rate</span>
            <span className="text-lg font-mono font-bold tabular-nums text-gold mt-0.5 block">
              {metrics.savingsRatePct}%
            </span>
          </div>

          <div className="rounded-lg bg-canvas border border-hairline p-3">
            <span className="text-[11px] text-mutedInk block">Emergency Cushion</span>
            <span className="text-lg font-mono font-bold tabular-nums text-ink mt-0.5 block">
              {metrics.emergencyFundMonthsCovered} / {metrics.emergencyFundTargetMonths} mo
            </span>
          </div>

          <div className="rounded-lg bg-canvas border border-hairline p-3">
            <span className="text-[11px] text-mutedInk block">Debt-to-Income</span>
            <span className="text-lg font-mono font-bold tabular-nums text-ink mt-0.5 block">
              {metrics.debtToIncomePct}%
            </span>
          </div>

          <div className="rounded-lg bg-canvas border border-gold/50 p-3">
            <span className="text-[11px] text-mutedInk block">Health Score</span>
            <span className="text-lg font-mono font-bold tabular-nums text-gold mt-0.5 block">
              {metrics.healthScore} / 100
            </span>
          </div>
        </div>
      </div>

      {/* 7-Section Advisor Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 1. Current Financial Situation */}
        <article className="bw-panel rounded-xl p-6 shadow-sm">
          <div className="flex items-center gap-2 text-ink mb-3">
            <TrendingUp className="w-5 h-5 text-gold" />
            <h3 className="text-base font-extrabold">1. Current Financial Situation</h3>
          </div>
          <p className="text-sm text-mutedInk leading-relaxed mb-4">
            {sections.currentFinancialSituation}
          </p>
          <div className="grid grid-cols-2 gap-3 text-xs bg-canvas border border-hairline rounded-lg p-3">
            <div>
              <span className="text-mutedInk block">Total Assets</span>
              <span className="font-mono font-bold text-ink">{fmt(metrics.totalAssetsInr, true)}</span>
            </div>
            <div>
              <span className="text-mutedInk block">Total Debt</span>
              <span className="font-mono font-bold text-ink">{fmt(metrics.totalDebtInr, true)}</span>
            </div>
            <div>
              <span className="text-mutedInk block">Debt Payoff Pace</span>
              <span className="font-mono font-bold text-ink">
                {metrics.estimatedDebtPayoffMonths === 0
                  ? 'Debt Free'
                  : metrics.estimatedDebtPayoffMonths === null
                  ? 'Interest > EMI'
                  : `~${metrics.estimatedDebtPayoffMonths} months`}
              </span>
            </div>
            <div>
              <span className="text-mutedInk block">5-Yr Illustrative Range</span>
              <span className="font-mono font-bold text-gold">
                {fmt(metrics.fiveYearProjectedNetWorthConservativeInr, true)} –{' '}
                {fmt(metrics.fiveYearProjectedNetWorthModerateInr, true)}
              </span>
            </div>
          </div>
        </article>

        {/* 2. Strengths & Areas to Improve */}
        <article className="bw-panel rounded-xl p-6 shadow-sm">
          <div className="flex items-center gap-2 text-ink mb-3">
            <Award className="w-5 h-5 text-gold" />
            <h3 className="text-base font-extrabold">2. Financial Strengths &amp; Areas to Improve</h3>
          </div>
          <div className="space-y-4">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-gainGreen mb-2">
                Strengths
              </h4>
              <ul className="space-y-2">
                {sections.strengths.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-mutedInk">
                    <CheckCircle2 className="w-4 h-4 text-gainGreen shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="pt-3 border-t border-hairline">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gold mb-2">
                Areas to Strengthen
              </h4>
              <ul className="space-y-2">
                {sections.areasToImprove.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-mutedInk">
                    <span className="w-1.5 h-1.5 rounded-sm bg-goldBtn shrink-0 mt-2" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </article>

        {/* 3. Potential Financial Risks */}
        <article className="bw-panel rounded-xl p-6">
          <div className="flex items-center gap-2 text-ink mb-3">
            <AlertTriangle className="w-5 h-5 text-gold" />
            <h3 className="text-base font-extrabold">3. Potential Financial Risks</h3>
          </div>
          <ul className="space-y-2.5 text-sm text-mutedInk">
            {sections.potentialRisks.map((risk, idx) => (
              <li key={idx} className="flex items-start gap-2.5 bg-canvas border border-hairline rounded-lg p-3">
                <span className="font-mono text-xs font-bold text-gold mt-0.5">
                  0{idx + 1}
                </span>
                <span>{risk}</span>
              </li>
            ))}
          </ul>
        </article>

        {/* 4. Personalized Wealth-Building Principles */}
        <article className="bw-panel rounded-xl p-6">
          <div className="flex items-center gap-2 text-ink mb-3">
            <Lightbulb className="w-5 h-5 text-gold" />
            <h3 className="text-base font-extrabold">
              4. Personalized Wealth-Building Principles (Educational Inspiration)
            </h3>
          </div>
          <div className="space-y-3">
            {sections.personalizedWealthPrinciples.map((p, idx) => (
              <div key={idx} className="bg-canvas border border-gold/30 rounded-lg p-3.5">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <p className="text-sm font-bold text-ink">{p.principle}</p>
                  <span className="text-[11px] font-mono font-bold text-gold shrink-0">
                    {p.inspirationSource}
                  </span>
                </div>
                <p className="text-xs text-mutedInk leading-relaxed">{p.practicalMeaning}</p>
              </div>
            ))}
          </div>
        </article>

        {/* 5. Practical Actions: 30 & 90 Days */}
        <article className="bw-panel rounded-xl p-6 shadow-sm">
          <div className="flex items-center gap-2 text-ink mb-4">
            <CalendarCheck className="w-5 h-5 text-gold" />
            <h3 className="text-base font-extrabold">5. Practical Actions: Next 30 &amp; 90 Days</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-lg bg-canvas border border-gold/40 p-4">
              <p className="text-xs font-extrabold uppercase tracking-wider text-gold mb-2">
                Next 30 Days
              </p>
              <ul className="space-y-2 text-xs sm:text-sm text-mutedInk">
                {sections.actionsNext30Days.map((act, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="font-mono font-bold text-gold">{idx + 1}.</span>
                    <span>{act}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg bg-canvas border border-hairline p-4">
              <p className="text-xs font-extrabold uppercase tracking-wider text-ink mb-2">
                Next 90 Days
              </p>
              <ul className="space-y-2 text-xs sm:text-sm text-mutedInk">
                {sections.actionsNext90Days.map((act, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="font-mono font-bold text-gold">{idx + 1}.</span>
                    <span>{act}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </article>

        {/* 6. Career & Skill-Development Opportunities */}
        <article className="bw-panel rounded-xl p-6 shadow-sm">
          <div className="flex items-center gap-2 text-ink mb-3">
            <Briefcase className="w-5 h-5 text-gold" />
            <h3 className="text-base font-extrabold">6. Career &amp; Skill-Development Opportunities</h3>
          </div>
          <p className="text-xs text-mutedInk mb-3">
            Profile context: {inputs.educationLevel || 'Self-directed'} · Skills:{' '}
            {inputs.primarySkills || 'General transferable skills'}
          </p>
          <ul className="space-y-2.5 text-sm text-mutedInk">
            {sections.careerAndSkillOpportunities.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5 bg-canvas border border-hairline rounded-lg p-3">
                <CheckCircle2 className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </article>
      </div>

      {/* 7. Long-Term Financial Goals + Wealth Blueprint Handoff + Honest Disclaimer */}
      <article className="bw-panel rounded-xl p-6 border-gold/40 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-ink">
            <Flag className="w-5 h-5 text-gold" />
            <h3 className="text-base font-extrabold">7. Long-Term Financial Goals &amp; Projection Clarity</h3>
          </div>
          <a
            href={blueprintHref}
            className="no-print inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-goldBtn text-goldInk font-extrabold text-xs hover:brightness-105"
          >
            <Calculator className="w-3.5 h-3.5" />
            Simulate Compounding in Wealth Blueprint →
          </a>
        </div>
        <p className="text-sm text-mutedInk leading-relaxed">
          {sections.longTermFinancialGoals}
        </p>

        <div className="flex items-start gap-2.5 rounded-lg bg-canvas border border-hairline p-3.5 text-xs text-mutedInk leading-relaxed">
          <ShieldAlert className="w-4 h-4 text-gold shrink-0 mt-0.5" />
          <span>{sections.assumptionsAndDisclaimer}</span>
        </div>
      </article>
    </div>
  );
};
