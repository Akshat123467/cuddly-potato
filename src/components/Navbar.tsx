import React, { useState } from 'react';
import {
  Calculator,
  LayoutDashboard,
  Menu,
  Moon,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react';
import type { CurrencyCode } from '../types/wealth';

export type AdvisorViewTab = 'overview' | 'wealth-plan' | 'dashboard';

interface NavbarProps {
  advisorTab: AdvisorViewTab;
  onSelectAdvisorTab: (tab: AdvisorViewTab) => void;
  blueprintHref: string;
  currency: CurrencyCode;
  onChangeCurrency: (c: CurrencyCode) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  advisorTab,
  onSelectAdvisorTab,
  blueprintHref,
  currency,
  onChangeCurrency,
  theme,
  onToggleTheme,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const selectTab = (tab: AdvisorViewTab) => {
    onSelectAdvisorTab(tab);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-hairline bg-canvas/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        {/* Official Live BillionaireWatch Gold Crown + Bars Logo */}
        <a
          href="/"
          className="inline-flex items-center gap-2.5 font-display text-lg font-extrabold tracking-tight text-ink whitespace-nowrap shrink-0 no-underline"
        >
          <img
            src="/logo.png"
            alt="BillionaireWatch"
            className="h-9 w-9 rounded-lg object-contain shrink-0"
          />
          <div>
            <span className="block leading-none">
              Billionaire<span className="text-gold">Watch</span>
            </span>
            <span className="block text-[10px] font-sans font-semibold text-mutedInk mt-0.5">
              Personal Financial Advisor
            </span>
          </div>
        </a>

        {/* Desktop Links (Connected to Original Site + Separate Wealth Blueprint + Advisor Tabs) */}
        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-4 text-xs font-semibold">
          <a
            href="/"
            className="whitespace-nowrap px-2.5 py-1.5 rounded-md text-mutedInk hover:text-gold transition"
          >
            Wealth Tracker
          </a>
          <button
            type="button"
            onClick={() => selectTab('overview')}
            className={`whitespace-nowrap px-2.5 py-1.5 rounded-md transition cursor-pointer ${
              advisorTab === 'overview'
                ? 'bg-goldBtn text-goldInk font-bold'
                : 'text-mutedInk hover:text-gold'
            }`}
          >
            Advisor Desk
          </button>
          <button
            type="button"
            onClick={() => selectTab('wealth-plan')}
            className={`inline-flex items-center gap-1 whitespace-nowrap px-2.5 py-1.5 rounded-md transition cursor-pointer ${
              advisorTab === 'wealth-plan'
                ? 'bg-goldBtn text-goldInk font-bold'
                : 'text-mutedInk hover:text-gold'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>My Wealth Plan</span>
          </button>
          <a
            href={blueprintHref}
            className="inline-flex items-center gap-1 whitespace-nowrap px-2.5 py-1.5 rounded-md text-mutedInk hover:text-gold transition"
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>Wealth Blueprint</span>
          </a>
          <a
            href="/spend-elon-money.html"
            className="whitespace-nowrap px-2.5 py-1.5 rounded-md text-mutedInk hover:text-gold transition"
          >
            Spend $1T
          </a>
          <a
            href="/profiles.html"
            className="whitespace-nowrap px-2.5 py-1.5 rounded-md text-mutedInk hover:text-gold transition"
          >
            All Profiles
          </a>
          <a
            href="/articles.html"
            className="whitespace-nowrap px-2.5 py-1.5 rounded-md text-mutedInk hover:text-gold transition"
          >
            Stories
          </a>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Currency Switcher */}
          <div
            className="hidden sm:flex items-center rounded-lg border border-hairline bg-surface p-0.5 font-mono text-[11px] font-bold"
            role="group"
            aria-label="Currency selector"
          >
            {(['INR', 'USD', 'EUR'] as CurrencyCode[]).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => onChangeCurrency(c)}
                className={`px-2 py-1 rounded-md transition cursor-pointer ${
                  currency === c
                    ? 'bg-goldBtn text-goldInk'
                    : 'text-mutedInk hover:text-ink'
                }`}
              >
                {c === 'INR' ? '₹ INR' : c === 'USD' ? '$ USD' : '€ EUR'}
              </button>
            ))}
          </div>

          {/* Synced Light/Dark Theme Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={theme === 'light'}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-surface px-2.5 py-1.5 text-xs font-bold text-ink hover:border-gold transition cursor-pointer"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5 text-gold" />
                <span className="hidden xl:inline">Light</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-gold" />
                <span className="hidden xl:inline">Dark</span>
              </>
            )}
          </button>

          {/* Direct Local Wealth Dashboard */}
          <button
            type="button"
            onClick={() => selectTab('dashboard')}
            className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold transition cursor-pointer ${
              advisorTab === 'dashboard'
                ? 'bg-goldBtn text-goldInk border-gold'
                : 'bg-surface border-hairline text-ink hover:border-gold'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Dashboard</span>
          </button>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle Menu"
            className="lg:hidden inline-flex items-center justify-center rounded-lg border border-hairline bg-surface p-2 text-mutedInk hover:text-ink cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-hairline bg-surface px-4 py-3 space-y-2.5">
          <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
            <a
              href="/"
              className="rounded-lg border border-hairline bg-canvas px-3 py-2 text-ink"
            >
              Wealth Tracker
            </a>
            <button
              type="button"
              onClick={() => selectTab('overview')}
              className={`rounded-lg border px-3 py-2 text-left cursor-pointer ${
                advisorTab === 'overview'
                  ? 'bg-goldBtn text-goldInk border-gold font-bold'
                  : 'border-hairline bg-canvas text-ink'
              }`}
            >
              Advisor Desk
            </button>
            <button
              type="button"
              onClick={() => selectTab('wealth-plan')}
              className={`rounded-lg border px-3 py-2 text-left cursor-pointer ${
                advisorTab === 'wealth-plan'
                  ? 'bg-goldBtn text-goldInk border-gold font-bold'
                  : 'border-hairline bg-canvas text-ink'
              }`}
            >
              My Wealth Plan
            </button>
            <a
              href={blueprintHref}
              className="rounded-lg border border-hairline bg-canvas px-3 py-2 text-ink"
            >
              Wealth Blueprint
            </a>
            <button
              type="button"
              onClick={() => selectTab('dashboard')}
              className={`rounded-lg border px-3 py-2 text-left cursor-pointer ${
                advisorTab === 'dashboard'
                  ? 'bg-goldBtn text-goldInk border-gold font-bold'
                  : 'border-hairline bg-canvas text-ink'
              }`}
            >
              Saved Dashboard
            </button>
            <a
              href="/articles.html"
              className="rounded-lg border border-hairline bg-canvas px-3 py-2 text-ink"
            >
              Stories
            </a>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-hairline gap-2">
            <div className="flex items-center rounded-lg border border-hairline bg-canvas p-0.5 font-mono text-xs font-bold">
              {(['INR', 'USD', 'EUR'] as CurrencyCode[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => onChangeCurrency(c)}
                  className={`px-2 py-1 rounded cursor-pointer ${
                    currency === c ? 'bg-goldBtn text-goldInk' : 'text-mutedInk'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
