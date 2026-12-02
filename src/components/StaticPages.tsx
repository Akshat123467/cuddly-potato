import React, { useState } from 'react';
import { CheckCircle2, Mail, ShieldCheck } from 'lucide-react';
import type { ActiveTab } from '../types/wealth';

interface StaticPageProps {
  page: Extract<ActiveTab, 'about' | 'contact' | 'privacy' | 'terms'>;
}

export const StaticPages: React.FC<StaticPageProps> = ({ page }) => {
  const [sent, setSent] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  if (page === 'about') {
    return (
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <div className="bg-white text-slate-900 rounded-xl border border-slate-200 p-6 sm:p-10 space-y-5 shadow-xl">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-700">
            About BillionaireWatch
          </span>
          <h1 className="text-3xl font-extrabold text-[#08101e]">
            Independent Financial Education &amp; Wealth Tracking
          </h1>
          <p className="text-slate-700 leading-relaxed">
            BillionaireWatch.in was built on a simple observation: tracking how the world’s largest
            fortunes move is fascinating, yet most visitors really want to apply disciplined wealth
            habits—emergency reserves, debt control, consistent savings, and skill growth—to their
            own households.
          </p>
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-5 space-y-2">
            <h2 className="text-base font-extrabold text-[#08101e]">Our Data &amp; Calculation Methodology</h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              <strong>Personal Wealth Plans:</strong> Every financial metric inside My Wealth Plan
              (monthly cash flow, savings rate, net worth, debt-to-income ratio, and emergency cushion
              months) is computed deterministically via verifiable TypeScript math first, then
              explained in plain language.
            </p>
            <p className="text-sm text-slate-700 leading-relaxed">
              <strong>Billionaire Estimates:</strong> Valuations combine publicly disclosed ownership
              stakes (SEC EDGAR Form 4 / Schedule 13D and BSE/NSE promoter filings) with public market
              quotes and disclosed private tender rounds. All figures carry explicit timestamps and
              estimate disclosures.
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (page === 'contact') {
    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <div className="bg-[#0c1729] border border-slate-800 rounded-xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2 text-emerald-400">
            <Mail className="w-5 h-5" />
            <span className="text-xs font-mono font-bold uppercase">Contact BillionaireWatch</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Send Feedback or Data Corrections</h1>
          <p className="text-sm text-slate-300">
            Spotted an updated SEC/BSE filing or want to suggest an educational calculator? Reach our
            editorial &amp; engineering desk at{' '}
            <a href="mailto:coder96xd@gmail.com" className="text-emerald-400 font-mono hover:underline">coder96xd@gmail.com</a>.
          </p>

          {sent ? (
            <div className="rounded-lg bg-emerald-400/15 border border-emerald-400/40 p-4 flex items-center gap-2 text-sm text-emerald-300">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>Thank you—your feedback note has been recorded for review.</span>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!name.trim() || !email.trim() || !message.trim()) return;
                setSent(true);
              }}
              className="space-y-4"
            >
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Name"
                className="w-full rounded-lg bg-[#08101e] border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your Email"
                className="w-full rounded-lg bg-[#08101e] border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
              />
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Your message, filing citation, or feature request..."
                className="w-full rounded-lg bg-[#08101e] border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-emerald-400 text-[#06281e] text-sm font-bold hover:bg-emerald-300 cursor-pointer"
              >
                Submit Inquiry
              </button>
            </form>
          )}
        </div>
      </section>
    );
  }

  if (page === 'privacy') {
    return (
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <div className="bg-white text-slate-900 rounded-xl border border-slate-200 p-6 sm:p-10 space-y-4 shadow-xl">
          <div className="flex items-center gap-2 text-emerald-700">
            <ShieldCheck className="w-5 h-5" />
            <span className="text-xs font-mono font-bold uppercase">Privacy Policy</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#08101e]">
            How BillionaireWatch Protects Your Financial Inputs
          </h1>
          <p className="text-sm text-slate-700 leading-relaxed">
            <strong>No Bank Logins or Sensitive IDs:</strong> My Wealth Plan never asks for bank
            account numbers, passwords, OTPs, credit card numbers, or PAN/Aadhaar identifiers.
          </p>
          <p className="text-sm text-slate-700 leading-relaxed">
            <strong>Local Browser Storage:</strong> You may complete questionnaires, view calculations,
            save plans to your dashboard, and export reports without creating an account. All saved
            plans and goals stay in your own browser storage unless you clear or export them.
          </p>
          <p className="text-sm text-slate-700 leading-relaxed">
            <strong>Data Deletion &amp; Contact:</strong> You can export or permanently delete your
            saved dashboard items anytime with one click, or contact{' '}
            <a href="mailto:coder96xd@gmail.com" className="underline">coder96xd@gmail.com</a>.
          </p>
          <p className="text-sm text-slate-700 leading-relaxed">
            <strong>No Ads Inside Private Reports:</strong> Advertising placements only appear on
            public informational views and are strictly excluded from private Wealth Plan reports.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="bg-white text-slate-900 rounded-xl border border-slate-200 p-6 sm:p-10 space-y-4 shadow-xl">
        <span className="text-xs font-mono font-bold uppercase text-emerald-700">
          Terms &amp; Educational Disclaimer
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#08101e]">
          Educational Use &amp; Estimate Disclosures
        </h1>
        <p className="text-sm text-slate-700 leading-relaxed">
          BillionaireWatch.in provides educational financial calculations, personalized clarity
          summaries, and public-filing billionaire net worth estimates. Nothing on this website
          constitutes regulated investment, tax, legal, or financial advisory services under SEBI or
          any other regulatory authority.
        </p>
        <p className="text-sm text-slate-700 leading-relaxed">
          All compounding charts and goal timelines are mathematical examples based on your supplied
          inputs and hypothetical rates. Real investment returns fluctuate, carry risk of loss, and
          are never guaranteed. Please consult a qualified fiduciary or SEBI-registered investment
          advisor before making investment or borrowing decisions.
        </p>
      </div>
    </section>
  );
};
