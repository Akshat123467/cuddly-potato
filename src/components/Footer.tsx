import React from 'react';
import { ShieldAlert } from 'lucide-react';
import type { AdvisorViewTab } from './Navbar';

interface FooterProps {
  onSelectAdvisorTab: (tab: AdvisorViewTab) => void;
  blueprintHref: string;
}

export const Footer: React.FC<FooterProps> = ({ onSelectAdvisorTab, blueprintHref }) => {
  const goTab = (tab: AdvisorViewTab) => {
    onSelectAdvisorTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="no-print mt-12 border-t border-hairline bg-surface/80 text-mutedInk">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="font-display text-base font-extrabold text-ink">
              Billionaire<span className="text-gold">Watch</span>
              <span className="ml-2 text-xs font-normal text-mutedInk">· Your Personal Financial Advisor</span>
            </p>
            <p className="text-xs text-mutedInk">
              Connected to the Live Billionaire Wealth Tracker and Wealth Blueprint Compounding Calculators.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
            <a href="/" className="hover:text-gold">Wealth Tracker</a>
            <button
              type="button"
              onClick={() => goTab('wealth-plan')}
              className="hover:text-gold cursor-pointer"
            >
              My Wealth Plan
            </button>
            <a href={blueprintHref} className="hover:text-gold">Wealth Calculator</a>
            <a href="/spend-elon-money.html" className="hover:text-gold">Spend $1T Game</a>
            <a href="/articles.html" className="hover:text-gold">Stories</a>
            <a href="/analysis.html" className="hover:text-gold">Wealth Trends</a>
            <a href="/about.html" className="hover:text-gold">How It Works</a>
            <a href="/contact.html" className="hover:text-gold">Contact</a>
            <a href="/privacy-policy.html" className="hover:text-gold">Privacy</a>
            <a href="/terms.html" className="hover:text-gold">Terms</a>
            <a href="/disclaimer.html" className="hover:text-gold">Disclaimer</a>
          </div>
        </div>

        <div className="flex items-start gap-2.5 rounded-lg bg-canvas border border-hairline p-3 text-xs text-mutedInk">
          <ShieldAlert className="w-4 h-4 text-gold shrink-0 mt-0.5" />
          <span>
            Educational Tool Only: BillionaireWatch provides deterministic personal cash-flow math and
            educational commentary. It does not offer regulated investment, tax, or legal advice or
            promise market returns.
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-hairline text-xs text-mutedInk">
          <span>
            <strong className="text-ink">Made by Akshat Kumar</strong> · &copy; 2026 BillionaireWatch.in
          </span>
          <span>
            Contact:{' '}
            <a href="mailto:coder96xd@gmail.com" className="text-gold font-semibold hover:underline">
              coder96xd@gmail.com
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
};
