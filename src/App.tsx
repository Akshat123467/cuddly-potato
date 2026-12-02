import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  ChevronDown,
  LayoutDashboard,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { AdPlacementSlot } from './components/AdPlacementSlot';
import { AdvisorHeroCard } from './components/AdvisorHeroCard';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { buildBlueprintUrlFromInput, MyWealthPlanWizard } from './components/MyWealthPlanWizard';
import { Navbar, type AdvisorViewTab } from './components/Navbar';
import { UserDashboard } from './components/UserDashboard';
import { RESEARCH_ARTICLES } from './data/researchArticles';
import {
  calculateFinancialMetrics,
  DEFAULT_FINANCIAL_INPUT,
  formatInr,
  sanitizeFinancialInput,
} from './lib/financialEngine';
import type {
  BillionaireRecord,
  BillionairesIndexResponse,
  CurrencyCode,
  FinancialGoalItem,
  FinancialProfileInput,
  WealthPlanReportData,
} from './types/wealth';

const ADVISOR_FAQS = [
  {
    q: 'Is BillionaireWatch Personal Financial Advisor free with no account or PAN required?',
    a: 'Yes. You can answer the 6-step My Wealth Plan questionnaire, calculate your ₹ INR cash flow, debt payoff pace, and 30/90-day action plan, and export JSON or print PDF 100% free without signing up or sharing bank logins, Aadhaar, or PAN.',
  },
  {
    q: 'How does Personal Financial Advisor connect with the Wealth Blueprint Calculator?',
    a: 'Your monthly income, savings rate, and existing cash reserve sync bidirectionally via URL parameters between Personal Advisor (/advisor) and the separate Wealth Blueprint Compounding Simulator (/tools/wealth-blueprint.html), letting you plan monthly cash flow first and model 10–30 year inflation-adjusted compounding next.',
  },
  {
    q: 'Are the INR cash-flow, net worth, and EMI calculations exact?',
    a: 'Yes. Every rupee calculation—disposable cash flow, savings rate percentage, net worth, debt-to-income ratio, emergency buffer months, and debt payoff timeline—is computed by a deterministic TypeScript engine first, and plain-language explanations never invent unsupported numbers.',
  },
  {
    q: 'Does BillionaireWatch promise stock returns or give regulated investment advice?',
    a: 'No. BillionaireWatch is an educational financial planning platform. All projections clearly state assumptions and risks, and billionaire wealth principles are framed as timeless financial discipline lessons rather than stock tips.',
  },
];

function isAdvisorPathname(pathname: string): boolean {
  const normalized = pathname.toLowerCase().replace(/\/+$/, '') || '/';
  return (
    normalized === '/advisor' ||
    normalized === '/advisor.html' ||
    normalized === '/personal-financial-advisor' ||
    normalized === '/my-wealth-plan'
  );
}

function readInitialTheme(): 'dark' | 'light' {
  try {
    const saved = localStorage.getItem('bw_theme') || localStorage.getItem('theme');
    return saved === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

function parseQueryPrefill(search: string, usdToInr: number): {
  currency?: CurrencyCode;
  prefill?: FinancialProfileInput;
  fromBlueprint: boolean;
} {
  if (!search) return { fromBlueprint: false };
  const params = new URLSearchParams(search);
  const rawIncome = Number(params.get('income'));
  const rawStarting = Number(params.get('starting'));
  const rawInvest = Number(params.get('invest'));
  const rawRate = Number(params.get('rate'));
  const rawYears = Number(params.get('years'));
  const rawCurr = (params.get('currency') || '').toUpperCase();

  const hasNumbers =
    (Number.isFinite(rawIncome) && rawIncome > 0) ||
    (Number.isFinite(rawStarting) && rawStarting > 0) ||
    (Number.isFinite(rawInvest) && rawInvest > 0);

  if (!hasNumbers) {
    return {
      currency: rawCurr === 'USD' || rawCurr === 'EUR' || rawCurr === 'INR' ? rawCurr : undefined,
      fromBlueprint: false,
    };
  }

  const mult = rawCurr === 'USD' ? usdToInr : 1;
  const incomeInr =
    Number.isFinite(rawIncome) && rawIncome > 0
      ? Math.round(rawIncome * mult)
      : DEFAULT_FINANCIAL_INPUT.monthlyIncomeInr;
  const savingsPct =
    Number.isFinite(rawRate) && rawRate > 0 && rawRate < 95 ? rawRate / 100 : 0.25;
  const plannedInvestInr =
    Number.isFinite(rawInvest) && rawInvest > 0
      ? Math.round(rawInvest * mult)
      : Math.round(incomeInr * savingsPct);
  const remainingSpending = Math.max(0, incomeInr - plannedInvestInr);
  const fixedInr = Math.round(remainingSpending * 0.65);
  const variableInr = Math.max(0, remainingSpending - fixedInr);
  const startingInr =
    Number.isFinite(rawStarting) && rawStarting >= 0
      ? Math.round(rawStarting * mult)
      : DEFAULT_FINANCIAL_INPUT.cashSavingsInr;
  const months =
    Number.isFinite(rawYears) && rawYears > 0
      ? Math.max(6, Math.min(600, Math.round(rawYears * 12)))
      : DEFAULT_FINANCIAL_INPUT.goalTargetMonths;

  const prefill = sanitizeFinancialInput({
    ...DEFAULT_FINANCIAL_INPUT,
    monthlyIncomeInr: incomeInr,
    monthlyFixedExpensesInr: fixedInr,
    monthlyVariableExpensesInr: variableInr,
    cashSavingsInr: Math.round(startingInr * 0.4),
    investmentsInr: Math.round(startingInr * 0.6),
    goalTargetMonths: months,
    notes: 'Synced from BillionaireWatch Wealth Blueprint Calculator.',
  });

  return {
    currency: rawCurr === 'USD' || rawCurr === 'EUR' || rawCurr === 'INR' ? rawCurr : 'INR',
    prefill,
    fromBlueprint: true,
  };
}

function applyAdvisorSeoTags() {
  const title = 'Personal Financial Advisor & ₹ INR Wealth Plan (Free)';
  const desc =
    'Ask personal finance questions and build a custom ₹ INR wealth plan for SIPs, EMIs, emergency funds & goals—100% free with zero sign-up.';
  const canonicalUrl = 'https://www.billionairewatch.in/advisor';

  document.title = title;

  const setMeta = (attr: 'name' | 'property', key: string, content: string) => {
    let el = document.querySelector(`meta[${attr}="${key}"]`);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };

  setMeta('name', 'description', desc);
  setMeta('property', 'og:title', title);
  setMeta('property', 'og:description', desc);
  setMeta('property', 'og:url', canonicalUrl);
  setMeta('name', 'twitter:title', title);
  setMeta('name', 'twitter:description', desc);

  let canon = document.querySelector('link[rel="canonical"]');
  if (!canon) {
    canon = document.createElement('link');
    canon.setAttribute('rel', 'canonical');
    document.head.appendChild(canon);
  }
  canon.setAttribute('href', canonicalUrl);

  const existingSchema = document.getElementById('bw-advisor-jsonld');
  if (!existingSchema) {
    const script = document.createElement('script');
    script.id = 'bw-advisor-jsonld';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify([
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'BillionaireWatch Personal Financial Advisor — My Wealth Plan',
        url: canonicalUrl,
        applicationCategory: 'FinanceApplication',
        operatingSystem: 'All',
        isAccessibleForFree: true,
        description: desc,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.billionairewatch.in/' },
          { '@type': 'ListItem', position: 2, name: 'Personal Financial Advisor', item: canonicalUrl },
        ],
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: ADVISOR_FAQS.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a },
        })),
      },
    ]);
    document.head.appendChild(script);
  }
}

export function App() {
  const [pathname, setPathname] = useState<string>(() => window.location.pathname);

  useEffect(() => {
    const handlePop = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  const isAdvisorPage = isAdvisorPathname(pathname);

  const [theme, setTheme] = useState<'dark' | 'light'>(readInitialTheme);
  const [currency, setCurrency] = useState<CurrencyCode>('INR');
  const [usdToInr, setUsdToInr] = useState<number>(92.99);
  const [eurToUsd, setEurToUsd] = useState<number>(1.0939);

  const initialQueryParsed = useMemo(() => parseQueryPrefill(window.location.search, 92.99), []);
  const [advisorTab, setAdvisorTab] = useState<AdvisorViewTab>(
    initialQueryParsed.fromBlueprint ? 'wealth-plan' : 'overview'
  );
  const [blueprintPrefill, setBlueprintPrefill] = useState<FinancialProfileInput | null>(
    initialQueryParsed.prefill || null
  );
  const [cameFromBlueprint, setCameFromBlueprint] = useState<boolean>(
    initialQueryParsed.fromBlueprint
  );

  useEffect(() => {
    if (initialQueryParsed.currency) {
      setCurrency(initialQueryParsed.currency);
    }
  }, [initialQueryParsed.currency]);

  // Apply dynamic high-CTR SEO tags whenever viewing /advisor
  useEffect(() => {
    if (isAdvisorPage) {
      applyAdvisorSeoTags();
    }
  }, [isAdvisorPage]);

  // Keep Light/Dark mode synced with /public/live-site/assets/js/theme-toggle.js
  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: 'dark' | 'light' = prev === 'dark' ? 'light' : 'dark';
      const isLight = next === 'light';
      document.documentElement.classList.toggle('theme-light', isLight);
      document.documentElement.setAttribute('data-theme', next);
      try {
        localStorage.setItem('bw_theme', next);
        localStorage.setItem('theme', next);
      } catch {
        // Ignore storage restrictions
      }
      window.dispatchEvent(new CustomEvent('bw-theme-change', { detail: { theme: next } }));
      return next;
    });
  }, []);

  const LOCAL_PROFILE_KEY = 'bw_local_profile_v1';
  const LOCAL_REPORTS_KEY = 'bw_local_reports_v1';
  const LOCAL_GOALS_KEY = 'bw_local_goals_v1';
  const LOCAL_CURRENCY_KEY = 'bw_currency_v1';

  const [savedProfile, setSavedProfile] = useState<FinancialProfileInput | null>(() => {
    try {
      const raw = localStorage.getItem(LOCAL_PROFILE_KEY);
      return raw ? sanitizeFinancialInput(JSON.parse(raw)) : null;
    } catch {
      return null;
    }
  });
  const [draftProfile, setDraftProfile] = useState<FinancialProfileInput | null>(null);
  const [reports, setReports] = useState<WealthPlanReportData[]>(() => {
    try {
      const raw = localStorage.getItem(LOCAL_REPORTS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [goals, setGoals] = useState<FinancialGoalItem[]>(() => {
    try {
      const raw = localStorage.getItem(LOCAL_GOALS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  // Billionaires Index Data for Advisor Q&A context
  const [billionaires, setBillionaires] = useState<BillionaireRecord[]>([]);

  // Toast feedback
  const [toast, setToast] = useState<{ text: string; type: 'ok' | 'err' } | null>(null);

  const notify = useCallback((text: string, type: 'ok' | 'err' = 'ok') => {
    setToast({ text, type });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  }, []);

  // Hydrate saved currency preference from browser
  useEffect(() => {
    if (initialQueryParsed.currency) return;
    try {
      const savedCurr = localStorage.getItem(LOCAL_CURRENCY_KEY);
      if (savedCurr === 'INR' || savedCurr === 'USD' || savedCurr === 'EUR') {
        setCurrency(savedCurr);
      }
    } catch {
      // Ignore storage errors
    }
  }, [initialQueryParsed.currency]);

  // Load live exchange rate & billionaire context
  useEffect(() => {
    if (!isAdvisorPage) return;
    let cancelled = false;
    (async () => {
      try {
        const resp = await fetch('/api/billionaires/live');
        if (!resp.ok) return;
        const data = (await resp.json()) as BillionairesIndexResponse;
        if (!cancelled && data.ok) {
          setBillionaires(data.all || []);
          const fxInr = Number(data.meta?.exchangeRateUsdInr || 92.99);
          setUsdToInr(fxInr);
          setEurToUsd(Number(data.meta?.eurToUsd || 1.0939));
        }
      } catch {
        // Non-blocking enrichment
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isAdvisorPage]);

  const handleCurrencyChange = (next: CurrencyCode) => {
    setCurrency(next);
    try {
      localStorage.setItem(LOCAL_CURRENCY_KEY, next);
    } catch {
      // Ignore storage errors
    }
  };

  const handleSaveReport = async (report: WealthPlanReportData, input: FinancialProfileInput) => {
    const cleanInput = sanitizeFinancialInput(input);
    const nextReports = [report, ...reports.filter((r) => r.id !== report.id)].slice(0, 20);
    try {
      localStorage.setItem(LOCAL_PROFILE_KEY, JSON.stringify(cleanInput));
      localStorage.setItem(LOCAL_REPORTS_KEY, JSON.stringify(nextReports));
    } catch {
      // Ignore storage quota warnings
    }
    setSavedProfile(cleanInput);
    setReports(nextReports);
    notify('Your Wealth Plan has been saved to your Dashboard.');
  };

  const handleSaveGoal = async (goal: FinancialGoalItem) => {
    const nextGoals = [goal, ...goals.filter((g) => g.id !== goal.id)];
    try {
      localStorage.setItem(LOCAL_GOALS_KEY, JSON.stringify(nextGoals));
    } catch {
      // Ignore storage errors
    }
    setGoals(nextGoals);
    notify('Financial goal updated.');
  };

  const handleDeleteGoal = async (goalId: string) => {
    const nextGoals = goals.filter((g) => g.id !== goalId);
    try {
      localStorage.setItem(LOCAL_GOALS_KEY, JSON.stringify(nextGoals));
    } catch {
      // Ignore storage errors
    }
    setGoals(nextGoals);
    notify('Goal removed.');
  };

  const handleDeleteReport = async (reportId: string) => {
    const nextReports = reports.filter((r) => r.id !== reportId);
    try {
      localStorage.setItem(LOCAL_REPORTS_KEY, JSON.stringify(nextReports));
    } catch {
      // Ignore storage errors
    }
    setReports(nextReports);
    notify('Report removed.');
  };

  const handleDeleteAllData = async () => {
    try {
      localStorage.removeItem(LOCAL_PROFILE_KEY);
      localStorage.removeItem(LOCAL_REPORTS_KEY);
      localStorage.removeItem(LOCAL_GOALS_KEY);
    } catch {
      // Ignore storage errors
    }
    setSavedProfile(null);
    setReports([]);
    setGoals([]);
    notify('All stored personal data permanently removed from this browser.');
  };

  const customUserProfile = draftProfile || blueprintPrefill || savedProfile || null;
  const activeInputForBlueprint = customUserProfile || DEFAULT_FINANCIAL_INPUT;
  const activeMetricsForBlueprint = useMemo(
    () => calculateFinancialMetrics(activeInputForBlueprint),
    [activeInputForBlueprint]
  );
  const blueprintHref = useMemo(
    () =>
      buildBlueprintUrlFromInput(
        activeInputForBlueprint,
        activeMetricsForBlueprint,
        currency,
        usdToInr
      ),
    [activeInputForBlueprint, activeMetricsForBlueprint, currency, usdToInr]
  );

  // Fallback client-side route when `/` hits React SPA directly
  if (!isAdvisorPage) {
    return (
      <iframe
        src="/live-site/index.html"
        title="BillionaireWatch — Live Billionaire Wealth Tracker"
        className="w-full h-screen border-0 block"
      />
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-canvas text-ink">
        <Navbar
          advisorTab={advisorTab}
          onSelectAdvisorTab={setAdvisorTab}
          blueprintHref={blueprintHref}
          currency={currency}
          onChangeCurrency={handleCurrencyChange}
          theme={theme}
          onToggleTheme={handleToggleTheme}
        />

        {toast && (
          <div className="no-print fixed bottom-5 right-5 z-50 max-w-sm bw-panel rounded-lg px-4 py-3 text-xs font-bold shadow-2xl flex items-center gap-2 border-gold">
            <CheckCircle2
              className={`w-4 h-4 shrink-0 ${
                toast.type === 'ok' ? 'text-gainGreen' : 'text-lossRed'
              }`}
            />
            <span>{toast.text}</span>
          </div>
        )}

        <main className="flex-1">
          {cameFromBlueprint && advisorTab === 'wealth-plan' && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5">
              <div className="bw-panel border-gold/60 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <Calculator className="w-4 h-4 text-gold shrink-0" />
                  <span>
                    <strong className="text-gold">Synced from Wealth Blueprint Calculator:</strong>{' '}
                    Pre-filled {formatInr(activeInputForBlueprint.monthlyIncomeInr)} monthly income &amp;{' '}
                    {formatInr(
                      activeInputForBlueprint.cashSavingsInr +
                        activeInputForBlueprint.investmentsInr
                    )}{' '}
                    starting corpus. Adjust any field or generate your full 7-part Wealth Plan below.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setCameFromBlueprint(false)}
                  className="text-mutedInk hover:text-ink font-semibold cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {advisorTab === 'overview' && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
              {/* Advisor Desk Hero Card */}
              <AdvisorHeroCard
                onStartPlan={() =>
                  document
                    .getElementById('my-wealth-plan-section')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }
                blueprintHref={blueprintHref}
                topBillionaires={billionaires}
                usdToInr={usdToInr}
                currency={currency}
                prefilledInput={customUserProfile}
              />

              {/* Embedded Interactive My Wealth Plan Builder (Synced with Advisor Chat & Blueprint) */}
              <div id="my-wealth-plan-section" className="scroll-mt-24 border-t border-hairline pt-8">
                <MyWealthPlanWizard
                  embedded
                  initialInput={draftProfile || blueprintPrefill || savedProfile}
                  currency={currency}
                  usdToInr={usdToInr}
                  eurToUsd={eurToUsd}
                  onSaveReport={handleSaveReport}
                  onProfileChange={setDraftProfile}
                />
              </div>

              {/* Connected 3-Tool Architecture */}
              <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <button
                  type="button"
                  onClick={() =>
                    document
                      .getElementById('my-wealth-plan-section')
                      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }
                  className="text-left bw-panel rounded-xl p-6 hover:border-gold transition-colors shadow-lg cursor-pointer flex flex-col justify-between gap-4"
                >
                  <div>
                    <span className="w-10 h-10 rounded-lg bg-gold/15 border border-gold/40 text-gold flex items-center justify-center mb-3">
                      <ShieldCheck className="w-5 h-5" />
                    </span>
                    <h2 className="font-display text-lg font-extrabold text-ink">
                      My Wealth Plan (7-Part Roadmap)
                    </h2>
                    <p className="text-sm text-mutedInk mt-1.5 leading-relaxed">
                      Answer 6 straightforward steps in ₹ INR to uncover cash flow, net worth,
                      debt payoff runway, risks, and 30/90-day next actions.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold text-gold">
                    Jump to Wealth Plan Above <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </button>

                <a
                  href={blueprintHref}
                  className="text-left bw-panel rounded-xl hover:border-gold p-6 transition-colors shadow-lg flex flex-col justify-between gap-4 no-underline"
                >
                  <div>
                    <span className="w-10 h-10 rounded-lg bg-gold/15 border border-gold/40 text-gold flex items-center justify-center mb-3">
                      <Calculator className="w-5 h-5" />
                    </span>
                    <h2 className="font-display text-lg font-extrabold text-ink">
                      Wealth Blueprint Calculators
                    </h2>
                    <p className="text-sm text-mutedInk mt-1.5 leading-relaxed">
                      Jump to the dedicated Wealth Blueprint page with your numbers pre-loaded to
                      model 50/30/20 allocation, crossover month &amp; inflation erosion.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold text-gold">
                    Open Wealth Blueprint Page <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </a>

                <button
                  type="button"
                  onClick={() => setAdvisorTab('dashboard')}
                  className="text-left bw-panel rounded-xl hover:border-gold p-6 transition-colors shadow-lg cursor-pointer flex flex-col justify-between gap-4"
                >
                  <div>
                    <span className="w-10 h-10 rounded-lg bg-gold/15 border border-gold/40 text-gold flex items-center justify-center mb-3">
                      <LayoutDashboard className="w-5 h-5" />
                    </span>
                    <h2 className="font-display text-lg font-extrabold text-ink">
                      Saved Progress &amp; Goals Dashboard
                    </h2>
                    <p className="text-sm text-mutedInk mt-1.5 leading-relaxed">
                      Save your Wealth Plan reports, track net worth &amp; emergency fund progress
                      directly in your browser with zero sign-up—or clear stored data anytime.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold text-gold">
                    Open Wealth Dashboard <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </button>
              </section>

              {/* Public AdSense slot (strictly omitted inside private Wealth Plan reports) */}
              <AdPlacementSlot label="Advisor Education Sponsor" slotId="bw-advisor-overview" />

              {/* Connected Research & Billionaire Education Strip */}
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-gold" />
                    <h2 className="font-display text-xl font-extrabold text-ink">
                      Wealth-Building Guides &amp; Live Tracker
                    </h2>
                  </div>
                  <a href="/articles.html" className="text-xs font-bold text-gold hover:underline">
                    Read All Stories →
                  </a>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {RESEARCH_ARTICLES.slice(0, 3).map((art) => (
                    <a
                      key={art.id}
                      href="/articles.html"
                      className="text-left bw-panel hover:border-gold rounded-xl p-5 transition-colors block no-underline"
                    >
                      <span className="text-[11px] font-mono font-bold text-gold">{art.category}</span>
                      <h3 className="text-base font-bold text-ink mt-1 line-clamp-2">{art.title}</h3>
                      <p className="text-xs text-mutedInk mt-2 line-clamp-2">{art.excerpt}</p>
                    </a>
                  ))}
                </div>
              </section>

              {/* Visible High-CTR FAQ Section (Synced 1:1 with FAQPage JSON-LD) */}
              <section className="bw-panel rounded-2xl p-6 sm:p-8 space-y-4">
                <div>
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-gold">
                    Frequently Asked Questions
                  </span>
                  <h2 className="font-display text-2xl font-extrabold text-ink mt-1">
                    How BillionaireWatch Personal Financial Advisor Works
                  </h2>
                </div>
                <div className="space-y-3">
                  {ADVISOR_FAQS.map((item, idx) => (
                    <details
                      key={idx}
                      open={idx === 0}
                      className="group rounded-xl border border-hairline bg-canvas p-4"
                    >
                      <summary className="flex items-center justify-between gap-3 cursor-pointer list-none font-bold text-sm text-ink">
                        <span>{item.q}</span>
                        <ChevronDown className="w-4 h-4 text-gold shrink-0 transition-transform group-open:rotate-180" />
                      </summary>
                      <p className="mt-2.5 text-xs sm:text-sm text-mutedInk leading-relaxed">
                        {item.a}
                      </p>
                    </details>
                  ))}
                </div>
              </section>
            </div>
          )}

          {advisorTab === 'wealth-plan' && (
            <MyWealthPlanWizard
              initialInput={draftProfile || blueprintPrefill || savedProfile}
              currency={currency}
              usdToInr={usdToInr}
              eurToUsd={eurToUsd}
              onSaveReport={handleSaveReport}
              onProfileChange={setDraftProfile}
            />
          )}

          {advisorTab === 'dashboard' && (
            <UserDashboard
              savedProfile={savedProfile}
              reports={reports}
              goals={goals}
              currency={currency}
              usdToInr={usdToInr}
              eurToUsd={eurToUsd}
              onNavigateTab={setAdvisorTab}
              onSaveGoal={handleSaveGoal}
              onDeleteGoal={handleDeleteGoal}
              onDeleteReport={handleDeleteReport}
              onDeleteAllData={handleDeleteAllData}
            />
          )}
        </main>

        <Footer onSelectAdvisorTab={setAdvisorTab} blueprintHref={blueprintHref} />
      </div>
    </ErrorBoundary>
  );
}

export default App;
