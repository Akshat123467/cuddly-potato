/* BillionaireWatch Web Worker — Off-Thread Per-Second Wealth Engine */
'use strict';

let currency = 'USD';
let fxInr = 92.44;
let fxEur = 0.9108;
let sessionStart = Date.now();
let focusId = 'elon-musk';
let modalId = null;
let totalPerSecUsd = 0;
let isHidden = false;
let timerId = null;

/** @type {Map<string, { baseUsdB: number, perSecUsd: number }>} */
const ratesMap = new Map();
/** @type {string[]} */
let visibleIds = [];

const INT_FMT = {
  USD: new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }),
  EUR: new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }),
  INR: new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })
};

const DEC_FMT = {
  USD: new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
  EUR: new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
  INR: new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
};

function getMultiplier() {
  if (currency === 'INR') return fxInr;
  if (currency === 'EUR') return fxEur;
  return 1;
}

function getSymbol() {
  if (currency === 'INR') return '₹';
  if (currency === 'EUR') return '€';
  return '$';
}

function formatWholeCurrency(usdUnits) {
  const mult = getMultiplier();
  const sym = getSymbol();
  return sym + INT_FMT[currency].format(Math.round(usdUnits * mult));
}

function formatLiveAccrued(usdUnits) {
  const mult = getMultiplier();
  const sym = getSymbol();
  const val = usdUnits * mult;
  if (val < 100) {
    return '+' + sym + DEC_FMT[currency].format(val);
  }
  return '+' + sym + INT_FMT[currency].format(Math.round(val));
}

function emitTick() {
  if (isHidden || ratesMap.size === 0) return;

  const elapsedSec = Math.max(0, (Date.now() - sessionStart) / 1000);
  const focusEntry = ratesMap.get(focusId);

  let worthText = '';
  let accruedText = '';
  if (focusEntry) {
    const accruedUsd = elapsedSec * focusEntry.perSecUsd;
    worthText = formatWholeCurrency(focusEntry.baseUsdB * 1e9 + accruedUsd);
    accruedText = formatLiveAccrued(accruedUsd);
  }

  const combinedText = totalPerSecUsd > 0 ? formatLiveAccrued(elapsedSec * totalPerSecUsd) : '';

  let modalEarnedText = '';
  let modalWorthText = '';
  if (modalId) {
    const mEntry = ratesMap.get(modalId);
    if (mEntry) {
      const mAccrued = elapsedSec * mEntry.perSecUsd;
      modalEarnedText = formatLiveAccrued(mAccrued);
      modalWorthText = formatWholeCurrency(mEntry.baseUsdB * 1e9 + mAccrued);
    }
  }

  const items = [];
  for (let i = 0; i < visibleIds.length; i++) {
    const id = visibleIds[i];
    const entry = ratesMap.get(id);
    if (entry) {
      items.push({ id: id, text: formatLiveAccrued(elapsedSec * entry.perSecUsd) });
    }
  }

  self.postMessage({
    type: 'tick',
    worthText: worthText,
    accruedText: accruedText,
    combinedText: combinedText,
    modalEarnedText: modalEarnedText,
    modalWorthText: modalWorthText,
    items: items
  });
}

function startLoop() {
  if (timerId !== null) return;
  timerId = setInterval(emitTick, 160);
}

function stopLoop() {
  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }
}

self.onmessage = function (e) {
  const msg = e.data || {};
  switch (msg.type) {
    case 'init': {
      ratesMap.clear();
      let sum = 0;
      const list = Array.isArray(msg.rates) ? msg.rates : [];
      for (let i = 0; i < list.length; i++) {
        const r = list[i];
        const isLegacy = Boolean(r.isLegacyEstate) || Number(r.perSecUsd) === 0;
        const perSec = isLegacy ? 0 : Math.max(10, Number(r.perSecUsd) || 10);
        ratesMap.set(r.id, {
          baseUsdB: Number(r.baseUsdB) || 0,
          perSecUsd: perSec
        });
        sum += perSec;
      }
      totalPerSecUsd = Number(msg.totalPerSecUsd) || sum;
      if (msg.currency) currency = msg.currency;
      if (msg.fxInr) fxInr = Number(msg.fxInr);
      if (msg.fxEur) fxEur = Number(msg.fxEur);
      if (msg.sessionStart) sessionStart = Number(msg.sessionStart);
      if (msg.focusId) focusId = msg.focusId;
      if (msg.modalId !== undefined) modalId = msg.modalId;
      if (Array.isArray(msg.visibleIds)) visibleIds = msg.visibleIds;
      emitTick();
      if (!isHidden) startLoop();
      break;
    }
    case 'subscribe': {
      visibleIds = Array.isArray(msg.visibleIds) ? msg.visibleIds : [];
      emitTick();
      break;
    }
    case 'currency': {
      if (msg.currency) currency = msg.currency;
      if (msg.fxInr) fxInr = Number(msg.fxInr);
      if (msg.fxEur) fxEur = Number(msg.fxEur);
      emitTick();
      break;
    }
    case 'focus': {
      if (msg.focusId) focusId = msg.focusId;
      emitTick();
      break;
    }
    case 'modal': {
      modalId = msg.modalId || null;
      emitTick();
      break;
    }
    case 'reset': {
      sessionStart = Number(msg.sessionStart) || Date.now();
      emitTick();
      break;
    }
    case 'visibility': {
      isHidden = Boolean(msg.hidden);
      if (isHidden) {
        stopLoop();
      } else {
        emitTick();
        startLoop();
      }
      break;
    }
  }
};
