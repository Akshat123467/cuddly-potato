import React, { useState } from 'react';
import { ArrowLeft, BookOpen, CheckCircle2, Clock } from 'lucide-react';
import { RESEARCH_ARTICLES } from '../data/researchArticles';
import type { ResearchArticle } from '../types/wealth';

export const ResearchHub: React.FC = () => {
  const [selected, setSelected] = useState<ResearchArticle | null>(null);

  if (selected) {
    return (
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <button
          type="button"
          onClick={() => setSelected(null)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0c1729] border border-slate-700 text-xs font-semibold text-white hover:border-emerald-400 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Research Library
        </button>

        <article className="bg-white text-slate-900 rounded-xl border border-slate-200 p-6 sm:p-10 shadow-xl space-y-6">
          <div className="border-b border-slate-200 pb-5">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-700">
              {selected.category}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#08101e] mt-2 leading-tight">
              {selected.title}
            </h1>
            <p className="text-xs text-slate-500 mt-2">
              {selected.author} · {selected.publishedDate} · {selected.readTime}
            </p>
          </div>

          <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-4">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-emerald-900 mb-2">
              Key Takeaways
            </h2>
            <ul className="space-y-1.5 text-sm text-slate-800">
              {selected.keyTakeaways.map((k, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{k}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-5">
            {selected.sections.map((sec, idx) => (
              <div key={idx}>
                <h3 className="text-lg font-extrabold text-[#08101e] mb-2">{sec.heading}</h3>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed">{sec.body}</p>
              </div>
            ))}
          </div>
        </article>
      </section>
    );
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <span className="text-xs font-mono text-emerald-400 uppercase tracking-wider">
          Financial Education &amp; Original Research
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
          BillionaireWatch Research Desk
        </h1>
        <p className="text-sm text-slate-300 mt-1 max-w-2xl">
          Practical guides translating long-term capital allocation and billionaire balance-sheet
          lessons into realistic everyday financial decisions in India.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {RESEARCH_ARTICLES.map((art) => (
          <article
            key={art.id}
            onClick={() => setSelected(art)}
            className="bg-[#0c1729] border border-slate-800 hover:border-emerald-400/60 rounded-xl p-6 flex flex-col justify-between gap-4 transition-colors cursor-pointer"
          >
            <div>
              <div className="flex items-center justify-between text-xs text-emerald-400 font-mono mb-2">
                <span>{art.category}</span>
                <span className="inline-flex items-center gap-1 text-slate-400">
                  <Clock className="w-3.5 h-3.5" />
                  {art.readTime}
                </span>
              </div>
              <h2 className="text-lg font-extrabold text-white leading-snug">{art.title}</h2>
              <p className="text-sm text-slate-300 mt-2 leading-relaxed">{art.excerpt}</p>
            </div>

            <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-400">{art.publishedDate}</span>
              <span className="inline-flex items-center gap-1 font-bold text-emerald-400">
                <BookOpen className="w-3.5 h-3.5" />
                Read Guide →
              </span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
