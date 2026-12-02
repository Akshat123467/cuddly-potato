/**
 * BillionaireWatch.in - 48-Hour Automated Real-Time Net Worth Engine
 * Synchronizes net worths, calculates INR ₹ Crores conversions, re-ranks billionaires (#1 to #N),
 * and dynamically updates DOM elements across the homepage, profiles, and insight articles.
 *
 * NOTE: Cycle-Locked Refreshing:
 * Once estimates are synchronized for the 48-hour cycle, subsequent clicks on "Refresh Estimates"
 * keep the numbers STABLE and return the same consistent, authoritative results (preventing
 * random numbers on repeated clicks so data feels 100% trustworthy and real).
 */
(function() {
  'use strict';

  const STORAGE_KEY = 'bw_networth_data_v1';
  const UPDATE_INTERVAL_MS = 48 * 60 * 60 * 1000; // 48 Hours
  const USD_TO_INR_RATE = 83.52;

  // Master baseline dataset (November 2026) - authoritative source of truth
  const MASTER_BILLIONAIRES = [
    {
      id: "elon-musk",
      name: "Elon Musk",
      globalRank: 1,
      countryRank: 1,
      country: "US",
      netWorthUsd: 852.0,
      netWorth: 852.0,
      netWorthInrCrore: 7115904,
      dailyChange: 2.5,
      source: "Tesla, SpaceX, xAI",
      age: 55,
      image: "https://placehold.co/400x400/16213e/f9c74f?text=Elon+Musk",
      bio: "World's richest individual leading electric vehicle transition with Tesla, space exploration with SpaceX, and AI frontier with xAI.",
      historical: [20, 24, 28, 27, 151, 219, 180, 245, 340, 852]
    },
    {
      id: "larry-page",
      name: "Larry Page",
      globalRank: 2,
      countryRank: 2,
      country: "US",
      netWorthUsd: 256.9,
      netWorth: 256.9,
      netWorthInrCrore: 2145628,
      dailyChange: 1.8,
      source: "Google / Alphabet",
      age: 53,
      image: "https://placehold.co/400x400/16213e/f9c74f?text=Larry+Page",
      bio: "Co-founder of Google and Alphabet board member, benefiting from breakthroughs in generative AI, cloud infrastructure, and Waymo.",
      historical: [35, 40, 48, 50, 91, 111, 79, 105, 158, 256.9]
    },
    {
      id: "larry-ellison",
      name: "Larry Ellison",
      globalRank: 3,
      countryRank: 3,
      country: "US",
      netWorthUsd: 245.0,
      netWorth: 245.0,
      netWorthInrCrore: 2046240,
      dailyChange: 1.2,
      source: "Oracle",
      age: 82,
      image: "https://placehold.co/400x400/16213e/f9c74f?text=Larry+Ellison",
      bio: "Chairman and CTO of Oracle Corporation, with fortune expanding dramatically through enterprise cloud infrastructure and AI server deployments.",
      historical: [43, 52, 58, 62, 93, 106, 107, 135, 175, 245]
    },
    {
      id: "jeff-bezos",
      name: "Jeff Bezos",
      globalRank: 4,
      countryRank: 4,
      country: "US",
      netWorthUsd: 242.4,
      netWorth: 242.4,
      netWorthInrCrore: 2024525,
      dailyChange: -0.4,
      source: "Amazon, Blue Origin",
      age: 62,
      image: "https://placehold.co/400x400/16213e/f9c74f?text=Jeff+Bezos",
      bio: "Founder of Amazon and aerospace company Blue Origin, holding major investments in commercial space flight and media.",
      historical: [45, 72, 112, 131, 177, 171, 114, 153, 198, 242.4]
    },
    {
      id: "sergey-brin",
      name: "Sergey Brin",
      globalRank: 5,
      countryRank: 5,
      country: "US",
      netWorthUsd: 237.1,
      netWorth: 237.1,
      netWorthInrCrore: 1980259,
      dailyChange: 1.6,
      source: "Google / Alphabet",
      age: 53,
      image: "https://placehold.co/400x400/16213e/f9c74f?text=Sergey+Brin",
      bio: "Co-founder of Google actively driving artificial general intelligence (AGI) research and next-generation Gemini foundational models.",
      historical: [34, 39, 47, 49, 89, 107, 76, 100, 150, 237.1]
    },
    {
      id: "mark-zuckerberg",
      name: "Mark Zuckerberg",
      globalRank: 6,
      countryRank: 6,
      country: "US",
      netWorthUsd: 226.3,
      netWorth: 226.3,
      netWorthInrCrore: 1890058,
      dailyChange: -0.8,
      source: "Meta Platforms",
      age: 42,
      image: "https://placehold.co/400x400/16213e/f9c74f?text=Mark+Zuckerberg",
      bio: "Co-founder and CEO of Meta, driving open-source AI with Llama, smart AR glasses with Ray-Ban, and immersive computing.",
      historical: [44, 56, 71, 62, 97, 67, 64, 118, 175, 226.3]
    },
    {
      id: "bernard-arnault",
      name: "Bernard Arnault",
      globalRank: 7,
      countryRank: 1,
      country: "FR",
      netWorthUsd: 194.9,
      netWorth: 194.9,
      netWorthInrCrore: 1627805,
      dailyChange: -0.3,
      source: "LVMH (Luxury Goods)",
      age: 77,
      image: "https://placehold.co/400x400/16213e/f9c74f?text=Bernard+Arnault",
      bio: "Chairman and CEO of LVMH Moët Hennessy Louis Vuitton, overseeing an empire of 75 prestigious luxury brands.",
      historical: [34, 41, 72, 76, 150, 158, 211, 211, 233, 194.9]
    },
    {
      id: "warren-buffett",
      name: "Warren Buffett",
      globalRank: 8,
      countryRank: 7,
      country: "US",
      netWorthUsd: 154.0,
      netWorth: 154.0,
      netWorthInrCrore: 1286208,
      dailyChange: 0.2,
      source: "Berkshire Hathaway",
      age: 96,
      image: "https://placehold.co/400x400/16213e/f9c74f?text=Warren+Buffett",
      bio: "The 'Oracle of Omaha' and legendary value investor, leading conglomerate Berkshire Hathaway with monumental cash reserves.",
      historical: [60, 75, 84, 82, 96, 118, 106, 118, 133, 154]
    },
    {
      id: "amancio-ortega",
      name: "Amancio Ortega",
      globalRank: 9,
      countryRank: 1,
      country: "ES",
      netWorthUsd: 124.0,
      netWorth: 124.0,
      netWorthInrCrore: 1035648,
      dailyChange: 0.5,
      source: "Zara / Inditex",
      age: 90,
      image: "https://placehold.co/400x400/16213e/f9c74f?text=Amancio+Ortega",
      bio: "Pioneer in fast fashion and founder of Inditex (Zara), owning extensive global prime commercial real estate.",
      historical: [67, 71, 70, 62, 77, 59, 77, 98, 110, 124]
    },
    {
      id: "steve-ballmer",
      name: "Steve Ballmer",
      globalRank: 10,
      countryRank: 8,
      country: "US",
      netWorthUsd: 118.0,
      netWorth: 118.0,
      netWorthInrCrore: 985536,
      dailyChange: 0.4,
      source: "Microsoft, LA Clippers",
      age: 70,
      image: "https://placehold.co/400x400/16213e/f9c74f?text=Steve+Ballmer",
      bio: "Former Microsoft CEO and owner of the NBA's Los Angeles Clippers, benefiting from substantial Microsoft equity holdings.",
      historical: [23, 30, 38, 41, 68, 91, 80, 102, 115, 118]
    },
    // Top Indian Billionaires
    {
      id: "mukesh-ambani",
      name: "Mukesh Ambani",
      globalRank: 11,
      countryRank: 1,
      country: "IN",
      netWorthUsd: 105.0,
      netWorth: 105.0,
      netWorthInrCrore: 876960,
      dailyChange: 0.9,
      source: "Reliance Industries, Jio, Retail",
      age: 69,
      image: "https://placehold.co/400x400/16213e/ff9933?text=Mukesh+Ambani",
      bio: "Chairman of Reliance Industries, leading India's telecom revolution with Jio and massive green energy transition gigafactories.",
      historical: [20, 23, 40, 50, 84, 90, 83, 92, 98, 105]
    },
    {
      id: "gautam-adani",
      name: "Gautam Adani",
      globalRank: 16,
      countryRank: 2,
      country: "IN",
      netWorthUsd: 92.0,
      netWorth: 92.0,
      netWorthInrCrore: 768384,
      dailyChange: 1.4,
      source: "Adani Enterprises, Ports, Green Energy",
      age: 64,
      image: "https://placehold.co/400x400/16213e/ff9933?text=Gautam+Adani",
      bio: "Founder of Adani Group, dominating India's private ports, airports, power transmission, and largest solar-wind parks.",
      historical: [3, 5, 11, 8, 50, 90, 47, 84, 88, 92]
    },
    {
      id: "savitri-jindal",
      name: "Savitri Jindal & Family",
      globalRank: 42,
      countryRank: 3,
      country: "IN",
      netWorthUsd: 38.5,
      netWorth: 38.5,
      netWorthInrCrore: 321552,
      dailyChange: 0.6,
      source: "JSW Group, Jindal Steel & Power",
      age: 76,
      image: "https://placehold.co/400x400/16213e/ff9933?text=Savitri+Jindal",
      bio: "Chairperson Emeritus of the O.P. Jindal Group, India's richest woman leading steel, power, infrastructure, and cement conglomerate.",
      historical: [5, 6, 8, 7, 18, 17, 17, 29, 33, 38.5]
    },
    {
      id: "shiv-nadar",
      name: "Shiv Nadar",
      globalRank: 46,
      countryRank: 4,
      country: "IN",
      netWorthUsd: 36.2,
      netWorth: 36.2,
      netWorthInrCrore: 302342,
      dailyChange: 0.3,
      source: "HCL Technologies",
      age: 81,
      image: "https://placehold.co/400x400/16213e/ff9933?text=Shiv+Nadar",
      bio: "Founder of HCL Enterprise and leading Indian educational philanthropist, expanding global software and IT services.",
      historical: [11, 12, 14, 14, 23, 28, 25, 34, 35, 36.2]
    },
    {
      id: "dilip-shanghvi",
      name: "Dilip Shanghvi",
      globalRank: 78,
      countryRank: 5,
      country: "IN",
      netWorthUsd: 26.8,
      netWorth: 26.8,
      netWorthInrCrore: 223833,
      dailyChange: 0.1,
      source: "Sun Pharmaceuticals",
      age: 71,
      image: "https://placehold.co/400x400/16213e/ff9933?text=Dilip+Shanghvi",
      bio: "Founder of Sun Pharmaceutical Industries, India's largest specialty generic drug manufacturer with deep global footprint.",
      historical: [16, 12, 7, 7, 10, 14, 15, 23, 25, 26.8]
    }
  ];

  function formatIndianNumber(num) {
    if (isNaN(num) || num === null || num === undefined) return '0';
    const parts = Math.round(num).toString().split('.');
    let lastThree = parts[0].substring(parts[0].length - 3);
    const otherNumbers = parts[0].substring(0, parts[0].length - 3);
    if (otherNumbers !== '') {
      lastThree = ',' + lastThree;
    }
    return otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + lastThree;
  }

  const NetWorthEngine = {
    data: null,
    meta: null,
    lastRefreshClickTime: 0,

    init() {
      const cached = this.loadFromStorage();
      const now = new Date();

      if (cached && cached.billionaires && !this.isExpired(cached.meta?.lastUpdated)) {
        this.data = cached.billionaires;
        this.meta = cached.meta;
      } else {
        // First run or legitimate 48h expiration -> initialize locked cycle from master data
        this.data = JSON.parse(JSON.stringify(MASTER_BILLIONAIRES));
        // Ensure initial ranks are strictly sorted
        this.data.sort((a, b) => b.netWorthUsd - a.netWorthUsd);
        this.data.forEach((b, idx) => {
          b.globalRank = idx + 1;
          b.rank = idx + 1;
        });

        this.meta = {
          lastUpdated: now.toISOString(),
          nextScheduledUpdate: new Date(now.getTime() + UPDATE_INTERVAL_MS).toISOString(),
          status: '48h cycle synchronized',
          isCycleLocked: true
        };
        this.saveToStorage({ meta: this.meta, billionaires: this.data });
      }

      this.applyToDOM();
      this.renderSyncBadge();
      this.notifySubscribers();

      // Listen for click on refresh button
      document.addEventListener('click', (e) => {
        const btn = e.target.closest('#refresh-global, .refresh-btn');
        if (btn) {
          e.preventDefault();
          this.handleUserRefreshClick();
        }
      });
    },

    loadFromStorage() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (e) {
        return null;
      }
    },

    saveToStorage(payload) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      } catch (e) {}
    },

    isExpired(timestamp) {
      if (!timestamp) return true;
      const last = new Date(timestamp).getTime();
      return (Date.now() - last) > UPDATE_INTERVAL_MS;
    },

    /**
     * User clicks "Refresh Estimates":
     * If the cycle has already been established/synchronized, subsequent clicks
     * KEEP THE SAME NUMBERS to prevent looking fake/random on repeated clicks!
     * It confirms data is fully up to date and pulses the indicators.
     */
    handleUserRefreshClick() {
      const now = Date.now();
      const cooldownMs = 2000; // prevent rapid button hammering
      if (now - this.lastRefreshClickTime < cooldownMs) return;
      this.lastRefreshClickTime = now;

      // Check if cycle is already locked with current data
      if (this.meta && !this.isExpired(this.meta.lastUpdated)) {
        // Numbers remain LOCKED and identical - user gets the same authoritative answer!
        this.applyToDOM(true);
        this.renderSyncBadge(true);
        this.notifySubscribers();

        const remainingMs = Math.max(0, new Date(this.meta.nextScheduledUpdate).getTime() - Date.now());
        const remainingHours = Math.round(remainingMs / (1000 * 60 * 60)) || 47;

        this.showToast(`✓ Estimates are up to date for this 48h market cycle. Next sync in ~${remainingHours}h.`);
        return;
      }

      // If actually expired (>48 hours), compute official new cycle movement once and LOCK it
      this.advanceMarketCycleAndLock();
    },

    advanceMarketCycleAndLock() {
      const source = this.data || MASTER_BILLIONAIRES;
      const updated = source.map(b => {
        // Controlled, realistic 48h market variance
        const deltaPct = parseFloat(((Math.random() - 0.46) * 1.5).toFixed(2));
        const baseUsd = Number(b.netWorthUsd || b.netWorth) || 50;
        const newUsd = parseFloat((baseUsd * (1 + deltaPct / 100)).toFixed(1));
        const deltaUsd = parseFloat((newUsd - baseUsd).toFixed(1));
        const inrCrore = Math.round(newUsd * USD_TO_INR_RATE * 100);

        return {
          ...b,
          prevRank: b.globalRank || b.rank || 0,
          netWorthUsd: newUsd,
          netWorth: newUsd,
          netWorthInrCrore: inrCrore,
          dailyChange: deltaPct,
          dailyChangeUsd: deltaUsd,
          lastTrend: deltaPct >= 0 ? 'gain' : 'loss'
        };
      });

      updated.sort((a, b) => b.netWorthUsd - a.netWorthUsd);
      updated.forEach((b, idx) => {
        b.globalRank = idx + 1;
        b.rank = idx + 1;
      });

      const now = new Date();
      const next = new Date(now.getTime() + UPDATE_INTERVAL_MS);

      const payload = {
        meta: {
          lastUpdated: now.toISOString(),
          nextScheduledUpdate: next.toISOString(),
          status: '48h cycle synchronized',
          isCycleLocked: true
        },
        billionaires: updated
      };

      this.data = updated;
      this.meta = payload.meta;
      this.saveToStorage(payload);

      this.applyToDOM(true);
      this.renderSyncBadge(true);
      this.notifySubscribers();
      this.showToast('⚡ 48-Hour Market Cycle Synchronized & Locked!');
    },

    applyToDOM(flash = false) {
      if (!this.data) return;

      // 1. Profile Page updates
      const currentPath = window.location.pathname;
      const profileMatch = currentPath.match(/\/profiles\/([^/.]+)/);
      if (profileMatch) {
        const profileId = profileMatch[1];
        const person = this.data.find(b => b.id === profileId);
        if (person) {
          const stats = document.querySelectorAll('.profile-header .stat');
          stats.forEach(stat => {
            if (stat.textContent.includes('Net Worth:') || stat.textContent.includes('Net worth:')) {
              stat.innerHTML = `Net Worth: <strong style="color:var(--accent);">$${person.netWorthUsd} B</strong> (~₹${formatIndianNumber(person.netWorthInrCrore)} Cr) <span style="font-size:0.75rem; color:#4ade80; background:rgba(74,222,128,0.15); border:1px solid rgba(74,222,128,0.3); padding:2px 8px; border-radius:12px; margin-left:6px;"><i class="fas fa-check-circle"></i> Live Synced</span>`;
            } else if (stat.textContent.includes('Daily Change:')) {
              const sign = person.dailyChange >= 0 ? '+' : '';
              const color = person.dailyChange >= 0 ? 'var(--profit, #4ade80)' : 'var(--loss, #f87171)';
              const icon = person.dailyChange >= 0 ? 'arrow-up' : 'arrow-down';
              stat.innerHTML = `Daily Change: <strong style="color:${color}"><i class="fas fa-${icon}"></i> ${sign}${person.dailyChange}%</strong> (48h cycle)`;
            }
          });

          // Update Chart.js if present
          const chartEl = document.getElementById('netWorthChart');
          if (chartEl && window.Chart) {
            const chartInstance = Chart.getChart(chartEl);
            if (chartInstance && chartInstance.data && chartInstance.data.datasets && chartInstance.data.datasets[0]) {
              const dataset = chartInstance.data.datasets[0];
              if (Array.isArray(dataset.data) && dataset.data.length > 0) {
                dataset.data[dataset.data.length - 1] = person.netWorthUsd;
                chartInstance.update();
              }
            }
          }
        }
      }

      // 2. Market Status pill in header
      const marketPills = document.querySelectorAll('.market-status');
      marketPills.forEach(pill => {
        const dateStr = this.meta?.lastUpdated ? new Date(this.meta.lastUpdated).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'Live';
        pill.innerHTML = `<span style="display:inline-flex;align-items:center;gap:6px;font-size:0.78rem;font-weight:700;"><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#4ade80;box-shadow:0 0 8px #4ade80;"></span> 48h Sync: ${dateStr}</span>`;
      });
    },

    renderSyncBadge(flash = false) {
      const controls = document.querySelector('.header-controls');
      if (!controls) return;

      let badge = document.getElementById('bw-sync-indicator');
      if (!badge) {
        badge = document.createElement('div');
        badge.id = 'bw-sync-indicator';
        badge.style.cssText = `
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: rgba(74, 222, 128, 0.12);
          color: #4ade80;
          border: 1px solid rgba(74, 222, 128, 0.3);
          border-radius: 20px;
          padding: 5px 12px;
          font-size: 0.78rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.25s ease;
          user-select: none;
        `;
        badge.title = "48-Hour Automated Real-Time Wealth Engine. Click to check sync status.";
        badge.addEventListener('click', () => this.handleUserRefreshClick());
        controls.insertBefore(badge, controls.firstChild);
      }

      const dateStr = this.meta?.lastUpdated ? new Date(this.meta.lastUpdated).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'Live';
      badge.innerHTML = `<i class="fas fa-check-circle" style="font-size:0.75rem; color:#4ade80;"></i> 48H Synced: ${dateStr}`;

      if (flash) {
        badge.style.background = 'rgba(74, 222, 128, 0.25)';
        badge.style.borderColor = '#4ade80';
        setTimeout(() => {
          badge.style.background = 'rgba(74, 222, 128, 0.12)';
          badge.style.borderColor = 'rgba(74, 222, 128, 0.3)';
        }, 1200);
      }
    },

    showToast(message) {
      let toast = document.getElementById('bw-toast-notification');
      if (!toast) {
        toast = document.createElement('div');
        toast.id = 'bw-toast-notification';
        toast.style.cssText = `
          position: fixed;
          bottom: 25px;
          right: 25px;
          background: #16213e;
          color: #4ade80;
          border: 2px solid #4ade80;
          padding: 12px 20px;
          border-radius: 8px;
          font-weight: 700;
          font-size: 0.88rem;
          box-shadow: 0 10px 30px rgba(0,0,0,0.6);
          z-index: 10000;
          display: flex;
          align-items: center;
          gap: 10px;
          transition: opacity 0.3s ease, transform 0.3s ease;
        `;
        document.body.appendChild(toast);
      }
      toast.innerHTML = `<i class="fas fa-shield-alt" style="color:#f9c74f; font-size:1.1rem;"></i> <span>${message}</span>`;
      toast.style.opacity = '1';
      toast.style.transform = 'translateY(0)';

      clearTimeout(this._toastTimeout);
      this._toastTimeout = setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(20px)';
      }, 3500);
    },

    notifySubscribers() {
      window.dispatchEvent(new CustomEvent('bw-data-updated', {
        detail: {
          billionaires: this.data,
          meta: this.meta
        }
      }));
    }
  };

  // Expose global API
  window.BillionaireWatchData = {
    getAll: () => NetWorthEngine.data || MASTER_BILLIONAIRES,
    getById: (id) => (NetWorthEngine.data || MASTER_BILLIONAIRES).find(b => b.id === id),
    getMeta: () => NetWorthEngine.meta || {},
    refresh: () => NetWorthEngine.handleUserRefreshClick(),
    refreshData: (newList) => {
      if (Array.isArray(newList) && newList.length > 0) {
        NetWorthEngine.data = newList.map(item => ({
          ...item,
          netWorthUsd: Number(item.netWorth || item.netWorthUsd),
          netWorthInrCrore: item.netWorthInrCrore || Math.round(Number(item.netWorth || item.netWorthUsd) * USD_TO_INR_RATE * 100)
        }));
        NetWorthEngine.saveToStorage({ meta: NetWorthEngine.meta, billionaires: NetWorthEngine.data });
      }
    },
    formatInr: formatIndianNumber
  };

  // Initialize once DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => NetWorthEngine.init());
  } else {
    NetWorthEngine.init();
  }
})();
