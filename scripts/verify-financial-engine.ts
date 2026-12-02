import assert from 'node:assert/strict';
import {
  buildDeterministicWealthReport,
  calculateFinancialMetrics,
  DEFAULT_FINANCIAL_INPUT,
  formatInr,
  SAMPLE_INDIA_STARTER_INPUT,
} from '../src/lib/financialEngine';

// Test 1: Default profile cash flow & net worth math
const defaultMetrics = calculateFinancialMetrics(DEFAULT_FINANCIAL_INPUT);
assert.equal(defaultMetrics.monthlyIncomeInr, 85000);
assert.equal(defaultMetrics.monthlyLivingExpensesInr, 52000);
assert.equal(defaultMetrics.monthlyTotalOutflowInr, 61500);
assert.equal(defaultMetrics.monthlyDisposableCashFlowInr, 23500);
assert.equal(defaultMetrics.totalAssetsInr, 585000);
assert.equal(defaultMetrics.estimatedNetWorthInr, 345000);
assert.ok(defaultMetrics.savingsRatePct > 27 && defaultMetrics.savingsRatePct < 28);
assert.ok(defaultMetrics.emergencyFundMonthsCovered > 4);
assert.ok(defaultMetrics.estimatedDebtPayoffMonths !== null && defaultMetrics.estimatedDebtPayoffMonths > 0);

// Test 2: Sample Indian profile deterministic 7-section report
const sampleMetrics = calculateFinancialMetrics(SAMPLE_INDIA_STARTER_INPUT);
const report = buildDeterministicWealthReport(SAMPLE_INDIA_STARTER_INPUT, sampleMetrics);
assert.ok(report.executiveSummary.includes('₹'));
assert.ok(report.strengths.length >= 2);
assert.ok(report.actionsNext30Days.length >= 3);
assert.ok(report.actionsNext90Days.length >= 3);
assert.ok(report.personalizedWealthPrinciples.length >= 3);
assert.ok(report.assumptionsAndDisclaimer.toLowerCase().includes('educational'));

// Test 3: INR Lakhs / Crores compact formatter
assert.equal(formatInr(250000, true), '₹2.50 L');
assert.equal(formatInr(15000000, true), '₹1.50 Cr');

// Test 4: Student / living at home (fixed = 0, debt = 0, variable = 3000) must NOT divide cash by ₹1
const studentMetrics = calculateFinancialMetrics({
  ...DEFAULT_FINANCIAL_INPUT,
  monthlyIncomeInr: 4000,
  monthlyFixedExpensesInr: 0,
  monthlyVariableExpensesInr: 3000,
  cashSavingsInr: 15000,
  investmentsInr: 0,
  otherAssetsInr: 0,
  totalDebtInr: 0,
  monthlyDebtPaymentsInr: 0,
  dependentsCount: 0,
});
assert.equal(studentMetrics.emergencyFundMonthsCovered, 5);
assert.equal(studentMetrics.cashRunwayMonths, null);

// Test 5: High-APR credit card debt where EMI barely covers interest must NOT show 0 remaining debt at Year 5
const highAprMetrics = calculateFinancialMetrics({
  ...DEFAULT_FINANCIAL_INPUT,
  monthlyIncomeInr: 70000,
  monthlyFixedExpensesInr: 30000,
  monthlyVariableExpensesInr: 15000,
  cashSavingsInr: 30000,
  investmentsInr: 0,
  propertyAssetsInr: 0,
  otherAssetsInr: 0,
  totalDebtInr: 600000,
  monthlyDebtPaymentsInr: 13000, // 24% APR on 6L = ₹12,000 interest/month; pays only ~₹1k principal initially
  avgDebtInterestPct: 24,
});
assert.ok(
  highAprMetrics.fiveYearProjectedNetWorthConservativeInr < 500000,
  '5-yr net worth must reflect unamortized high-APR debt principal'
);

// Test 6: Break-even zero-surplus budget must NOT tell user to transfer ₹1,000 on salary day
const zeroSurplusInput = {
  ...DEFAULT_FINANCIAL_INPUT,
  monthlyIncomeInr: 50000,
  monthlyFixedExpensesInr: 30000,
  monthlyVariableExpensesInr: 20000,
  monthlyDebtPaymentsInr: 0,
  totalDebtInr: 0,
  goalTargetMonths: 72,
};
const zeroSurplusMetrics = calculateFinancialMetrics(zeroSurplusInput);
assert.equal(zeroSurplusMetrics.monthlyDisposableCashFlowInr, 0);
const zeroSurplusReport = buildDeterministicWealthReport(zeroSurplusInput, zeroSurplusMetrics);
assert.ok(!zeroSurplusReport.actionsNext30Days[0].includes('Automate a separate transfer'));
assert.ok(zeroSurplusReport.longTermFinancialGoals.toLowerCase().includes('inflation'));

// Test 7: Deficit cash runway check
const deficitMetrics = calculateFinancialMetrics({
  ...DEFAULT_FINANCIAL_INPUT,
  monthlyIncomeInr: 0,
  monthlyFixedExpensesInr: 25000,
  monthlyVariableExpensesInr: 5000,
  monthlyDebtPaymentsInr: 0,
  cashSavingsInr: 150000,
  investmentsInr: 0,
});
assert.equal(deficitMetrics.monthlyDisposableCashFlowInr, -30000);
assert.equal(deficitMetrics.cashRunwayMonths, 5);

console.log('ALL FINANCIAL ENGINE UNIT TESTS PASSED');
