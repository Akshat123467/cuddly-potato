import React, { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  CheckCircle2,
  Download,
  FileText,
  Plus,
  RotateCcw,
  Target,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import {
  calculateFinancialMetrics,
  DEFAULT_FINANCIAL_INPUT,
  formatDisplayCurrencyFromInr,
} from '../lib/financialEngine';
import type {
  CurrencyCode,
  FinancialGoalItem,
  FinancialProfileInput,
  WealthPlanReportData,
} from '../types/wealth';
import type { AdvisorViewTab } from './Navbar';
import { WealthReportView } from './WealthReportView';

interface UserDashboardProps {
  savedProfile: FinancialProfileInput | null;
  reports: WealthPlanReportData[];
  goals: FinancialGoalItem[];
  currency: CurrencyCode;
  usdToInr: number;
  eurToUsd: number;
  onNavigateTab: (tab: AdvisorViewTab) => void;
  onSaveGoal: (goal: FinancialGoalItem) => Promise<void>;
  onDeleteGoal: (goalId: string) => Promise<void>;
  onDeleteReport: (reportId: string) => Promise<void>;
  onDeleteAllData: () => Promise<void>;
}

export const UserDashboard: React.FC<UserDashboardProps> = ({
  savedProfile,
  reports,
  goals,
  currency,
  usdToInr,
  eurToUsd,
  onNavigateTab,
  onSaveGoal,
  onDeleteGoal,
  onDeleteReport,
  onDeleteAllData,
}) => {
  const [selectedReport, setSelectedReport] = useState<WealthPlanReportData | null>(null);
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalTarget, setNewGoalTarget] = useState('500000');
  const [newGoalSaved, setNewGoalSaved] = useState('50000');
  const [newGoalMonths, setNewGoalMonths] = useState('24');
  const [confirmWipe, setConfirmWipe] = useState(false);

  const activeInput = savedProfile || DEFAULT_FINANCIAL_INPUT;
  const metrics = calculateFinancialMetrics(activeInput);
  const latestReport = reports[0] || null;
  const fmt = (valInr: number, compact = false) =>
    formatDisplayCurrencyFromInr(valInr, currency, usdToInr, eurToUsd, compact);

  // Smooth real-time wealth & savings accrual counter (starts at 0 and animates smoothly from 0 -> accrued on new session or reset)
  const [sessionStartMs, setSessionStartMs] = useState<number>(() => Date.now());
  const [animTriggerMs, setAnimTriggerMs] = useState<number>(() => performance.now());
  const [displayedAccruedInr, setDisplayedAccruedInr] = useState<number>(0);
  const [sessionSecondsElapsed, setSessionSecondsElapsed] = useState<number>(0);
  const rafRef = useRef<number | null>(null);

  const annualCompoundingRate = 0.11;
  const perSecondWealthGrowthInr = Math.max(
    0.0005,
    (Math.max(0, metrics.monthlyDisposableCashFlowInr) * 12 +
      Math.max(0, activeInput.investmentsInr) * annualCompoundingRate) /
      (365 * 24 * 3600)
  );

  useEffect(() => {
    const animDurationMs = 700;

    const tick = (nowPerf: number) => {
      const elapsedWallSec = Math.max(0, (Date.now() - sessionStartMs) / 1000);
      const targetAccrued = elapsedWallSec * perSecondWealthGrowthInr;
      const animElapsed = Math.max(0, nowPerf - animTriggerMs);
      const t = Math.min(1, animElapsed / animDurationMs);
      const easeOutCubic = 1 - Math.pow(1 - t, 3);

      setDisplayedAccruedInr(targetAccrued * easeOutCubic);
      setSessionSecondsElapsed(Math.floor(elapsedWallSec));
      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [sessionStartMs, animTriggerMs, perSecondWealthGrowthInr]);

  const handleResetSessionCounter = () => {
    setDisplayedAccruedInr(0);
    setSessionStartMs(Date.now());
    setAnimTriggerMs(performance.now());
  };

  const formatExactAccrued = (inrVal: number) => {
    const rateInrPerUnit =
      currency === 'USD' ? usdToInr : currency === 'EUR' ? eurToUsd * usdToInr : 1;
    const sym = currency === 'USD' ? '$' : currency === 'EUR' ? '€' : '₹';
    const val = Math.max(0, inrVal / Math.max(1, rateInrPerUnit));
    if (val < 10) {
      return `+${sym}${val.toFixed(4)}`;
    }
    return `+${sym}${val.toLocaleString(currency === 'INR' ? 'en-IN' : 'en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  if (selectedReport) {
    return (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-4">
        <button
          type="button"
          onClick={() => setSelectedReport(null)}
          className="px-4 py-2 rounded-lg bw-panel text-xs font-semibold text-ink hover:border-gold cursor-pointer"
        >
          ← Back to Personal Dashboard
        </button>
        <WealthReportView
          report={selectedReport}
          currency={currency}
          usdToInr={usdToInr}
          eurToUsd={eurToUsd}
          isSaved
          onEditInputs={() => onNavigateTab('wealth-plan')}
        />
      </section>
    );
  }

  const currSymbol = currency === 'USD' ? '$' : currency === 'EUR' ? '€' : '₹';
  const toInrFromDisplay = (amountInDisplay: number): number => {
    if (currency === 'USD') return Math.round(amountInDisplay * usdToInr);
    if (currency === 'EUR') return Math.round(amountInDisplay * eurToUsd * usdToInr);
    return Math.round(amountInDisplay);
  };
  const quickIncrementInr =
    currency === 'INR' ? 10000 : toInrFromDisplay(100);
  const quickIncrementLabel =
    currency === 'INR' ? '+₹10,000' : currency === 'USD' ? '+$100' : '+€100';

  const triggerGoalCompleteConfetti = () => {
    try {
      const colors = ['#f9c74f', '#FFA500', '#10b981', '#ffffff'];
      confetti({
        particleCount: 75,
        spread: 68,
        origin: { y: 0.65 },
        colors,
        disableForReducedMotion: true,
      });
      window.setTimeout(() => {
        confetti({
          particleCount: 45,
          angle: 60,
          spread: 55,
          origin: { x: 0.15, y: 0.7 },
          colors,
          disableForReducedMotion: true,
        });
        confetti({
          particleCount: 45,
          angle: 120,
          spread: 55,
          origin: { x: 0.85, y: 0.7 },
          colors,
          disableForReducedMotion: true,
        });
      }, 180);
    } catch {
      // Ignore confetti canvas errors in headless environments
    }
  };

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = newGoalTitle.trim();
    const target = toInrFromDisplay(Number(newGoalTarget) || 0);
    const saved = toInrFromDisplay(Math.max(0, Number(newGoalSaved) || 0));
    const months = Math.max(1, Math.min(600, Math.round(Number(newGoalMonths) || 12)));
    if (!cleanTitle || target <= 0) return;

    const isCompleted = saved >= target;
    const now = new Date().toISOString();
    await onSaveGoal({
      id: `goal-${Date.now()}`,
      title: cleanTitle,
      targetAmountInr: target,
      currentSavedInr: saved,
      targetMonths: months,
      priority: 'high',
      status: isCompleted ? 'completed' : 'active',
      createdAt: now,
      updatedAt: now,
    });
    if (isCompleted) {
      triggerGoalCompleteConfetti();
    }
    setNewGoalTitle('');
  };

  const handleMarkGoalComplete = async (goal: FinancialGoalItem) => {
    const wasCompleted = goal.status === 'completed';
    await onSaveGoal({
      ...goal,
      currentSavedInr: Math.max(goal.currentSavedInr, goal.targetAmountInr),
      status: 'completed',
      updatedAt: new Date().toISOString(),
    });
    if (!wasCompleted) {
      triggerGoalCompleteConfetti();
    }
  };

  const handleReopenGoal = async (goal: FinancialGoalItem) => {
    await onSaveGoal({
      ...goal,
      status: 'active',
      updatedAt: new Date().toISOString(),
    });
  };

  const handleIncrementGoalProgress = async (goal: FinancialGoalItem) => {
    const nextSaved = Math.min(goal.targetAmountInr, goal.currentSavedInr + quickIncrementInr);
    const nextCompleted = nextSaved >= goal.targetAmountInr;
    const wasCompleted = goal.status === 'completed';
    await onSaveGoal({
      ...goal,
      currentSavedInr: nextSaved,
      status: nextCompleted ? 'completed' : 'active',
      updatedAt: new Date().toISOString(),
    });
    if (nextCompleted && !wasCompleted) {
      triggerGoalCompleteConfetti();
    }
  };

  const exportDashboardBundle = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      financialProfile: savedProfile,
      metrics,
      goals,
      reports,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `billionairewatch-dashboard-export.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const expenseRatioPct =
    metrics.monthlyIncomeInr > 0
      ? Math.min(100, Math.round((metrics.monthlyLivingExpensesInr / metrics.monthlyIncomeInr) * 100))
      : 0;
  const debtRatioPct =
    metrics.monthlyIncomeInr > 0
      ? Math.min(100, Math.round((activeInput.monthlyDebtPaymentsInr / metrics.monthlyIncomeInr) * 100))
      : 0;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Top Identity & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bw-panel rounded-xl p-6">
        <div>
          <span className="text-xs font-mono font-bold text-gold uppercase tracking-wider">
            Personal Wealth Dashboard
          </span>
          <h1 className="font-display text-2xl font-extrabold text-ink mt-0.5">
            Your Wealth Summary &amp; Goals
          </h1>
          <p className="text-xs text-mutedInk mt-1">
            {savedProfile
              ? 'Saved directly in your browser—track your financial snapshot, goals & reports with zero sign-up.'
              : 'Showing starter baseline until you save a Wealth Plan—all data stays private in your browser.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigateTab('wealth-plan')}
            className="px-4 py-2 rounded-lg bg-goldBtn text-goldInk font-extrabold text-xs hover:brightness-105 cursor-pointer"
          >
            Update Financial Profile
          </button>
          <button
            type="button"
            onClick={exportDashboardBundle}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-canvas border border-hairline text-xs font-semibold text-ink hover:border-gold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export All Data
          </button>
        </div>
      </div>

      {/* Overview KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bw-panel rounded-xl p-5">
          <span className="text-xs text-mutedInk">Estimated Net Worth</span>
          <p className="text-2xl font-mono font-extrabold text-ink tabular-nums mt-1">
            {fmt(metrics.estimatedNetWorthInr, true)}
          </p>
          <span className="text-[11px] text-mutedInk mt-1 block">
            Assets {fmt(metrics.totalAssetsInr, true)} − Debt {fmt(metrics.totalDebtInr, true)}
          </span>
        </div>

        <div className="bw-panel rounded-xl p-5">
          <span className="text-xs text-mutedInk">Monthly Surplus</span>
          <p
            className={`text-2xl font-mono font-extrabold tabular-nums mt-1 ${
              metrics.monthlyDisposableCashFlowInr >= 0 ? 'text-gainGreen' : 'text-lossRed'
            }`}
          >
            {fmt(metrics.monthlyDisposableCashFlowInr)}
          </p>
          <span className="text-[11px] text-mutedInk mt-1 block">
            Savings Rate: {metrics.savingsRatePct}%
          </span>
        </div>

        <div className="bw-panel rounded-xl p-5">
          <span className="text-xs text-mutedInk">Emergency Buffer</span>
          <p className="text-2xl font-mono font-extrabold text-gold tabular-nums mt-1">
            {metrics.emergencyFundMonthsCovered} mo
          </p>
          <span className="text-[11px] text-mutedInk mt-1 block">
            Target: {metrics.emergencyFundTargetMonths} mo ({fmt(metrics.emergencyFundTargetInr, true)})
          </span>
        </div>

        <div className="bw-panel rounded-xl p-5">
          <span className="text-xs text-mutedInk">Financial Health Score</span>
          <p className="text-2xl font-mono font-extrabold text-ink tabular-nums mt-1">
            {metrics.healthScore} / 100
          </p>
          <span className="text-[11px] text-mutedInk mt-1 block">
            Saved Reports: {reports.length}
          </span>
        </div>
      </div>

      {/* Live Real-Time Wealth Accrual Session Counter */}
      <div className="bw-panel rounded-xl p-5 border-gold/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-gold uppercase tracking-wider">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Real-Time Wealth Accrual Session</span>
          </div>
          <div className="flex flex-wrap items-baseline gap-3">
            <span className="text-2xl sm:text-3xl font-mono font-extrabold text-gainGreen tabular-nums">
              {formatExactAccrued(displayedAccruedInr)}
            </span>
            <span className="text-xs font-mono text-mutedInk tabular-nums">
              at your current savings + 11% portfolio compounding pace ({sessionSecondsElapsed}s elapsed)
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleResetSessionCounter}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-gold/50 bg-canvas text-xs font-bold text-gold hover:bg-goldBtn hover:text-goldInk transition cursor-pointer shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset to 0</span>
        </button>
      </div>

      {/* Middle Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bw-panel rounded-xl p-6">
          <h2 className="text-base font-extrabold text-ink mb-4">
            Income, Expense &amp; Debt Progress
          </h2>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1 text-ink">
                <span>Monthly Living Expenses</span>
                <span className="font-mono">
                  {fmt(metrics.monthlyLivingExpensesInr)} ({expenseRatioPct}%)
                </span>
              </div>
              <div className="w-full h-2.5 bg-canvas rounded-sm overflow-hidden">
                <div className="h-full bg-gold" style={{ width: `${expenseRatioPct}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1 text-ink">
                <span>Monthly Debt / EMI Obligations</span>
                <span className="font-mono">
                  {fmt(activeInput.monthlyDebtPaymentsInr)} ({debtRatioPct}%)
                </span>
              </div>
              <div className="w-full h-2.5 bg-canvas rounded-sm overflow-hidden">
                <div className="h-full bg-lossRed" style={{ width: `${debtRatioPct}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1 text-ink">
                <span>Emergency Fund Progress</span>
                <span className="font-mono text-gainGreen">
                  {metrics.emergencyFundProgressPct}% of target
                </span>
              </div>
              <div className="w-full h-2.5 bg-canvas rounded-sm overflow-hidden">
                <div
                  className="h-full bg-gainGreen"
                  style={{ width: `${metrics.emergencyFundProgressPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 bw-panel rounded-xl p-6">
          <h2 className="text-base font-extrabold text-ink mb-3">Recommended Next Actions</h2>
          {latestReport ? (
            <ul className="space-y-2.5 text-sm text-mutedInk">
              {latestReport.sections.actionsNext30Days.map((action, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 rounded-lg bg-canvas border border-hairline p-3"
                >
                  <CheckCircle2 className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                  <span>{action}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-sm text-mutedInk space-y-3">
              <p>Generate and save your first Wealth Plan report to pin your 30-day actions here.</p>
              <button
                type="button"
                onClick={() => onNavigateTab('wealth-plan')}
                className="px-4 py-2 rounded-lg bg-goldBtn text-goldInk text-xs font-extrabold cursor-pointer"
              >
                Create My Wealth Plan →
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Financial Goals Tracker */}
      <div className="bw-panel rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-gold" />
            <h2 className="text-base font-extrabold text-ink">Financial Goals Tracker</h2>
          </div>
          <span className="text-xs text-mutedInk">Track emergency, debt-free, or savings targets</span>
        </div>

        <form onSubmit={handleCreateGoal} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 mb-5">
          <input
            type="text"
            value={newGoalTitle}
            onChange={(e) => setNewGoalTitle(e.target.value)}
            placeholder="Goal title (e.g. 6-Month Emergency Fund)"
            className="sm:col-span-5 rounded-lg bw-input px-3 py-2 text-sm"
          />
          <input
            type="number"
            min={1}
            value={newGoalTarget}
            onChange={(e) => setNewGoalTarget(e.target.value)}
            placeholder={`Target ${currSymbol}`}
            className="sm:col-span-2 rounded-lg bw-input px-3 py-2 text-sm font-mono"
          />
          <input
            type="number"
            min={0}
            value={newGoalSaved}
            onChange={(e) => setNewGoalSaved(e.target.value)}
            placeholder={`Saved ${currSymbol}`}
            className="sm:col-span-2 rounded-lg bw-input px-3 py-2 text-sm font-mono"
          />
          <input
            type="number"
            min={1}
            max={600}
            value={newGoalMonths}
            onChange={(e) => setNewGoalMonths(e.target.value)}
            placeholder="Months"
            className="sm:col-span-1 rounded-lg bw-input px-2.5 py-2 text-sm font-mono"
          />
          <button
            type="submit"
            className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-goldBtn text-goldInk text-xs font-extrabold hover:brightness-105 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Goal
          </button>
        </form>

        {goals.length === 0 ? (
          <p className="text-xs text-mutedInk">No personal goals added yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {goals.map((g) => {
              const pct =
                g.status === 'completed'
                  ? 100
                  : Math.min(100, Math.round((g.currentSavedInr / Math.max(1, g.targetAmountInr)) * 100));
              const isCompleted = g.status === 'completed';
              return (
                <div
                  key={g.id}
                  className={`rounded-lg bg-canvas border p-4 flex flex-col justify-between gap-3 transition-colors ${
                    isCompleted ? 'border-gainGreen/60' : 'border-hairline'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-bold text-ink">{g.title}</p>
                        {isCompleted && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-gainGreen/15 border border-gainGreen/40 text-gainGreen text-[10px] font-extrabold uppercase tracking-wide">
                            <CheckCircle2 className="w-3 h-3" />
                            Completed
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-mono text-mutedInk mt-0.5">
                        {fmt(g.currentSavedInr, true)} / {fmt(g.targetAmountInr, true)} ·{' '}
                        {g.targetMonths} mo target
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteGoal(g.id)}
                      aria-label={`Delete ${g.title}`}
                      className="text-mutedInk hover:text-lossRed p-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono mb-1.5">
                      <span className={`font-bold ${isCompleted ? 'text-gainGreen' : 'text-gold'}`}>
                        {pct}% funded
                      </span>
                      <div className="flex items-center gap-3">
                        {!isCompleted ? (
                          <>
                            <button
                              type="button"
                              onClick={() => handleIncrementGoalProgress(g)}
                              className="text-gold hover:underline cursor-pointer"
                            >
                              {quickIncrementLabel} Progress
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMarkGoalComplete(g)}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-gainGreen/15 border border-gainGreen/40 text-gainGreen font-bold hover:bg-gainGreen/25 cursor-pointer"
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              Mark Complete
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleReopenGoal(g)}
                            className="inline-flex items-center gap-1 text-mutedInk hover:text-ink cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3" />
                            Reopen
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="w-full h-2 rounded-sm bg-surface overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          isCompleted ? 'bg-gainGreen' : 'bg-goldBtn'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Previous Saved Reports */}
      <div className="bw-panel rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <FileText className="w-5 h-5 text-gold" />
          <h2 className="text-base font-extrabold text-ink">Saved Wealth Plan Reports</h2>
        </div>

        {reports.length === 0 ? (
          <p className="text-sm text-mutedInk">
            No saved reports yet. Complete My Wealth Plan and click “Save Plan”.
          </p>
        ) : (
          <div className="space-y-2.5">
            {reports.map((rep) => (
              <div
                key={rep.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg bg-canvas border border-hairline p-4"
              >
                <div>
                  <p className="text-sm font-bold text-ink">{rep.title}</p>
                  <p className="text-xs text-mutedInk mt-0.5 font-mono">
                    {new Date(rep.createdAt).toLocaleString('en-IN')} · Net Worth{' '}
                    {fmt(rep.metrics.estimatedNetWorthInr, true)} · Health Score{' '}
                    {rep.metrics.healthScore}/100
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedReport(rep)}
                    className="px-3.5 py-1.5 rounded-md bg-goldBtn text-goldInk text-xs font-extrabold hover:brightness-105 cursor-pointer"
                  >
                    Open Report
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteReport(rep.id)}
                    aria-label={`Delete ${rep.title}`}
                    className="p-1.5 rounded-md border border-hairline text-mutedInk hover:text-lossRed cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Data Privacy Delete Control */}
      <div className="border border-lossRed/40 bg-lossRed/10 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-ink">Privacy Control · Delete Saved Data</p>
          <p className="text-xs text-mutedInk mt-0.5">
            Permanently remove your saved financial profile, goals, and Wealth Plan reports from this browser.
          </p>
        </div>
        {confirmWipe ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={async () => {
                await onDeleteAllData();
                setConfirmWipe(false);
              }}
              className="px-3.5 py-2 rounded-lg bg-lossRed text-white text-xs font-bold cursor-pointer"
            >
              Confirm Permanent Delete
            </button>
            <button
              type="button"
              onClick={() => setConfirmWipe(false)}
              className="px-3 py-2 rounded-lg border border-hairline text-xs text-ink cursor-pointer"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmWipe(true)}
            className="px-4 py-2 rounded-lg border border-lossRed/60 text-lossRed text-xs font-bold hover:bg-lossRed/15 cursor-pointer"
          >
            Delete My Stored Data
          </button>
        )}
      </div>
    </section>
  );
};
