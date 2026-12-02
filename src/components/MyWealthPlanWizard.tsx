import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  CheckCircle2,
  Loader2,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  buildDeterministicWealthReport,
  calculateFinancialMetrics,
  DEFAULT_FINANCIAL_INPUT,
  formatDisplayCurrencyFromInr,
  SAMPLE_INDIA_STARTER_INPUT,
  sanitizeFinancialInput,
} from '../lib/financialEngine';
import type {
  CurrencyCode,
  FinancialProfileInput,
  IncomeStability,
  WealthPlanReportData,
} from '../types/wealth';
import { WealthReportView } from './WealthReportView';

interface MyWealthPlanWizardProps {
  initialInput?: FinancialProfileInput | null;
  currency: CurrencyCode;
  usdToInr: number;
  eurToUsd: number;
  onSaveReport: (report: WealthPlanReportData, input: FinancialProfileInput) => Promise<void>;
  onProfileChange?: (input: FinancialProfileInput) => void;
  embedded?: boolean;
}

const STEPS = [
  { id: 0, title: 'Income & Expenses', subtitle: 'Monthly cash inflows & outflows (₹ INR)' },
  { id: 1, title: 'Savings & Assets', subtitle: 'Liquid cash, investments & optional property' },
  { id: 2, title: 'Debts & EMIs', subtitle: 'Loans, EMIs & borrowing cost' },
  { id: 3, title: 'Financial Goals', subtitle: 'Target corpus & timeline' },
  { id: 4, title: 'Skills & Career', subtitle: 'Education & earning growth levers (optional)' },
  { id: 5, title: 'Stability & Family', subtitle: 'Income predictability & dependents' },
];

export function buildBlueprintUrlFromInput(
  input: FinancialProfileInput,
  metrics: ReturnType<typeof calculateFinancialMetrics>,
  currency: CurrencyCode,
  usdToInr: number
): string {
  const useInr = currency === 'INR' || currency === 'EUR';
  const rate = Math.max(5, Math.min(70, metrics.savingsRatePct > 0 ? metrics.savingsRatePct : 20));
  const income = useInr
    ? Math.max(10000, Math.round(input.monthlyIncomeInr))
    : Math.max(500, Math.round(input.monthlyIncomeInr / Math.max(1, usdToInr)));
  const starting = useInr
    ? Math.max(0, Math.round(input.cashSavingsInr + input.investmentsInr))
    : Math.max(0, Math.round((input.cashSavingsInr + input.investmentsInr) / Math.max(1, usdToInr)));
  const invest = useInr
    ? Math.max(0, Math.round(Math.max(metrics.monthlyDisposableCashFlowInr, (income * rate) / 100)))
    : Math.max(0, Math.round(Math.max(metrics.monthlyDisposableCashFlowInr / Math.max(1, usdToInr), (income * rate) / 100)));
  const years = Math.max(5, Math.min(40, Math.round(input.goalTargetMonths / 12) || 15));

  const params = new URLSearchParams({
    currency: useInr ? 'INR' : 'USD',
    income: String(income),
    rate: String(rate),
    starting: String(starting),
    invest: String(invest),
    years: String(years),
  });
  return `/tools/wealth-blueprint.html?${params.toString()}`;
}

export const MyWealthPlanWizard: React.FC<MyWealthPlanWizardProps> = ({
  initialInput,
  currency,
  usdToInr,
  eurToUsd,
  onSaveReport,
  onProfileChange,
  embedded = false,
}) => {
  const [step, setStep] = useState(0);
  const [inputs, setInputs] = useState<FinancialProfileInput>(
    initialInput ? sanitizeFinancialInput(initialInput) : DEFAULT_FINANCIAL_INPUT
  );
  const [generating, setGenerating] = useState(false);
  const [report, setReport] = useState<WealthPlanReportData | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initialInput) {
      setInputs(sanitizeFinancialInput(initialInput));
    }
  }, [initialInput]);

  const applyPreset = (preset: FinancialProfileInput) => {
    const clean = sanitizeFinancialInput(preset);
    setInputs(clean);
    onProfileChange?.(clean);
  };

  const fmt = (valInr: number, compact = false) =>
    formatDisplayCurrencyFromInr(valInr, currency, usdToInr, eurToUsd, compact);

  const liveMetrics = useMemo(() => calculateFinancialMetrics(inputs), [inputs]);
  const progressPct = Math.round(((step + 1) / STEPS.length) * 100);
  const blueprintHref = useMemo(
    () => buildBlueprintUrlFromInput(inputs, liveMetrics, currency, usdToInr),
    [inputs, liveMetrics, currency, usdToInr]
  );

  const updateNum = (field: keyof FinancialProfileInput, raw: string) => {
    const val = raw === '' ? 0 : Math.max(0, Number(raw));
    setInputs((prev) => {
      const next = { ...prev, [field]: Number.isFinite(val) ? val : 0 };
      onProfileChange?.(next);
      return next;
    });
  };

  const generateReport = async () => {
    setGenerating(true);
    setIsSaved(false);
    const clean = sanitizeFinancialInput(inputs);
    const now = new Date().toISOString();
    const id = `plan-${Date.now()}`;
    const title = `My Wealth Plan · ${new Date().toLocaleDateString('en-IN', {
      month: 'short',
      year: 'numeric',
    })}`;

    try {
      const resp = await fetch('/api/wealth-plan/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ inputs: clean }),
      });

      if (resp.ok) {
        const data = (await resp.json()) as {
          ok?: boolean;
          sourceMode?: 'gemini' | 'deterministic-fallback';
          inputs?: FinancialProfileInput;
          metrics?: ReturnType<typeof calculateFinancialMetrics>;
          sections?: ReturnType<typeof buildDeterministicWealthReport>;
        };
        if (data.ok && data.metrics && data.sections) {
          try {
            const gtagFn = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
            if (typeof gtagFn === 'function') {
              gtagFn('event', 'wealth_plan_generated', {
                currency,
                source_mode: data.sourceMode || 'deterministic-fallback',
              });
            }
          } catch {
            // Ignore analytics failures
          }
          setReport({
            id,
            title,
            inputs: data.inputs || clean,
            metrics: data.metrics,
            sections: data.sections,
            sourceMode: data.sourceMode || 'deterministic-fallback',
            createdAt: now,
            updatedAt: now,
          });
          setGenerating(false);
          if (embedded) {
            document.getElementById('my-wealth-plan-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
          return;
        }
      }
    } catch {
      // Deterministic client-side fallback guarantees uninterrupted report generation
    }

    const metrics = calculateFinancialMetrics(clean);
    const sections = buildDeterministicWealthReport(clean, metrics);
    setReport({
      id,
      title,
      inputs: clean,
      metrics,
      sections,
      sourceMode: 'deterministic-fallback',
      createdAt: now,
      updatedAt: now,
    });
    setGenerating(false);
    if (embedded) {
      document.getElementById('my-wealth-plan-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSaveCurrentReport = async () => {
    if (!report) return;
    setSaving(true);
    try {
      await onSaveReport(report, inputs);
      setIsSaved(true);
    } finally {
      setSaving(false);
    }
  };

  if (report) {
    return (
      <section className={embedded ? 'pt-2' : 'max-w-7xl mx-auto px-4 sm:px-6 py-8'}>
        <WealthReportView
          report={report}
          currency={currency}
          usdToInr={usdToInr}
          eurToUsd={eurToUsd}
          isSaved={isSaved}
          saving={saving}
          onSaveReport={handleSaveCurrentReport}
          onEditInputs={() => setReport(null)}
        />
      </section>
    );
  }

  return (
    <section className={embedded ? 'pt-2' : 'max-w-7xl mx-auto px-4 sm:px-6 py-8'}>
      {/* Header Banner */}
      <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold text-gold mb-1">
            <ShieldCheck className="w-4 h-4" />
            <span>Private &amp; Secure · Never asks for bank logins, PAN, or card numbers</span>
          </div>
          {embedded ? (
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-ink">
              My Wealth Plan Questionnaire
            </h2>
          ) : (
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-ink">
              My Wealth Plan Questionnaire
            </h1>
          )}
          <p className="text-sm text-mutedInk mt-1">
            Complete all 6 quick steps—or leave optional fields blank—and get an instant personalized
            ₹ INR financial plan without creating an account.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              applyPreset({
                ...DEFAULT_FINANCIAL_INPUT,
                monthlyIncomeInr: 12000,
                monthlyFixedExpensesInr: 4500,
                monthlyVariableExpensesInr: 3500,
                cashSavingsInr: 18000,
                investmentsInr: 5000,
                otherAssetsInr: 0,
                totalDebtInr: 0,
                monthlyDebtPaymentsInr: 0,
                primaryGoal: 'Build ₹1 Lakh emergency + skill upskilling fund',
                goalTargetAmountInr: 100000,
                goalTargetMonths: 18,
                incomeStability: 'starting_out',
                dependentsCount: 0,
              })
            }
            className="px-3 py-2 rounded-lg bw-panel text-xs font-semibold text-ink hover:border-gold transition-colors cursor-pointer"
          >
            Student / Starter (₹12k)
          </button>
          <button
            type="button"
            onClick={() => applyPreset(SAMPLE_INDIA_STARTER_INPUT)}
            className="px-3 py-2 rounded-lg bw-panel text-xs font-bold text-gold hover:border-gold transition-colors cursor-pointer"
          >
            Sample Earner (₹1.2L)
          </button>
          <button
            type="button"
            onClick={() => applyPreset(DEFAULT_FINANCIAL_INPUT)}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bw-panel text-xs font-semibold text-mutedInk hover:text-ink cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Progress Bar & Stepper Tabs */}
      <div className="bw-panel rounded-xl p-4 sm:p-5 mb-6">
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="font-bold text-ink">
            Step {step + 1} of {STEPS.length}: {STEPS[step].title}
          </span>
          <span className="font-mono font-bold text-gold">{progressPct}%</span>
        </div>
        <div className="w-full h-2 rounded-sm bg-canvas overflow-hidden mb-4">
          <div
            className="h-full bg-goldBtn transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {STEPS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStep(s.id)}
              className={`text-left px-3 py-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                step === s.id
                  ? 'bg-gold/15 border-gold text-ink font-bold'
                  : step > s.id
                  ? 'bg-canvas border-gold/40 text-gold'
                  : 'bg-canvas border-hairline text-mutedInk hover:text-ink'
              }`}
            >
              <span className="block font-mono text-[10px] opacity-80">STEP 0{s.id + 1}</span>
              <span className="truncate block">{s.title}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: Form Card + Live Calculation Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bw-panel rounded-xl p-6 sm:p-8 shadow-xl">
          <h2 className="font-display text-xl font-extrabold text-ink">{STEPS[step].title}</h2>
          <p className="text-sm text-mutedInk mb-6">{STEPS[step].subtitle}</p>

          {step === 0 && (
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-bold text-ink mb-1.5">
                  Monthly Take-Home Income (₹ INR)
                </label>
                <input
                  type="number"
                  min={0}
                  value={inputs.monthlyIncomeInr || ''}
                  onChange={(e) => updateNum('monthlyIncomeInr', e.target.value)}
                  className="w-full rounded-lg bw-input px-3.5 py-2.5 text-base font-mono font-semibold"
                  placeholder="e.g. 85000"
                />
                <p className="text-xs text-mutedInk mt-1">
                  Net post-tax salary or average monthly freelance/business income.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-ink mb-1.5">
                    Monthly Fixed Living Expenses (₹ INR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={inputs.monthlyFixedExpensesInr || ''}
                    onChange={(e) => updateNum('monthlyFixedExpensesInr', e.target.value)}
                    className="w-full rounded-lg bw-input px-3.5 py-2.5 text-base font-mono font-semibold"
                    placeholder="Rent, groceries, utilities"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-ink mb-1.5">
                    Monthly Lifestyle &amp; Variable Spending (₹ INR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={inputs.monthlyVariableExpensesInr || ''}
                    onChange={(e) => updateNum('monthlyVariableExpensesInr', e.target.value)}
                    className="w-full rounded-lg bw-input px-3.5 py-2.5 text-base font-mono font-semibold"
                    placeholder="Dining, travel, shopping"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-ink mb-1.5">
                    Liquid Cash &amp; Bank Savings (₹ INR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={inputs.cashSavingsInr || ''}
                    onChange={(e) => updateNum('cashSavingsInr', e.target.value)}
                    className="w-full rounded-lg bw-input px-3.5 py-2.5 text-base font-mono font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-ink mb-1.5">
                    Existing Investments (₹ INR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={inputs.investmentsInr || ''}
                    onChange={(e) => updateNum('investmentsInr', e.target.value)}
                    className="w-full rounded-lg bw-input px-3.5 py-2.5 text-base font-mono font-semibold"
                  />
                  <p className="text-xs text-mutedInk mt-1">Mutual funds, PPF, EPF, stocks, bonds.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-ink mb-1.5">
                    Real Estate / Property Value (Optional, ₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={inputs.propertyAssetsInr || ''}
                    onChange={(e) => updateNum('propertyAssetsInr', e.target.value)}
                    className="w-full rounded-lg bw-input px-3.5 py-2.5 text-base font-mono font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-ink mb-1.5">
                    Gold / Other Assets (Optional, ₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={inputs.otherAssetsInr || ''}
                    onChange={(e) => updateNum('otherAssetsInr', e.target.value)}
                    className="w-full rounded-lg bw-input px-3.5 py-2.5 text-base font-mono font-semibold"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-bold text-ink mb-1.5">
                  Total Remaining Loans &amp; Debt (₹ INR)
                </label>
                <input
                  type="number"
                  min={0}
                  value={inputs.totalDebtInr || ''}
                  onChange={(e) => updateNum('totalDebtInr', e.target.value)}
                  className="w-full rounded-lg bw-input px-3.5 py-2.5 text-base font-mono font-semibold"
                  placeholder="0 if debt free"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-ink mb-1.5">
                    Monthly Debt / EMI Payments (₹ INR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={inputs.monthlyDebtPaymentsInr || ''}
                    onChange={(e) => updateNum('monthlyDebtPaymentsInr', e.target.value)}
                    className="w-full rounded-lg bw-input px-3.5 py-2.5 text-base font-mono font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-ink mb-1.5">
                    Average Interest Rate (% p.a., Optional)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step="0.5"
                    value={inputs.avgDebtInterestPct || ''}
                    onChange={(e) => updateNum('avgDebtInterestPct', e.target.value)}
                    className="w-full rounded-lg bw-input px-3.5 py-2.5 text-base font-mono font-semibold"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-bold text-ink mb-1.5">
                  Primary Financial Goal
                </label>
                <input
                  type="text"
                  maxLength={200}
                  value={inputs.primaryGoal}
                  onChange={(e) => setInputs((p) => ({ ...p, primaryGoal: e.target.value }))}
                  className="w-full rounded-lg bw-input px-3.5 py-2.5 text-sm"
                  placeholder="e.g. Build ₹15 Lakh emergency + down-payment fund"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-ink mb-1.5">
                    Target Goal Amount (₹ INR, Optional)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={inputs.goalTargetAmountInr || ''}
                    onChange={(e) => updateNum('goalTargetAmountInr', e.target.value)}
                    className="w-full rounded-lg bw-input px-3.5 py-2.5 text-base font-mono font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-ink mb-1.5">
                    Desired Timeline (Months)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={600}
                    value={inputs.goalTargetMonths || ''}
                    onChange={(e) => updateNum('goalTargetMonths', e.target.value)}
                    className="w-full rounded-lg bw-input px-3.5 py-2.5 text-base font-mono font-semibold"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-bold text-ink mb-1.5">
                  Education or Background (Optional)
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={inputs.educationLevel}
                  onChange={(e) => setInputs((p) => ({ ...p, educationLevel: e.target.value }))}
                  className="w-full rounded-lg bw-input px-3.5 py-2.5 text-sm"
                  placeholder="e.g. B.Com, B.Tech, Self-taught designer"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-ink mb-1.5">
                  Top Current Skills (Optional)
                </label>
                <input
                  type="text"
                  maxLength={300}
                  value={inputs.primarySkills}
                  onChange={(e) => setInputs((p) => ({ ...p, primarySkills: e.target.value }))}
                  className="w-full rounded-lg bw-input px-3.5 py-2.5 text-sm"
                  placeholder="e.g. Sales, Excel, React, Operations, Digital Marketing"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-ink mb-1.5">
                  Next Career or Business Opportunity You’re Exploring (Optional)
                </label>
                <input
                  type="text"
                  maxLength={300}
                  value={inputs.careerOpportunity}
                  onChange={(e) => setInputs((p) => ({ ...p, careerOpportunity: e.target.value }))}
                  className="w-full rounded-lg bw-input px-3.5 py-2.5 text-sm"
                  placeholder="e.g. Promotion prep, freelance consulting, small D2C venture"
                />
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-bold text-ink mb-2">
                  Income Stability
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {(
                    [
                      ['stable', 'Stable Salaried'],
                      ['variable', 'Variable / Commission'],
                      ['freelance', 'Freelance / Business'],
                      ['starting_out', 'Student / Starting Out'],
                    ] as Array<[IncomeStability, string]>
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setInputs((p) => ({ ...p, incomeStability: val }))}
                      className={`px-3.5 py-2.5 rounded-lg border text-left text-sm font-semibold cursor-pointer transition-colors ${
                        inputs.incomeStability === val
                          ? 'bg-gold/15 border-gold text-ink'
                          : 'bg-canvas border-hairline text-mutedInk hover:text-ink'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-ink mb-1.5">
                  Financial Dependents (Parents, Spouse, Children)
                </label>
                <input
                  type="number"
                  min={0}
                  max={30}
                  value={inputs.dependentsCount}
                  onChange={(e) => updateNum('dependentsCount', e.target.value)}
                  className="w-full rounded-lg bw-input px-3.5 py-2.5 text-base font-mono font-semibold"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-ink mb-1.5">
                  Additional Context or Upcoming Milestone (Optional)
                </label>
                <textarea
                  rows={3}
                  maxLength={1000}
                  value={inputs.notes}
                  onChange={(e) => setInputs((p) => ({ ...p, notes: e.target.value }))}
                  className="w-full rounded-lg bw-input px-3.5 py-2.5 text-sm"
                  placeholder="Optional: planning family expenses, education, relocation..."
                />
              </div>
            </div>
          )}

          {/* Footer Navigation */}
          <div className="mt-8 pt-5 border-t border-hairline flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-hairline bg-canvas text-sm font-semibold text-ink hover:border-gold disabled:opacity-40 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>

            <div className="flex items-center gap-2">
              {step < STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-goldBtn text-goldInk text-sm font-extrabold hover:brightness-105 cursor-pointer"
                >
                  <span>Next Step</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={generating}
                  onClick={generateReport}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-goldBtn text-goldInk text-sm font-extrabold hover:brightness-105 transition cursor-pointer disabled:opacity-60"
                >
                  {generating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Building Your Plan...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Generate My Wealth Plan</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Live Calculation Preview Sidebar + Direct Wealth Blueprint Link */}
        <aside className="lg:col-span-4 bw-panel rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-hairline pb-3">
            <h3 className="text-sm font-extrabold text-ink uppercase tracking-wider">
              Live Snapshot ({currency})
            </h3>
            <span className="text-[11px] font-mono font-bold text-gold">Instant Math</span>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-mutedInk">Monthly Surplus</span>
              <span
                className={`font-mono font-bold tabular-nums ${
                  liveMetrics.monthlyDisposableCashFlowInr >= 0 ? 'text-gainGreen' : 'text-lossRed'
                }`}
              >
                {fmt(liveMetrics.monthlyDisposableCashFlowInr)}
              </span>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-mutedInk">Savings Rate</span>
              <span className="font-mono font-bold tabular-nums text-ink">
                {liveMetrics.savingsRatePct}%
              </span>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-mutedInk">Estimated Net Worth</span>
              <span className="font-mono font-bold tabular-nums text-ink">
                {fmt(liveMetrics.estimatedNetWorthInr, true)}
              </span>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-mutedInk">Debt-to-Income Ratio</span>
              <span className="font-mono font-bold tabular-nums text-ink">
                {liveMetrics.debtToIncomePct}%
              </span>
            </div>

            {liveMetrics.cashRunwayMonths !== null && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-lossRed font-semibold">Cash Deficit Runway</span>
                <span className="font-mono font-bold tabular-nums text-lossRed">
                  ~{liveMetrics.cashRunwayMonths} mo
                </span>
              </div>
            )}

            <div className="pt-2">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-mutedInk">Emergency Buffer Progress</span>
                <span className="font-mono font-bold text-gold">
                  {liveMetrics.emergencyFundMonthsCovered} / {liveMetrics.emergencyFundTargetMonths} mo
                </span>
              </div>
              <div className="w-full h-2 rounded-sm bg-canvas overflow-hidden">
                <div
                  className="h-full bg-goldBtn"
                  style={{ width: `${Math.min(100, liveMetrics.emergencyFundProgressPct)}%` }}
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-hairline space-y-2 text-xs text-mutedInk">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-gold shrink-0 mt-0.5" />
              <span>7 personalized sections covering risks, skills &amp; 30/90-day steps.</span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-gold shrink-0 mt-0.5" />
              <span>No account needed to generate, export JSON, or print PDF.</span>
            </div>
          </div>

          <button
            type="button"
            disabled={generating}
            onClick={generateReport}
            className="w-full py-2.5 rounded-lg bg-goldBtn text-goldInk font-extrabold text-xs hover:brightness-105 transition cursor-pointer"
          >
            {generating ? 'Analyzing...' : 'Generate Report Now →'}
          </button>

          <a
            href={blueprintHref}
            className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border border-hairline bg-canvas text-ink font-bold text-xs hover:border-gold transition-colors"
          >
            <Calculator className="w-3.5 h-3.5 text-gold" />
            <span>Open Connected Wealth Blueprint →</span>
          </a>
        </aside>
      </div>
    </section>
  );
};
