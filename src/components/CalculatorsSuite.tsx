import React, { useMemo, useState } from 'react';
import { Calculator, PiggyBank, Scale, ShieldAlert, TrendingUp } from 'lucide-react';
import { formatDisplayCurrencyFromInr, formatInr } from '../lib/financialEngine';
import type { CurrencyCode } from '../types/wealth';

interface CalculatorsSuiteProps {
  currency: CurrencyCode;
  usdToInr: number;
  eurToUsd: number;
}

type CalcTab = 'net-worth' | 'savings' | 'compound' | 'debt';

interface DebtItem {
  id: string;
  name: string;
  balance: number;
  apr: number;
  minPayment: number;
}

function simulateDebtSchedule(
  debtsInput: DebtItem[],
  extraMonthly: number,
  strategy: 'avalanche' | 'snowball'
) {
  const debts = debtsInput
    .filter((d) => d.balance > 0 && d.minPayment > 0)
    .map((d) => ({ ...d }));
  if (debts.length === 0) return { months: 0, totalInterest: 0 };

  let months = 0;
  let totalInterest = 0;

  while (debts.some((d) => d.balance > 0.5) && months < 480) {
    months++;
    let freedBudget = extraMonthly;

    // Sort active debts based on strategy
    const ordered = [...debts].filter((d) => d.balance > 0.5);
    ordered.sort((a, b) =>
      strategy === 'avalanche' ? b.apr - a.apr : a.balance - b.balance
    );

    // Apply monthly interest + minimum payments
    for (const d of debts) {
      if (d.balance <= 0.5) {
        freedBudget += d.minPayment;
        continue;
      }
      const monthlyInterest = (d.balance * (d.apr / 100)) / 12;
      totalInterest += monthlyInterest;
      d.balance += monthlyInterest;
      const pay = Math.min(d.balance, d.minPayment);
      d.balance -= pay;
      if (d.minPayment > pay) freedBudget += d.minPayment - pay;
    }

    // Direct extra cash toward priority target
    for (const target of ordered) {
      if (freedBudget <= 0) break;
      const realDebt = debts.find((d) => d.id === target.id)!;
      if (realDebt.balance <= 0.5) continue;
      const extraPay = Math.min(realDebt.balance, freedBudget);
      realDebt.balance -= extraPay;
      freedBudget -= extraPay;
    }
  }

  return { months, totalInterest: Math.round(totalInterest) };
}

export const CalculatorsSuite: React.FC<CalculatorsSuiteProps> = ({
  currency,
  usdToInr,
  eurToUsd,
}) => {
  const [tab, setTab] = useState<CalcTab>('compound');
  const fmt = (valInr: number, compact = false) =>
    formatDisplayCurrencyFromInr(valInr, currency, usdToInr, eurToUsd, compact);

  // 1. Net Worth State
  const [cashInr, setCashInr] = useState(250000);
  const [investmentsInr, setInvestmentsInr] = useState(550000);
  const [propertyInr, setPropertyInr] = useState(0);
  const [loansInr, setLoansInr] = useState(180000);
  const netWorthResult = cashInr + investmentsInr + propertyInr - loansInr;

  // 2. Savings & Emergency Fund State
  const [monthlyEssentials, setMonthlyEssentials] = useState(42000);
  const [targetMonths, setTargetMonths] = useState(6);
  const [currentEmergencyCash, setCurrentEmergencyCash] = useState(110000);
  const [monthlySaveAmount, setMonthlySaveAmount] = useState(18000);
  const emergencyGoal = monthlyEssentials * targetMonths;
  const remainingEmergency = Math.max(0, emergencyGoal - currentEmergencyCash);
  const monthsToEmergencyGoal =
    monthlySaveAmount > 0 ? Math.ceil(remainingEmergency / monthlySaveAmount) : null;

  // 3. Compound Growth & Monthly SIP State
  const [initialLumpInr, setInitialLumpInr] = useState(100000);
  const [monthlySipInr, setMonthlySipInr] = useState(15000);
  const [annualRatePct, setAnnualRatePct] = useState(10);
  const [yearsHorizon, setYearsHorizon] = useState(10);

  const compoundSeries = useMemo(() => {
    const rows: Array<{ year: number; contributed: number; totalValue: number }> = [];
    let balance = initialLumpInr;
    let contributed = initialLumpInr;
    const r = annualRatePct / 100 / 12;
    for (let y = 1; y <= yearsHorizon; y++) {
      for (let m = 0; m < 12; m++) {
        balance = balance * (1 + r) + monthlySipInr;
        contributed += monthlySipInr;
      }
      rows.push({
        year: y,
        contributed: Math.round(contributed),
        totalValue: Math.round(balance),
      });
    }
    return rows;
  }, [initialLumpInr, monthlySipInr, annualRatePct, yearsHorizon]);

  const finalCompound = compoundSeries[compoundSeries.length - 1] || {
    contributed: initialLumpInr,
    totalValue: initialLumpInr,
  };

  // 4. Debt Repayment State
  const [debts, setDebts] = useState<DebtItem[]>([
    { id: 'd1', name: 'Credit Card Balance', balance: 65000, apr: 32, minPayment: 4500 },
    { id: 'd2', name: 'Personal Loan', balance: 210000, apr: 13.5, minPayment: 7500 },
    { id: 'd3', name: 'Two-Wheeler Loan', balance: 55000, apr: 10.5, minPayment: 3000 },
  ]);
  const [extraDebtBudget, setExtraDebtBudget] = useState(5000);

  const avalancheResult = useMemo(
    () => simulateDebtSchedule(debts, extraDebtBudget, 'avalanche'),
    [debts, extraDebtBudget]
  );
  const snowballResult = useMemo(
    () => simulateDebtSchedule(debts, extraDebtBudget, 'snowball'),
    [debts, extraDebtBudget]
  );

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <span className="text-xs font-mono text-emerald-400 uppercase tracking-wider">
          Interactive Financial Tools (₹ INR Default)
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
          Personal Wealth &amp; Compounding Calculators
        </h1>
        <p className="text-sm text-slate-300 mt-1">
          Model your net worth, emergency savings runway, monthly SIP compounding, and debt-payoff
          schedule transparently.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['compound', 'Compound Growth & SIP', TrendingUp],
            ['net-worth', 'Net Worth', Scale],
            ['savings', 'Emergency Savings', PiggyBank],
            ['debt', 'Debt Repayment', Calculator],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
              tab === id
                ? 'bg-emerald-400 text-[#06281e]'
                : 'bg-[#0c1729] border border-slate-700 text-slate-300 hover:text-white'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Calculator Panels */}
      {tab === 'net-worth' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white text-slate-900 rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-[#08101e]">Assets &amp; Liabilities (₹ INR)</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Cash &amp; Bank Balances (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={cashInr}
                  onChange={(e) => setCashInr(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono font-semibold"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Investments (MF/Stocks/EPF, ₹)</label>
                <input
                  type="number"
                  min={0}
                  value={investmentsInr}
                  onChange={(e) => setInvestmentsInr(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono font-semibold"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Property / Gold / Other (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={propertyInr}
                  onChange={(e) => setPropertyInr(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono font-semibold"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Total Outstanding Debt (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={loansInr}
                  onChange={(e) => setLoansInr(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono font-semibold"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#0c1729] border border-emerald-400/30 rounded-xl p-6 flex flex-col justify-center">
            <span className="text-xs font-mono text-emerald-400 uppercase">Estimated Net Worth</span>
            <p className="text-3xl font-mono font-extrabold text-white mt-1 tabular-nums">
              {fmt(netWorthResult, true)}
            </p>
            <div className="mt-4 pt-4 border-t border-slate-800 space-y-2 text-xs text-slate-300">
              <div className="flex justify-between">
                <span>Total Assets:</span>
                <span className="font-mono font-bold text-white">
                  {formatInr(cashInr + investmentsInr + propertyInr, true)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Total Liabilities:</span>
                <span className="font-mono font-bold text-rose-400">{formatInr(loansInr, true)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'savings' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white text-slate-900 rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-[#08101e]">Emergency Savings &amp; Target Planner</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Essential Monthly Expenses (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={monthlyEssentials}
                  onChange={(e) => setMonthlyEssentials(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono font-semibold"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Target Coverage (Months)</label>
                <input
                  type="number"
                  min={1}
                  max={24}
                  value={targetMonths}
                  onChange={(e) => setTargetMonths(Math.max(1, Number(e.target.value) || 6))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono font-semibold"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Current Liquid Savings (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={currentEmergencyCash}
                  onChange={(e) => setCurrentEmergencyCash(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono font-semibold"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Monthly Amount You Can Save (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={monthlySaveAmount}
                  onChange={(e) => setMonthlySaveAmount(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono font-semibold"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#0c1729] border border-emerald-400/30 rounded-xl p-6 space-y-4">
            <div>
              <span className="text-xs font-mono text-emerald-400 uppercase">Target Reserve</span>
              <p className="text-3xl font-mono font-extrabold text-white mt-1 tabular-nums">
                {fmt(emergencyGoal, true)}
              </p>
            </div>
            <div className="text-xs text-slate-300 space-y-2 pt-3 border-t border-slate-800">
              <div className="flex justify-between">
                <span>Remaining to Save:</span>
                <span className="font-mono font-bold text-white">{formatInr(remainingEmergency, true)}</span>
              </div>
              <div className="flex justify-between">
                <span>Months to Full Buffer:</span>
                <span className="font-mono font-bold text-emerald-400">
                  {remainingEmergency === 0
                    ? 'Target Met!'
                    : monthsToEmergencyGoal === null
                    ? 'Set monthly savings > 0'
                    : `${monthsToEmergencyGoal} months`}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'compound' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-white text-slate-900 rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-[#08101e]">
              Illustrative Monthly SIP &amp; Compound Growth
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Starting Lump Sum (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={initialLumpInr}
                  onChange={(e) => setInitialLumpInr(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono font-semibold"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Monthly Contribution / SIP (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={monthlySipInr}
                  onChange={(e) => setMonthlySipInr(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono font-semibold"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Hypothetical Annual Rate ({annualRatePct}% p.a.)
                </label>
                <input
                  type="range"
                  min={4}
                  max={15}
                  step={0.5}
                  value={annualRatePct}
                  onChange={(e) => setAnnualRatePct(Number(e.target.value))}
                  className="w-full accent-emerald-500 mt-2"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Time Horizon ({yearsHorizon} Years)
                </label>
                <input
                  type="range"
                  min={1}
                  max={30}
                  value={yearsHorizon}
                  onChange={(e) => setYearsHorizon(Number(e.target.value))}
                  className="w-full accent-emerald-500 mt-2"
                />
              </div>
            </div>
            <div className="flex items-start gap-2 rounded-lg bg-slate-100 p-3 text-xs text-slate-600">
              <ShieldAlert className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                Mathematical illustration assuming steady compounding at {annualRatePct}% p.a. Real
                market investments fluctuate and returns are never guaranteed.
              </span>
            </div>
          </div>

          <div className="lg:col-span-6 bg-[#0c1729] border border-emerald-400/30 rounded-xl p-6 space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div>
                <span className="text-[11px] text-slate-400 block">Projected Total</span>
                <span className="text-lg sm:text-xl font-mono font-extrabold text-emerald-400 tabular-nums">
                  {fmt(finalCompound.totalValue, true)}
                </span>
              </div>
              <div>
                <span className="text-[11px] text-slate-400 block">Total Invested</span>
                <span className="text-lg sm:text-xl font-mono font-bold text-white tabular-nums">
                  {fmt(finalCompound.contributed, true)}
                </span>
              </div>
              <div>
                <span className="text-[11px] text-slate-400 block">Compounded Gain</span>
                <span className="text-lg sm:text-xl font-mono font-bold text-emerald-300 tabular-nums">
                  {fmt(Math.max(0, finalCompound.totalValue - finalCompound.contributed), true)}
                </span>
              </div>
            </div>

            {/* Clean Bar Trajectory */}
            <div className="pt-3 border-t border-slate-800 space-y-2 max-h-56 overflow-y-auto pr-1">
              {compoundSeries.map((row) => {
                const maxVal = Math.max(1, finalCompound.totalValue);
                const totalPct = Math.round((row.totalValue / maxVal) * 100);
                const contribPct = Math.round((row.contributed / maxVal) * 100);
                return (
                  <div key={row.year} className="text-xs">
                    <div className="flex justify-between font-mono text-slate-400 mb-0.5">
                      <span>Yr {row.year}</span>
                      <span className="text-white">{formatInr(row.totalValue, true)}</span>
                    </div>
                    <div className="w-full h-2 bg-[#08101e] rounded-sm overflow-hidden relative">
                      <div className="h-full bg-emerald-400" style={{ width: `${totalPct}%` }} />
                      <div
                        className="h-full bg-slate-500 absolute top-0 left-0"
                        style={{ width: `${contribPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {tab === 'debt' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white text-slate-900 rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-[#08101e]">
              Debt Repayment Comparison (Avalanche vs. Snowball)
            </h2>
            <div className="space-y-3">
              {debts.map((d, idx) => (
                <div key={d.id} className="grid grid-cols-12 gap-2 items-center bg-slate-50 p-3 rounded-lg border border-slate-200">
                  <input
                    type="text"
                    value={d.name}
                    onChange={(e) => {
                      const next = [...debts];
                      next[idx] = { ...d, name: e.target.value };
                      setDebts(next);
                    }}
                    className="col-span-4 text-xs font-bold border border-slate-300 rounded px-2 py-1.5"
                  />
                  <input
                    type="number"
                    min={0}
                    value={d.balance}
                    onChange={(e) => {
                      const next = [...debts];
                      next[idx] = { ...d, balance: Math.max(0, Number(e.target.value) || 0) };
                      setDebts(next);
                    }}
                    aria-label="Balance"
                    className="col-span-3 text-xs font-mono border border-slate-300 rounded px-2 py-1.5"
                  />
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step="0.5"
                    value={d.apr}
                    onChange={(e) => {
                      const next = [...debts];
                      next[idx] = { ...d, apr: Math.max(0, Number(e.target.value) || 0) };
                      setDebts(next);
                    }}
                    aria-label="APR %"
                    className="col-span-2 text-xs font-mono border border-slate-300 rounded px-2 py-1.5"
                  />
                  <input
                    type="number"
                    min={0}
                    value={d.minPayment}
                    onChange={(e) => {
                      const next = [...debts];
                      next[idx] = { ...d, minPayment: Math.max(0, Number(e.target.value) || 0) };
                      setDebts(next);
                    }}
                    aria-label="Min EMI"
                    className="col-span-3 text-xs font-mono border border-slate-300 rounded px-2 py-1.5"
                  />
                </div>
              ))}
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Extra Monthly Prepayment Above Minimum EMIs (₹ INR)
              </label>
              <input
                type="number"
                min={0}
                value={extraDebtBudget}
                onChange={(e) => setExtraDebtBudget(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono font-semibold"
              />
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#0c1729] border border-slate-800 rounded-xl p-6 space-y-4">
            <div className="rounded-lg bg-[#08101e] border border-emerald-400/40 p-4">
              <span className="text-xs font-mono text-emerald-400 font-bold uppercase">
                Avalanche (Highest Interest Rate First)
              </span>
              <p className="text-2xl font-mono font-extrabold text-white mt-1">
                {avalancheResult.months} months to debt-free
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Total interest paid: {fmt(avalancheResult.totalInterest)}
              </p>
            </div>

            <div className="rounded-lg bg-[#08101e] border border-slate-800 p-4">
              <span className="text-xs font-mono text-slate-300 font-bold uppercase">
                Snowball (Smallest Balance First)
              </span>
              <p className="text-2xl font-mono font-extrabold text-white mt-1">
                {snowballResult.months} months to debt-free
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Total interest paid: {fmt(snowballResult.totalInterest)}
              </p>
            </div>

            {snowballResult.totalInterest > avalancheResult.totalInterest && (
              <p className="text-xs text-emerald-400 font-semibold">
                Avalanche saves you {fmt(snowballResult.totalInterest - avalancheResult.totalInterest)} in
                interest!
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
