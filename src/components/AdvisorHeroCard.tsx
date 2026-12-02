import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUp,
  Calculator,
  Check,
  Copy,
  ShieldCheck,
  Sparkles,
  Square,
  SquarePen,
} from 'lucide-react';
import {
  buildLocalAdvisorChatReply,
  formatInr,
  type AdvisorChatTurn,
} from '../lib/financialEngine';
import type { BillionaireRecord, CurrencyCode, FinancialProfileInput } from '../types/wealth';

interface AdvisorHeroCardProps {
  onStartPlan: () => void;
  blueprintHref: string;
  topBillionaires: BillionaireRecord[];
  usdToInr: number;
  currency?: CurrencyCode;
  prefilledInput?: FinancialProfileInput | null;
}

interface ChatMessageItem {
  id: string;
  role: 'user' | 'advisor';
  text: string;
  source?: string;
  isStreaming?: boolean;
}

const STARTER_PROMPTS = [
  'How much emergency fund should I hold in India?',
  'How do I plan ₹15,000 monthly SIPs safely?',
  'How should I balance loan EMIs vs. investing?',
  'How can I fund a ₹1.1L laptop using side income without debt?',
];

function renderInlineBold(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-bold text-ink">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function renderFormattedText(text: string) {
  return text.split('\n').map((rawLine, idx) => {
    const trimmed = rawLine.trim();
    if (!trimmed) return <div key={idx} className="h-1.5" />;

    const headingMatch = trimmed.match(/^#{1,3}\s+(.*)$/);
    if (headingMatch) {
      return (
        <p key={idx} className="font-display font-bold text-ink text-xs sm:text-sm pt-1">
          {renderInlineBold(headingMatch[1])}
        </p>
      );
    }

    const numberedMatch = trimmed.match(/^(\d+\.)\s+(.*)$/);
    if (numberedMatch) {
      return (
        <div key={idx} className="flex items-start gap-2 pl-0.5">
          <span className="font-mono text-gold font-bold shrink-0">{numberedMatch[1]}</span>
          <span className="flex-1">{renderInlineBold(numberedMatch[2])}</span>
        </div>
      );
    }

    const isBullet = /^(\*|•|-)\s+/.test(trimmed);
    if (isBullet) {
      const cleanLine = trimmed.replace(/^(\*|•|-)\s+/, '');
      return (
        <div key={idx} className="flex items-start gap-2 pl-1">
          <span className="text-gold font-bold leading-relaxed">•</span>
          <span className="flex-1">{renderInlineBold(cleanLine)}</span>
        </div>
      );
    }

    return <p key={idx}>{renderInlineBold(trimmed)}</p>;
  });
}

export const AdvisorHeroCard: React.FC<AdvisorHeroCardProps> = ({
  onStartPlan,
  blueprintHref,
  topBillionaires,
  usdToInr,
  currency = 'INR',
  prefilledInput = null,
}) => {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const threadContainerRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const streamTimerRef = useRef<number | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const el = threadContainerRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, loading]);

  useEffect(() => {
    return () => {
      if (streamTimerRef.current !== null) {
        window.clearInterval(streamTimerRef.current);
      }
      abortControllerRef.current?.abort();
    };
  }, []);

  const stopStreaming = () => {
    if (streamTimerRef.current !== null) {
      window.clearInterval(streamTimerRef.current);
      streamTimerRef.current = null;
    }
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setLoading(false);
    setStreamingId(null);
    setMessages((prev) =>
      prev.map((m) => (m.isStreaming ? { ...m, isStreaming: false } : m))
    );
  };

  const resetChat = () => {
    stopStreaming();
    setMessages([]);
    setQuestion('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const copyMessage = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 1800);
    } catch {
      // Ignore clipboard restrictions
    }
  };

  const streamAdvisorReply = (fullText: string, sourceLabel: string) => {
    const msgId = `a-${Date.now()}`;
    const tokens = fullText.match(/\S+\s*/g) || [fullText];
    let index = 0;

    setStreamingId(msgId);
    setMessages((prev) => [
      ...prev,
      {
        id: msgId,
        role: 'advisor',
        text: '',
        source: sourceLabel,
        isStreaming: true,
      },
    ]);

    const stepSize = Math.max(1, Math.ceil(tokens.length / 45));
    streamTimerRef.current = window.setInterval(() => {
      index = Math.min(tokens.length, index + stepSize);
      const partial = tokens.slice(0, index).join('');
      const done = index >= tokens.length;

      setMessages((prev) =>
        prev.map((m) =>
          m.id === msgId ? { ...m, text: partial, isStreaming: !done } : m
        )
      );

      if (done) {
        if (streamTimerRef.current !== null) {
          window.clearInterval(streamTimerRef.current);
          streamTimerRef.current = null;
        }
        setStreamingId(null);
      }
    }, 28);
  };

  const askAdvisor = async (promptText: string) => {
    const clean = promptText.trim();
    if (!clean || loading || streamingId) return;

    const historyTurns: AdvisorChatTurn[] = messages.slice(-6).map((m) => ({
      role: m.role,
      text: m.text,
    }));

    const userMsg: ChatMessageItem = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: clean,
    };

    setMessages((prev) => [...prev, userMsg]);
    setQuestion('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
    setLoading(true);
    try {
      const gtagFn = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
      if (typeof gtagFn === 'function') {
        gtagFn('event', 'advisor_chat_asked', {
          currency,
          has_profile_context: Boolean(prefilledInput),
        });
      }
    } catch {
      // Ignore analytics failures
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const resp = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          prompt: clean,
          currency,
          history: historyTurns,
          financialContext: prefilledInput || undefined,
        }),
      });

      if (resp.ok) {
        const data = (await resp.json()) as { reply?: string; source?: string };
        if (data.reply) {
          setLoading(false);
          abortControllerRef.current = null;
          streamAdvisorReply(
            data.reply,
            data.source === 'gemini-advisor'
              ? 'Personal Advisor AI'
              : 'Advisory Guide'
          );
          return;
        }
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setLoading(false);
        return;
      }
      // Graceful fallback below
    }

    setLoading(false);
    abortControllerRef.current = null;
    const fallbackReply = buildLocalAdvisorChatReply(
      clean,
      topBillionaires,
      usdToInr,
      historyTurns,
      prefilledInput
    );
    streamAdvisorReply(fallbackReply, 'Advisory Guide');
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setQuestion(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(e.target.scrollHeight, 108)}px`;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      askAdvisor(question);
    }
  };

  const isBusy = loading || streamingId !== null;
  const hasConversation = messages.length > 0 || loading;

  return (
    <section className="py-1 sm:py-3">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left: High-CTR Hero Value Proposition */}
        <div className="lg:col-span-5 space-y-5">
          <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wide uppercase text-gold">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Your Personal Financial Advisor</span>
            <span aria-hidden="true" className="text-mutedInk">
              ·
            </span>
            <span className="text-mutedInk font-semibold normal-case">
              Free, Private &amp; Instant ₹ INR Roadmap
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-ink tracking-tight leading-[1.1] [text-wrap:balance]">
            Build Your Realistic{' '}
            <span className="text-gold">Personal Wealth Plan</span> in Minutes
          </h1>

          <p className="text-base sm:text-lg text-mutedInk leading-relaxed max-w-2xl">
            Get clear financial math tailored to your income, monthly expenses, EMIs, and savings in{' '}
            <strong className="text-ink">₹ INR</strong>—embedded with our interactive 6-step{' '}
            <strong className="text-ink">My Wealth Plan</strong> below and synced with the{' '}
            <a
              href={blueprintHref}
              className="font-bold text-gold hover:underline underline-offset-4"
            >
              Wealth Blueprint Calculator
            </a>
            —with zero sign-up needed.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onStartPlan}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-goldBtn text-goldInk font-extrabold text-sm hover:brightness-105 transition shadow-lg cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Create My Wealth Plan (No Sign-Up Needed)</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <a
              href={blueprintHref}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-lg bg-canvas border border-hairline text-ink font-bold text-sm hover:border-gold transition-colors whitespace-nowrap shrink-0"
            >
              <Calculator className="w-4 h-4 text-gold" />
              <span>Wealth Blueprint Calculators</span>
            </a>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-3 border-t border-hairline text-xs">
            <div>
              <span className="block text-mutedInk">Currency Supported</span>
              <span className="font-mono font-bold text-ink mt-0.5 block">₹ INR / $ USD / € EUR</span>
            </div>
            <div>
              <span className="block text-mutedInk">Complete Roadmap</span>
              <span className="font-semibold text-gold mt-0.5 block">
                7 Personalized Sections
              </span>
            </div>
            <div>
              <span className="block text-mutedInk">Zero Friction</span>
              <span className="font-semibold text-ink mt-0.5 block">No Bank Logins Required</span>
            </div>
          </div>
        </div>

        {/* Right: Spacious Framed Advisor Card + Interactive Conversation Desk */}
        <div className="lg:col-span-7">
          <div className="bw-panel border-2 border-gold rounded-2xl p-5 sm:p-8 shadow-2xl relative flex flex-col">
            {/* Top Classic Title Row + Conditional New Chat Button */}
            <div className="relative text-center mb-4">
              <p className="font-display text-xl sm:text-2xl font-extrabold text-ink">
                Your Personal Financial Advisor
              </p>
              <p className="text-xs sm:text-sm text-mutedInk mt-1">
                {prefilledInput
                  ? `BillionaireWatch Advisory Desk · Plan Context (${formatInr(prefilledInput.monthlyIncomeInr)}/mo)`
                  : 'BillionaireWatch Advisory Desk · Instant Personal Guidance'}
              </p>

              {hasConversation && (
                <button
                  type="button"
                  onClick={resetChat}
                  title="Start a fresh chat"
                  className="absolute right-0 top-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-hairline bg-surface text-[11px] font-semibold text-mutedInk hover:text-ink hover:border-gold transition-colors cursor-pointer"
                >
                  <SquarePen className="w-3.5 h-3.5 text-gold" />
                  <span className="hidden sm:inline">New chat</span>
                </button>
              )}
            </div>

            {/* Centered Advisor Portrait Silhouette (Prominent & Clean — Compacts Gracefully in Active Chat) */}
            <div className="flex justify-center transition-all duration-200">
              <div
                className={`rounded-full overflow-hidden border-2 border-gold shadow-xl bg-[#1a1a2e] transition-all duration-200 ${
                  hasConversation ? 'w-16 h-16 my-1' : 'w-40 h-40 sm:w-44 sm:h-44 my-2'
                }`}
              >
                <img
                  src="/assets/aistudio/image_3703b766_722d9a33.jpg"
                  alt="Your Personal Financial Advisor"
                  className="w-full h-full object-cover object-center scale-[1.27]"
                />
              </div>
            </div>

            {!hasConversation && (
              <p className="text-center text-xs sm:text-sm text-mutedInk max-w-md mx-auto mb-4 leading-relaxed">
                Ask about salaries, student budgets, debt EMIs, SIPs, or funding a goal—get clear,
                practical advice tailored to your numbers.
              </p>
            )}

            {/* Scrollable Conversation Thread */}
            {hasConversation && (
              <div
                ref={threadContainerRef}
                className="my-3 max-h-[320px] overflow-y-auto space-y-4 pr-1 py-2.5 border-t border-hairline/70"
              >
                {messages.map((msg) => {
                  if (msg.role === 'user') {
                    return (
                      <div key={msg.id} className="flex justify-end">
                        <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-gold/15 border border-gold/45 px-3.5 py-2 text-xs sm:text-sm text-ink font-medium leading-relaxed shadow-sm whitespace-pre-wrap">
                          {msg.text}
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div key={msg.id} className="flex items-start gap-2.5">
                      <div className="w-7 h-7 rounded-full overflow-hidden border border-gold bg-[#1a1a2e] shrink-0 mt-0.5">
                        <img
                          src="/assets/aistudio/image_3703b766_722d9a33.jpg"
                          alt="Advisor"
                          className="w-full h-full object-cover object-center scale-[1.27]"
                        />
                      </div>

                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center gap-1.5 text-[11px]">
                          <span className="font-bold text-ink">Personal Advisor</span>
                          <span aria-hidden="true" className="text-mutedInk">
                            ·
                          </span>
                          <span className="text-gold font-semibold inline-flex items-center gap-1">
                            <Sparkles className="w-3 h-3" />
                            {msg.source || 'Advisory Guide'}
                          </span>
                        </div>

                        <div className="text-xs sm:text-sm text-ink leading-relaxed space-y-1.5">
                          {renderFormattedText(msg.text)}
                          {msg.isStreaming && (
                            <span
                              aria-hidden="true"
                              className="inline-block w-1.5 h-4 bg-gold align-middle ml-1 animate-pulse"
                            />
                          )}
                        </div>

                        {!msg.isStreaming && msg.text && (
                          <div className="pt-1 flex items-center gap-3 text-[11px] text-mutedInk">
                            <button
                              type="button"
                              onClick={() => copyMessage(msg.id, msg.text)}
                              className="inline-flex items-center gap-1 hover:text-ink transition-colors cursor-pointer"
                            >
                              {copiedId === msg.id ? (
                                <>
                                  <Check className="w-3 h-3 text-gainGreen" />
                                  <span className="text-gainGreen">Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                            <span>Educational guidance only</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}

                {loading && (
                  <div className="flex items-start gap-2.5">
                    <div className="w-7 h-7 rounded-full overflow-hidden border border-gold bg-[#1a1a2e] shrink-0 mt-0.5">
                      <img
                        src="/assets/aistudio/image_3703b766_722d9a33.jpg"
                        alt="Advisor thinking"
                        className="w-full h-full object-cover object-center scale-[1.27]"
                      />
                    </div>
                    <div className="pt-1 flex items-center gap-2 text-xs text-mutedInk">
                      <span className="inline-flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-gold animate-bounce [animation-delay:-0.3s]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-gold animate-bounce [animation-delay:-0.15s]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-gold animate-bounce" />
                      </span>
                      <span>Thinking...</span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Spacious "Ask me anything!" Rounded Golden Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (isBusy) {
                  stopStreaming();
                } else {
                  askAdvisor(question);
                }
              }}
              className="mt-2 flex items-end gap-3 bg-surfaceSoft/70 border-2 border-gold rounded-2xl px-4 sm:px-5 py-3 shadow-lg focus-within:brightness-105 transition"
            >
              <label htmlFor="hero-ask-input" className="sr-only">
                Ask me anything!
              </label>
              <textarea
                ref={textareaRef}
                id="hero-ask-input"
                rows={2}
                value={question}
                onChange={handleTextareaChange}
                onKeyDown={handleKeyDown}
                placeholder={
                  hasConversation
                    ? 'Ask a follow-up question...'
                    : 'Ask me anything about your income, EMIs, SIPs, or goals...'
                }
                className="flex-1 resize-none bg-transparent text-sm sm:text-base font-medium text-ink placeholder:text-gold/85 focus:outline-none py-1 leading-snug max-h-[120px]"
              />
              {isBusy ? (
                <button
                  type="button"
                  onClick={stopStreaming}
                  aria-label="Stop response"
                  className="w-10 h-10 rounded-full bg-surfaceSoft border border-gold text-gold flex items-center justify-center hover:brightness-110 transition cursor-pointer shrink-0"
                >
                  <Square className="w-4 h-4 fill-current" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!question.trim()}
                  aria-label="Ask Advisor"
                  className="w-10 h-10 rounded-full bg-goldBtn text-goldInk flex items-center justify-center hover:brightness-105 transition cursor-pointer shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ArrowUp className="w-5 h-5 stroke-[2.5]" />
                </button>
              )}
            </form>

            {/* Quick Suggested Prompts */}
            <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2">
              {STARTER_PROMPTS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => askAdvisor(chip)}
                  className="text-left text-xs px-3 py-2 rounded-lg border border-hairline bg-surface hover:border-gold text-mutedInk hover:text-ink transition cursor-pointer leading-snug"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
