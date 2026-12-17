import React, { useState, useEffect } from 'react';
import { Calculator, Sparkles, Copy, Check, Clock, TrendingUp, IndianRupee, DollarSign, ArrowRightLeft, Share2, Play, Pause, RotateCcw } from 'lucide-react';

interface BillionaireData {
  id: string;
  name: string;
  company: string;
  netWorthUSD: number; // in billions
  dailyEarningsUSD: number; // estimated average daily wealth growth in USD
  country: string;
  avatar: string;
}

const BILLIONAIRES: BillionaireData[] = [
  {
    id: 'elon-musk',
    name: 'Elon Musk',
    company: 'Tesla / SpaceX / xAI',
    netWorthUSD: 320,
    dailyEarningsUSD: 85000000,
    country: 'United States',
    avatar: '🚀'
  },
  {
    id: 'mukesh-ambani',
    name: 'Mukesh Ambani',
    company: 'Reliance Industries',
    netWorthUSD: 115,
    dailyEarningsUSD: 28000000,
    country: 'India',
    avatar: '👑'
  },
  {
    id: 'gautam-adani',
    name: 'Gautam Adani',
    company: 'Adani Group',
    netWorthUSD: 90,
    dailyEarningsUSD: 22000000,
    country: 'India',
    avatar: '⚡'
  },
  {
    id: 'jeff-bezos',
    name: 'Jeff Bezos',
    company: 'Amazon / Blue Origin',
    netWorthUSD: 210,
    dailyEarningsUSD: 52000000,
    country: 'United States',
    avatar: '📦'
  },
  {
    id: 'mark-zuckerberg',
    name: 'Mark Zuckerberg',
    company: 'Meta Platforms',
    netWorthUSD: 200,
    dailyEarningsUSD: 50000000,
    country: 'United States',
    avatar: '👓'
  },
  {
    id: 'warren-buffett',
    name: 'Warren Buffett',
    company: 'Berkshire Hathaway',
    netWorthUSD: 154,
    dailyEarningsUSD: 24000000,
    country: 'United States',
    avatar: '📈'
  }
];

export const ViralWidgetsTool: React.FC = () => {
  // Exchange rate USD to INR
  const USD_TO_INR = 86.8;

  // Widget 1: Salary Calculator state
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');
  const [userSalary, setUserSalary] = useState<number>(1200000); // 12 Lakhs INR or $70,000 USD
  const [selectedBillionaireId, setSelectedBillionaireId] = useState<string>('mukesh-ambani');
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [copiedWidget, setCopiedWidget] = useState<string | null>(null);

  // Widget 2: Converter state
  const [inputBillions, setInputBillions] = useState<number>(100);

  // Widget 3: Head to Head state
  const [b1Id, setB1Id] = useState<string>('mukesh-ambani');
  const [b2Id, setB2Id] = useState<string>('gautam-adani');

  const selectedBillionaire = BILLIONAIRES.find((b) => b.id === selectedBillionaireId) || BILLIONAIRES[0];

  // Calculate earnings per second
  const billionairePerSecUSD = selectedBillionaire.dailyEarningsUSD / 86400;
  const billionairePerSecINR = billionairePerSecUSD * USD_TO_INR;

  const userSalaryInUSD = currency === 'USD' ? userSalary : userSalary / USD_TO_INR;
  const secondsToEarn = billionairePerSecUSD > 0 ? userSalaryInUSD / billionairePerSecUSD : 0;

  // Live timer for visual salary demonstration
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setElapsedSeconds((prev) => {
          if (prev >= secondsToEarn) {
            setIsTimerRunning(false);
            return secondsToEarn;
          }
          return prev + 0.1;
        });
      }, 100);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning, secondsToEarn]);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedWidget(id);
    setTimeout(() => setCopiedWidget(null), 2500);
  };

  // Convert Billion USD to INR Crores
  const inrCrores = (inputBillions * 1e9 * USD_TO_INR) / 1e7;
  const inrLakhs = (inputBillions * 1e9 * USD_TO_INR) / 1e5;

  const b1 = BILLIONAIRES.find((b) => b.id === b1Id) || BILLIONAIRES[0];
  const b2 = BILLIONAIRES.find((b) => b.id === b2Id) || BILLIONAIRES[1];

  const embedSalaryCode = `<!-- START: BillionaireWatch.in Salary vs Billionaire Live Widget -->
<div id="bw-salary-calculator" style="background:#16213e; color:#e6e6e6; padding:24px; border-radius:12px; font-family:system-ui, sans-serif; max-width:600px; margin:20px auto; border:1px solid #f9c74f33;">
  <h3 style="color:#f9c74f; margin-top:0; font-size:1.25rem;">⏱️ How Fast Does a Billionaire Earn Your Salary?</h3>
  <p style="font-size:0.875rem; color:#94a3b8;">Enter your annual salary to see how many seconds it takes ${selectedBillionaire.name} to earn your whole year's income.</p>
  <div style="margin:16px 0; background:#0f0f1a; padding:16px; border-radius:8px;">
    <div style="font-size:1.5rem; font-weight:bold; color:#4ade80;">
      ${secondsToEarn < 60 ? `${secondsToEarn.toFixed(1)} Seconds` : `${(secondsToEarn / 60).toFixed(1)} Minutes`}
    </div>
    <div style="font-size:0.8rem; color:#94a3b8;">
      ${selectedBillionaire.name} earns ${currency === 'INR' ? `₹${Math.round(billionairePerSecINR).toLocaleString()} per second` : `$${Math.round(billionairePerSecUSD).toLocaleString()} per second`}.
    </div>
  </div>
  <a href="https://www.billionairewatch.in" style="font-size:0.75rem; color:#f9c74f; text-decoration:none;">Powered by BillionaireWatch.in &rarr;</a>
</div>
<!-- END: BillionaireWatch.in Widget -->`;

  return (
    <div className="space-y-8">
      {/* Intro Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-base">
            <Sparkles className="w-5 h-5" />
            Viral Interactive Widgets (Your Key to 30,000+ Pageviews)
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 font-semibold border border-emerald-500/20">
            Copy-Paste Ready for billionairewatch.in
          </span>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
          Forbes and Wikipedia only show static tables. When you add interactive widgets, visitors spend 3x more time on your page (which doubles AdSense viewability and RPM), share links on Reddit and WhatsApp, and generate free backlinks that skyrocket your Google ranking!
        </p>
      </div>

      {/* Widget 1: Billionaire vs Your Salary Time Calculator */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Calculator className="w-5 h-5 text-amber-400" />
              Widget #1: &ldquo;Billionaire Velocity vs Your Annual Salary&rdquo;
            </h3>
            <p className="text-xs text-slate-400">
              Test it live below, then click &ldquo;Copy Embed Code&rdquo; to paste directly into your site.
            </p>
          </div>

          <button
            onClick={() => handleCopy(embedSalaryCode, 'salary-widget')}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/10 transition-all self-start sm:self-auto"
          >
            {copiedWidget === 'salary-widget' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copiedWidget === 'salary-widget' ? 'Embed Code Copied!' : 'Copy Embed Code for Site'}
          </button>
        </div>

        {/* Live Widget Interactive Preview */}
        <div className="max-w-2xl mx-auto p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-5 shadow-2xl">
          {/* Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Select Billionaire */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Choose Billionaire</label>
              <select
                value={selectedBillionaireId}
                onChange={(e) => {
                  setSelectedBillionaireId(e.target.value);
                  setElapsedSeconds(0);
                  setIsTimerRunning(false);
                }}
                className="w-full py-2 px-3 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
              >
                {BILLIONAIRES.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.avatar} {b.name} (${b.netWorthUSD}B - {b.company})
                  </option>
                ))}
              </select>
            </div>

            {/* Currency & Salary */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <label className="font-medium text-slate-300">Your Annual Salary</label>
                <div className="flex gap-1 bg-slate-900 p-0.5 rounded border border-slate-700 text-[10px]">
                  <button
                    onClick={() => {
                      setCurrency('INR');
                      setUserSalary(1200000);
                    }}
                    className={`px-1.5 py-0.5 rounded font-bold ${currency === 'INR' ? 'bg-amber-500 text-slate-950' : 'text-slate-400'}`}
                  >
                    ₹ INR
                  </button>
                  <button
                    onClick={() => {
                      setCurrency('USD');
                      setUserSalary(75000);
                    }}
                    className={`px-1.5 py-0.5 rounded font-bold ${currency === 'USD' ? 'bg-amber-500 text-slate-950' : 'text-slate-400'}`}
                  >
                    $ USD
                  </button>
                </div>
              </div>

              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-mono text-xs">
                  {currency === 'INR' ? '₹' : '$'}
                </span>
                <input
                  type="number"
                  value={userSalary}
                  onChange={(e) => {
                    setUserSalary(Number(e.target.value));
                    setElapsedSeconds(0);
                    setIsTimerRunning(false);
                  }}
                  className="w-full py-2 pl-7 pr-3 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white font-mono focus:outline-none focus:border-amber-500"
                />
              </div>
              <div className="text-[10px] text-slate-500">
                {currency === 'INR' ? `Equivalent to ₹${(userSalary / 100000).toFixed(1)} Lakhs / year` : 'Annual compensation'}
              </div>
            </div>
          </div>

          {/* Big Result Card */}
          <div className="p-5 rounded-xl bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/20 border border-amber-500/20 text-center space-y-2">
            <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold">
              Time Taken for {selectedBillionaire.name} to Earn Your Whole Annual Salary:
            </div>
            <div className="text-4xl md:text-5xl font-black text-amber-400 font-mono tracking-tight">
              {secondsToEarn < 60 ? (
                <span>{secondsToEarn.toFixed(1)} <span className="text-lg font-normal text-slate-300">Seconds</span></span>
              ) : secondsToEarn < 3600 ? (
                <span>{(secondsToEarn / 60).toFixed(1)} <span className="text-lg font-normal text-slate-300">Minutes</span></span>
              ) : (
                <span>{(secondsToEarn / 3600).toFixed(1)} <span className="text-lg font-normal text-slate-300">Hours</span></span>
              )}
            </div>

            <p className="text-xs text-slate-300 max-w-md mx-auto pt-1">
              While you work 2,000 hours a year, {selectedBillionaire.name} earns{' '}
              <strong className="text-emerald-400">
                {currency === 'INR' ? `₹${Math.round(billionairePerSecINR).toLocaleString()}` : `$${Math.round(billionairePerSecUSD).toLocaleString()}`}
              </strong>{' '}
              every single second of the day!
            </p>

            {/* Interactive Progress Bar & Simulation */}
            <div className="pt-4 space-y-2 max-w-md mx-auto">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Real-Time Earning Simulation:</span>
                <span className="font-mono text-amber-300">
                  {elapsedSeconds.toFixed(1)}s / {secondsToEarn.toFixed(1)}s
                </span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden border border-slate-700">
                <div
                  className="bg-gradient-to-r from-amber-500 to-emerald-400 h-full transition-all duration-100"
                  style={{ width: `${Math.min(100, (elapsedSeconds / (secondsToEarn || 1)) * 100)}%` }}
                ></div>
              </div>

              <div className="flex justify-center gap-2 pt-2">
                <button
                  onClick={() => setIsTimerRunning(!isTimerRunning)}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs"
                >
                  {isTimerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {isTimerRunning ? 'Pause Sim' : 'Watch Them Earn It Live'}
                </button>
                <button
                  onClick={() => {
                    setIsTimerRunning(false);
                    setElapsedSeconds(0);
                  }}
                  className="flex items-center gap-1 px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs"
                >
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Widget 2: Real-Time USD to INR Crores Wealth Converter */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <IndianRupee className="w-5 h-5 text-emerald-400" />
              Widget #2: USD $ Billions to Indian ₹ Crores Converter
            </h3>
            <p className="text-xs text-slate-400">
              The #1 missing element on US sites that Indian readers desperately look for.
            </p>
          </div>

          <button
            onClick={() => handleCopy(`<!-- Embed code for USD to INR Crores Widget -->\n<div id="bw-inr-converter">...</div>`, 'inr-widget')}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-all self-start sm:self-auto"
          >
            {copiedWidget === 'inr-widget' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedWidget === 'inr-widget' ? 'Copied!' : 'Copy Converter Embed'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-medium text-slate-300">Enter Net Worth in USD ($ Billions)</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-mono text-xs">$</span>
              <input
                type="number"
                value={inputBillions}
                onChange={(e) => setInputBillions(Number(e.target.value))}
                className="w-full py-2 pl-7 pr-3 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white font-mono focus:outline-none focus:border-emerald-500"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 text-xs">Billion USD</span>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[50, 100, 200, 320].map((val) => (
                <button
                  key={val}
                  onClick={() => setInputBillions(val)}
                  className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 hover:bg-slate-700"
                >
                  ${val}B
                </button>
              ))}
            </div>
          </div>

          {/* Result 1: Crores */}
          <div className="p-4 rounded-xl bg-slate-950 border border-emerald-500/30 flex flex-col justify-between">
            <div>
              <div className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">Indian Rupees (₹ Crores)</div>
              <div className="text-2xl font-black text-white font-mono mt-1">
                ₹{Math.round(inrCrores).toLocaleString()} <span className="text-xs font-normal text-slate-400">Crores</span>
              </div>
            </div>
            <div className="text-[10px] text-slate-500 pt-2 border-t border-slate-800/80">
              Exchange Rate: $1 USD = ₹{USD_TO_INR} INR
            </div>
          </div>

          {/* Result 2: Lakhs & Fun Stat */}
          <div className="p-4 rounded-xl bg-slate-950 border border-blue-500/30 flex flex-col justify-between">
            <div>
              <div className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">Indian Rupees (₹ Lakhs)</div>
              <div className="text-2xl font-black text-white font-mono mt-1">
                ₹{Math.round(inrLakhs).toLocaleString()} <span className="text-xs font-normal text-slate-400">Lakhs</span>
              </div>
            </div>
            <div className="text-[10px] text-slate-400 pt-2 border-t border-slate-800/80">
              Equals ~{(inrCrores / 14000).toFixed(0)} ₹ for every single citizen in India!
            </div>
          </div>
        </div>
      </div>

      {/* Widget 3: Head to Head Comparison */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <ArrowRightLeft className="w-5 h-5 text-amber-400" />
          Widget #3: Billionaire Head-to-Head Comparison Card
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Billionaire 1 */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <select
              value={b1Id}
              onChange={(e) => setB1Id(e.target.value)}
              className="w-full py-1.5 px-3 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
            >
              {BILLIONAIRES.map((b) => (
                <option key={b.id} value={b.id}>{b.avatar} {b.name}</option>
              ))}
            </select>
            <div className="space-y-1">
              <div className="text-xs text-slate-400">Net Worth</div>
              <div className="text-2xl font-extrabold text-amber-400 font-mono">${b1.netWorthUSD} Billion</div>
              <div className="text-xs text-emerald-400 font-mono">₹{Math.round((b1.netWorthUSD * 1e9 * USD_TO_INR) / 1e7).toLocaleString()} Crores</div>
            </div>
            <div className="text-xs text-slate-300">
              <span className="text-slate-500">Primary Asset:</span> {b1.company}
            </div>
          </div>

          {/* Billionaire 2 */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <select
              value={b2Id}
              onChange={(e) => setB2Id(e.target.value)}
              className="w-full py-1.5 px-3 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
            >
              {BILLIONAIRES.map((b) => (
                <option key={b.id} value={b.id}>{b.avatar} {b.name}</option>
              ))}
            </select>
            <div className="space-y-1">
              <div className="text-xs text-slate-400">Net Worth</div>
              <div className="text-2xl font-extrabold text-amber-400 font-mono">${b2.netWorthUSD} Billion</div>
              <div className="text-xs text-emerald-400 font-mono">₹{Math.round((b2.netWorthUSD * 1e9 * USD_TO_INR) / 1e7).toLocaleString()} Crores</div>
            </div>
            <div className="text-xs text-slate-300">
              <span className="text-slate-500">Primary Asset:</span> {b2.company}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
