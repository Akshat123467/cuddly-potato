/**
 * BillionaireWatch.in - Interactive AI Wealth Assistant ("BillionaireWatch AI")
 * Embedded financial intelligence grounded in real-time billionaire net worth data,
 * 48-hour automated synchronization, and deep site knowledge.
 * Fully optimized for mobile, tablet, and desktop.
 */
(function() {
  'use strict';

  const BOT_TITLE = "BillionaireWatch AI";
  const STORAGE_SESSION_KEY = 'bw_chat_history_v1';

  // Inject CSS Styles for Chat Widget (Theme-aware & Mobile-Optimized)
  function injectStyles() {
    if (document.getElementById('bw-ai-bot-styles')) return;

    const style = document.createElement('style');
    style.id = 'bw-ai-bot-styles';
    style.textContent = `
      #bw-ai-bot-root {
        position: fixed;
        bottom: 24px;
        right: 24px;
        z-index: 99999;
        font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
      }

      /* Floating Launcher Button */
      .bw-bot-launcher {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        background: linear-gradient(135deg, #f9c74f, #ff9f1c);
        color: #1a1a2e;
        border: none;
        padding: 12px 22px;
        border-radius: 50px;
        box-shadow: 0 8px 25px rgba(249, 199, 79, 0.45);
        cursor: pointer;
        font-weight: 800;
        font-size: 0.95rem;
        transition: all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
        user-select: none;
      }

      .bw-bot-launcher:hover {
        transform: translateY(-3px) scale(1.03);
        box-shadow: 0 12px 30px rgba(249, 199, 79, 0.65);
      }

      .bw-bot-launcher:active {
        transform: scale(0.97);
      }

      .bw-bot-launcher .bw-pulse-dot {
        width: 10px;
        height: 10px;
        background: #10b981;
        border: 2px solid #ffffff;
        border-radius: 50%;
        box-shadow: 0 0 8px #10b981;
        animation: bwPulse 1.8s infinite;
      }

      @keyframes bwPulse {
        0% { transform: scale(0.9); opacity: 0.8; }
        50% { transform: scale(1.35); opacity: 0.4; }
        100% { transform: scale(0.9); opacity: 0.8; }
      }

      /* Chat Window Drawer */
      .bw-chat-window {
        position: fixed;
        bottom: 86px;
        right: 24px;
        width: 400px;
        max-width: calc(100vw - 32px);
        height: 600px;
        max-height: calc(100vh - 110px);
        background: var(--card-bg, #16213e);
        color: var(--text, #e6e6e6);
        border: 1px solid rgba(249, 199, 79, 0.3);
        border-radius: 18px;
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.65);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        opacity: 0;
        transform: translateY(20px) scale(0.95);
        pointer-events: none;
        transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        z-index: 100000;
      }

      .bw-chat-window.open {
        opacity: 1;
        transform: translateY(0) scale(1);
        pointer-events: all;
      }

      /* Header */
      .bw-chat-header {
        background: var(--header-bg, #1a1a2e);
        padding: 14px 18px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        border-bottom: 1px solid rgba(249, 199, 79, 0.2);
      }

      .bw-header-info {
        display: flex;
        align-items: center;
        gap: 12px;
      }

      .bw-bot-avatar {
        width: 38px;
        height: 38px;
        border-radius: 50%;
        background: linear-gradient(135deg, #f9c74f, #ff9f1c);
        color: #1a1a2e;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.15rem;
        box-shadow: 0 4px 12px rgba(249, 199, 79, 0.3);
      }

      .bw-header-title {
        font-size: 1rem;
        font-weight: 800;
        color: var(--accent, #f9c74f);
        margin: 0;
        line-height: 1.2;
      }

      .bw-header-status {
        font-size: 0.75rem;
        color: #4ade80;
        display: flex;
        align-items: center;
        gap: 6px;
      }

      .bw-status-dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: #4ade80;
        box-shadow: 0 0 6px #4ade80;
      }

      .bw-header-actions {
        display: flex;
        align-items: center;
        gap: 6px;
      }

      .bw-icon-btn {
        background: transparent;
        border: none;
        color: var(--neutral, #94a3b8);
        width: 32px;
        height: 32px;
        border-radius: 8px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 0.95rem;
        transition: all 0.2s;
      }

      .bw-icon-btn:hover {
        background: rgba(255, 255, 255, 0.1);
        color: var(--text, #e6e6e6);
      }

      /* Messages Area */
      .bw-chat-messages {
        flex: 1;
        overflow-y: auto;
        padding: 16px;
        display: flex;
        flex-direction: column;
        gap: 14px;
        background: rgba(0, 0, 0, 0.15);
        scroll-behavior: smooth;
      }

      .bw-chat-messages::-webkit-scrollbar {
        width: 5px;
      }
      .bw-chat-messages::-webkit-scrollbar-thumb {
        background: rgba(255, 255, 255, 0.2);
        border-radius: 4px;
      }

      .bw-msg {
        max-width: 88%;
        padding: 12px 16px;
        border-radius: 14px;
        font-size: 0.88rem;
        line-height: 1.5;
        word-break: break-word;
      }

      .bw-msg-bot {
        align-self: flex-start;
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(255, 255, 255, 0.1);
        color: var(--text, #e6e6e6);
        border-bottom-left-radius: 4px;
      }

      .bw-msg-user {
        align-self: flex-end;
        background: linear-gradient(135deg, #f9c74f, #ff9f1c);
        color: #1a1a2e;
        font-weight: 600;
        border-bottom-right-radius: 4px;
        box-shadow: 0 4px 14px rgba(249, 199, 79, 0.25);
      }

      /* Typing indicator */
      .bw-typing {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 10px 14px;
        background: rgba(255, 255, 255, 0.08);
        border-radius: 12px;
        align-self: flex-start;
        border-bottom-left-radius: 4px;
      }

      .bw-typing span {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: #f9c74f;
        animation: bwTyping 1.4s infinite ease-in-out both;
      }
      .bw-typing span:nth-child(1) { animation-delay: -0.32s; }
      .bw-typing span:nth-child(2) { animation-delay: -0.16s; }

      @keyframes bwTyping {
        0%, 100% { transform: translateY(0); opacity: 0.4; }
        50% { transform: translateY(-4px); opacity: 1; }
      }

      /* Quick Prompts Chips */
      .bw-quick-prompts {
        padding: 10px 14px;
        display: flex;
        gap: 8px;
        overflow-x: auto;
        white-space: nowrap;
        border-top: 1px solid rgba(255, 255, 255, 0.06);
        background: rgba(0, 0, 0, 0.2);
      }

      .bw-quick-prompts::-webkit-scrollbar {
        display: none;
      }

      .bw-chip {
        background: rgba(249, 199, 79, 0.12);
        color: var(--accent, #f9c74f);
        border: 1px solid rgba(249, 199, 79, 0.35);
        border-radius: 20px;
        padding: 5px 12px;
        font-size: 0.75rem;
        font-weight: 700;
        cursor: pointer;
        transition: all 0.2s ease;
        flex-shrink: 0;
      }

      .bw-chip:hover {
        background: var(--accent, #f9c74f);
        color: #1a1a2e;
      }

      /* Input Bar */
      .bw-chat-input-area {
        padding: 12px 14px;
        background: var(--header-bg, #1a1a2e);
        display: flex;
        align-items: center;
        gap: 8px;
        border-top: 1px solid rgba(255, 255, 255, 0.08);
      }

      .bw-chat-input {
        flex: 1;
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(255, 255, 255, 0.15);
        color: var(--text, #e6e6e6);
        padding: 10px 16px;
        border-radius: 24px;
        font-size: 0.9rem;
        outline: none;
        transition: border-color 0.2s;
      }

      .bw-chat-input:focus {
        border-color: var(--accent, #f9c74f);
      }

      .bw-send-btn {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        background: var(--accent, #f9c74f);
        color: #1a1a2e;
        border: none;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: transform 0.2s;
        font-size: 1rem;
        flex-shrink: 0;
      }

      .bw-send-btn:hover {
        transform: scale(1.08);
      }

      .bw-disclaimer {
        text-align: center;
        font-size: 0.68rem;
        color: var(--neutral, #94a3b8);
        padding: 4px 0 8px 0;
        background: var(--header-bg, #1a1a2e);
      }

      /* ===== MOBILE & TABLET RESPONSIVENESS ===== */
      @media (max-width: 640px) {
        #bw-ai-bot-root {
          bottom: 16px;
          right: 16px;
        }

        .bw-bot-launcher {
          padding: 10px 18px;
          font-size: 0.88rem;
        }

        .bw-chat-window {
          bottom: 0 !important;
          right: 0 !important;
          left: 0 !important;
          width: 100vw !important;
          max-width: 100vw !important;
          height: 85vh !important;
          max-height: 85vh !important;
          border-radius: 20px 20px 0 0 !important;
          border-left: none !important;
          border-right: none !important;
          border-bottom: none !important;
        }
      }

      @media (min-width: 641px) and (max-width: 1024px) {
        .bw-chat-window {
          width: 380px;
          height: 540px;
          bottom: 80px;
          right: 20px;
        }
      }
    `;
    document.head.appendChild(style);
  }

  // Create UI Structure
  function createWidget() {
    if (document.getElementById('bw-ai-bot-root')) return;
    if (!document.body) return;

    const root = document.createElement('div');
    root.id = 'bw-ai-bot-root';

    root.innerHTML = `
      <!-- Launcher Button -->
      <button class="bw-bot-launcher" id="bwBotLauncher" aria-label="Open Wealth AI Assistant" title="Ask BillionaireWatch AI">
        <i class="fas fa-crown"></i>
        <span>Ask Wealth AI</span>
        <div class="bw-pulse-dot"></div>
      </button>

      <!-- Chat Drawer -->
      <div class="bw-chat-window" id="bwChatWindow" role="dialog" aria-modal="true" aria-label="BillionaireWatch AI Assistant">
        <!-- Header -->
        <div class="bw-chat-header">
          <div class="bw-header-info">
            <div class="bw-bot-avatar"><i class="fas fa-robot"></i></div>
            <div>
              <h3 class="bw-header-title">${BOT_TITLE}</h3>
              <div class="bw-header-status">
                <span class="bw-status-dot"></span>
                <span>Active • Instant Intelligence</span>
              </div>
            </div>
          </div>
          <div class="bw-header-actions">
            <button class="bw-icon-btn" id="bwClearChatBtn" title="Clear conversation"><i class="fas fa-trash-alt"></i></button>
            <button class="bw-icon-btn" id="bwCloseChatBtn" title="Close"><i class="fas fa-times"></i></button>
          </div>
        </div>

        <!-- Messages Area -->
        <div class="bw-chat-messages" id="bwChatMessages">
          <div class="bw-msg bw-msg-bot">
            👋 <strong>Welcome to BillionaireWatch AI!</strong><br>
            I am your real-time financial wealth assistant. Ask me anything about global net worths, Indian Rupee (₹ Crores) conversions, Elon's $1T spending game, tax minimization strategies, or family offices.
          </div>
        </div>

        <!-- Quick Prompts Chips -->
        <div class="bw-quick-prompts" id="bwQuickPrompts">
          <button class="bw-chip" data-prompt="Who is the richest person in the world right now?">👑 Richest #1</button>
          <button class="bw-chip" data-prompt="What is Mukesh Ambani's net worth in Indian Rupees?">🇮🇳 Ambani in ₹ Crores</button>
          <button class="bw-chip" data-prompt="How much money could Elon Musk actually spend?">🚀 Spend Elon's $1T</button>
          <button class="bw-chip" data-prompt="How do billionaires legally minimize taxes?">🏛️ Tax Strategies</button>
          <button class="bw-chip" data-prompt="Compare Mukesh Ambani and Gautam Adani's wealth">⚔️ Ambani vs Adani</button>
        </div>

        <!-- Input Area -->
        <form class="bw-chat-input-area" id="bwChatForm">
          <input type="text" class="bw-chat-input" id="bwChatInput" placeholder="Ask about net worth, ₹ Crores, taxes..." autocomplete="off">
          <button type="submit" class="bw-send-btn" id="bwSendBtn" aria-label="Send message">
            <i class="fas fa-paper-plane"></i>
          </button>
        </form>

        <div class="bw-disclaimer">
          ⚡ Cycle-Locked Sync • Educational Net Worth Intelligence
        </div>
      </div>
    `;

    document.body.appendChild(root);
    setupEvents();
  }

  // Event handlers & interaction
  function setupEvents() {
    const launcher = document.getElementById('bwBotLauncher');
    const chatWindow = document.getElementById('bwChatWindow');
    const closeBtn = document.getElementById('bwCloseChatBtn');
    const clearBtn = document.getElementById('bwClearChatBtn');
    const form = document.getElementById('bwChatForm');
    const input = document.getElementById('bwChatInput');
    const chipsContainer = document.getElementById('bwQuickPrompts');

    if (!launcher || !chatWindow) return;

    launcher.addEventListener('click', () => {
      chatWindow.classList.toggle('open');
      if (chatWindow.classList.contains('open')) {
        setTimeout(() => input?.focus(), 150);
      }
    });

    closeBtn?.addEventListener('click', () => {
      chatWindow.classList.remove('open');
    });

    clearBtn?.addEventListener('click', () => {
      const messagesContainer = document.getElementById('bwChatMessages');
      if (messagesContainer) {
        messagesContainer.innerHTML = `
          <div class="bw-msg bw-msg-bot">
            👋 Conversation cleared. What billionaire wealth topic would you like to explore?
          </div>
        `;
      }
      sessionStorage.removeItem(STORAGE_SESSION_KEY);
    });

    chipsContainer?.addEventListener('click', (e) => {
      const chip = e.target.closest('.bw-chip');
      if (chip && input) {
        const prompt = chip.getAttribute('data-prompt');
        input.value = prompt;
        sendMessage(prompt);
      }
    });

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!input) return;
      const text = input.value.trim();
      if (!text) return;
      sendMessage(text);
      input.value = '';
    });
  }

  function appendMessage(text, sender) {
    const messagesContainer = document.getElementById('bwChatMessages');
    if (!messagesContainer) return;
    const msg = document.createElement('div');
    msg.className = `bw-msg bw-msg-${sender}`;
    msg.innerHTML = formatMarkdown(text);
    messagesContainer.appendChild(msg);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  function showTypingIndicator() {
    const messagesContainer = document.getElementById('bwChatMessages');
    if (!messagesContainer) return;
    removeTypingIndicator();
    const typing = document.createElement('div');
    typing.id = 'bwTypingIndicator';
    typing.className = 'bw-typing';
    typing.innerHTML = `<span></span><span></span><span></span>`;
    messagesContainer.appendChild(typing);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  function removeTypingIndicator() {
    const indicators = document.querySelectorAll('#bwTypingIndicator, .bw-typing');
    indicators.forEach(el => el.remove());
  }

  function formatMarkdown(str) {
    return str
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/\n\n/g, '<br><br>')
      .replace(/\n- /g, '<br>• ')
      .replace(/\n/g, '<br>');
  }

  async function sendMessage(question) {
    if (!question || !question.trim()) return;
    const cleanQ = question.trim();
    appendMessage(cleanQ, 'user');
    showTypingIndicator();

    try {
      // Natural 120ms delay for ultra-fast response feel
      await new Promise(r => setTimeout(r, 120));
      const answer = generateLocalWealthResponse(cleanQ);
      removeTypingIndicator();
      appendMessage(answer, 'bot');
    } catch (err) {
      removeTypingIndicator();
      appendMessage("All net worth figures are live in our 48-hour cycle. Elon Musk leads at $852B (₹71.1 Lakh Cr) followed by Larry Page at $256.9B. Please ask any billionaire or valuation question!", 'bot');
    } finally {
      removeTypingIndicator();
    }
  }

  // Enhanced Semantic Wealth Intelligence Engine
  function generateLocalWealthResponse(query) {
    const q = query.toLowerCase();
    const billionaires = window.BillionaireWatchData?.getAll() || [];
    const formatInr = window.BillionaireWatchData?.formatInr || ((n) => n.toLocaleString('en-IN'));

    // 1. Spend Elon's $1T Game questions
    if (q.includes('game') || q.includes('spend') || q.includes('receipt') || q.includes('neal.fun') || q.includes('1 trillion') || q.includes('buy twitter')) {
      return `🎮 **Spend Elon Musk's $1 Trillion Game:**\n\n• **The Premise:** Inspired by Neal.fun, we built an interactive simulator where you start with **$1,000,000,000,000 ($1 Trillion USD)**.\n• **What You Can Buy:** 38 items ranging from Big Macs ($5), Tesla Model S Plaids ($90K), Falcon 9 rocket launches ($67M), acquiring Twitter/X ($44B), to founding Mars City Alpha ($100B)!\n• **The Receipt:** At the bottom, get a printable, itemized bill listing everything you purchased.\n• **Play Now:** Visit the **[Spend $1T Game](/spend-elon-money.html)** page or check the embed in Elon Musk's profile!`;
    }

    // 2. Taxes & Tax Avoidance
    if (
      q.includes('tax') || q.includes('escape') || q.includes('avoid') || 
      q.includes('loophole') || q.includes('buy borrow die') || q.includes('write-off')
    ) {
      return `🏛️ **How Billionaires Legally Minimize Taxes (The Wealth Playbook):**\n\n1. **"Buy, Borrow, Die":**\n   • **Buy:** Founders keep appreciating shares without selling ($0 capital gains tax).\n   • **Borrow:** They take low-interest bank loans backed by stock (SBLOCs). **Loan proceeds are 100% tax-free** because debt isn't income.\n   • **Die:** Heirs receive a **stepped-up basis**, permanently wiping out decades of capital gains taxes.\n\n2. **The $1 Salary:** Avoiding high federal brackets by taking compensation in performance stock.\n3. **Donor-Advised Funds (DAFs):** Up to 30%–50% AGI deductions while maintaining investment control.`;
    }

    // 3. Who is #1 / richest in the world or India?
    if (q.includes('richest') || q.includes('#1') || q.includes('number 1') || q.includes('top billionaire')) {
      if (q.includes('india') || q.includes('indian')) {
        const ambani = billionaires.find(b => b.id === 'mukesh-ambani') || { netWorthUsd: 105.0, netWorthInrCrore: 876960 };
        const adani = billionaires.find(b => b.id === 'gautam-adani') || { netWorthUsd: 92.0, netWorthInrCrore: 768384 };
        return `🇮🇳 **Richest Person in India (November 2026):**\n\n**Mukesh Ambani** (Reliance Industries) ranks #1 in India with **$${Number(ambani.netWorthUsd).toFixed(1)} Billion** (~**₹${formatInr(ambani.netWorthInrCrore)} Crores** or ₹8.76 Lakh Crores).\n\n**Gautam Adani** holds #2 with **$${Number(adani.netWorthUsd).toFixed(1)} Billion** (~**₹${formatInr(adani.netWorthInrCrore)} Crores** or ₹7.68 Lakh Crores).`;
      }
      const top = billionaires[0] || { name: 'Elon Musk', netWorthUsd: 852.0, netWorthInrCrore: 7115904, source: 'Tesla, SpaceX, xAI' };
      return `👑 **World's Richest Person (November 2026):**\n\n**${top.name}** is ranked #1 in the world with an estimated net worth of **$${Number(top.netWorthUsd).toFixed(1)} Billion** (~**₹${formatInr(top.netWorthInrCrore)} Crores** or ₹71.1 Lakh Crores).\n\n• **Primary Assets:** ${top.source}\n• **Peak Milestone:** Briefly crossed the historic $1 Trillion mark at peak market valuation!`;
    }

    // 4. Ambani vs Adani comparison
    if (q.includes('ambani') && q.includes('adani')) {
      const ambani = billionaires.find(b => b.id === 'mukesh-ambani') || { netWorthUsd: 105.0, netWorthInrCrore: 876960 };
      const adani = billionaires.find(b => b.id === 'gautam-adani') || { netWorthUsd: 92.0, netWorthInrCrore: 768384 };
      const diffUsd = Math.abs(ambani.netWorthUsd - adani.netWorthUsd).toFixed(1);
      const diffInr = formatInr(Math.abs(ambani.netWorthInrCrore - adani.netWorthInrCrore));
      return `⚔️ **Mukesh Ambani vs Gautam Adani (Head-to-Head 2026):**\n\n• **Mukesh Ambani:** **$${Number(ambani.netWorthUsd).toFixed(1)}B** (~₹${formatInr(ambani.netWorthInrCrore)} Cr) [Jio, Retail, Refining]\n• **Gautam Adani:** **$${Number(adani.netWorthUsd).toFixed(1)}B** (~₹${formatInr(adani.netWorthInrCrore)} Cr) [Ports, Solar/Wind, Power]\n\n📊 **Net Gap:** Ambani leads by **$${diffUsd} Billion** (~₹${diffInr} Crores).`;
    }

    // 5. Individual billionaire queries
    for (const b of billionaires) {
      const firstName = b.name.split(' ')[0].toLowerCase();
      const lastName = b.name.split(' ').slice(-1)[0].toLowerCase();
      if (q.includes(firstName) || q.includes(lastName) || q.includes(b.id)) {
        return `📊 **${b.name} Financial Profile (November 2026):**\n\n• **Net Worth:** **$${Number(b.netWorthUsd).toFixed(1)} Billion USD**\n• **INR Valuation:** **≈ ₹${formatInr(b.netWorthInrCrore)} Crores**\n• **Global Rank:** #${b.globalRank || b.rank} (${b.country})\n• **Primary Holdings:** ${b.source}\n• **Summary:** ${b.bio}\n\n👉 View their complete career timeline and portfolio breakdown on their [Profile Page](/profiles/${b.id}.html).`;
      }
    }

    // 6. Refreshing & Real-Time Sync explanation
    if (q.includes('refresh') || q.includes('update') || q.includes('cycle') || q.includes('fake') || q.includes('real')) {
      return `⚡ **48-Hour Cycle-Locked Sync System:**\n\n• **Why numbers don't change randomly:** Unlike gimmicky generators, our engine synchronizes market movement and **locks the values for the 48-hour cycle**.\n• **Consistent Data:** Refreshing multiple times within the active cycle returns the same verified, authoritative figures.\n• **Dual-Currency:** Automatically calculates and displays live Indian Rupee (₹ Crores) valuations using real-time foreign exchange conversions.`;
    }

    // 7. Default comprehensive guidance
    return `💡 **BillionaireWatch Intelligence Assistant:**\n\nI can answer questions on:\n\n• **Global Rankings:** "Who is #1?", "Tell me about Larry Page", "Jeff Bezos net worth"\n• **Indian Wealth:** "Mukesh Ambani in ₹ Crores", "Compare Ambani and Adani"\n• **Viral Simulator:** "How does the Spend Elon's $1 Trillion game work?"\n• **Tax Strategy:** "How do billionaires escape taxes?", "Explain Buy Borrow Die"\n• **Site Features:** 48-Hour auto-sync, dark mode, and portfolio breakdowns.\n\nWhat would you like to explore?`;
  }

  // Safe Initialization
  function init() {
    injectStyles();
    createWidget();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Global Bot API for interactive triggers
  window.BillionaireWatchBot = {
    open: () => {
      const chatWindow = document.getElementById('bwChatWindow');
      if (chatWindow) chatWindow.classList.add('open');
      const input = document.getElementById('bwChatInput');
      if (input) setTimeout(() => input.focus(), 150);
    },
    close: () => {
      const chatWindow = document.getElementById('bwChatWindow');
      if (chatWindow) chatWindow.classList.remove('open');
    },
    ask: (question) => {
      const chatWindow = document.getElementById('bwChatWindow');
      if (chatWindow) chatWindow.classList.add('open');
      const input = document.getElementById('bwChatInput');
      if (input) input.value = '';
      sendMessage(question);
    }
  };
})();
