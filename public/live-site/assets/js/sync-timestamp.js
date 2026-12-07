/* BillionaireWatch Unified Global Timestamp Sync (UTC & IST) */
(function () {
  'use strict';

  var DEFAULT_ISO = '2026-12-06T04:56:00.000Z';
  var lastSyncedIso = '';

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function formatUtcIst(isoInput) {
    var d = new Date(isoInput || DEFAULT_ISO);
    if (isNaN(d.getTime())) d = new Date(DEFAULT_ISO);

    var utcMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    var datePart = utcMonths[d.getUTCMonth()] + ' ' + d.getUTCDate() + ', ' + d.getUTCFullYear();
    var utcTime = pad2(d.getUTCHours()) + ':' + pad2(d.getUTCMinutes()) + ' UTC';

    var istMs = d.getTime() + (330 * 60 * 1000);
    var ist = new Date(istMs);
    var istTime = pad2(ist.getUTCHours()) + ':' + pad2(ist.getUTCMinutes()) + ' IST';

    return {
      iso: d.toISOString(),
      text: 'Last Synced: ' + datePart + ' · ' + utcTime + ' / ' + istTime
    };
  }

  function applyToDom(isoInput) {
    var formatted = formatUtcIst(isoInput);
    lastSyncedIso = formatted.iso;

    var nodes = document.querySelectorAll('#syncStamp, [data-bw-sync-stamp]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var prefix = el.getAttribute('data-sync-prefix') || '';
      var timeEl = document.createElement('time');
      timeEl.setAttribute('datetime', formatted.iso);
      timeEl.textContent = (prefix ? prefix + ' ' : '') + formatted.text;
      el.innerHTML = '';
      el.appendChild(timeEl);
    }
    return formatted;
  }

  function fetchAndSync() {
    var nodes = document.querySelectorAll('#syncStamp, [data-bw-sync-stamp]');
    if (!nodes.length) return;

    if (lastSyncedIso) {
      applyToDom(lastSyncedIso);
      return;
    }

    var p = window.location.pathname || '';
    var basePrefix = (p === '/live-site' || p.indexOf('/live-site/') === 0) ? '/live-site' : '';
    var h = window.location.hostname || '';
    var isApiHost = h === 'localhost' || h === '127.0.0.1' || h.slice(-8) === '.run.app' || h.slice(-12) === '.netlify.app' || h.slice(-11) === '.vercel.app' || h.indexOf('billionairewatch.in') !== -1;

    var loadStatic = function () {
      fetch(basePrefix + '/data/billionaires.json', { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) {
          var iso = (d && d.lastUpdated) || (d && d.meta && d.meta.lastUpdated) || DEFAULT_ISO;
          applyToDom(iso);
        })
        .catch(function () {
          applyToDom(DEFAULT_ISO);
        });
    };

    if (!isApiHost) {
      loadStatic();
      return;
    }

    fetch('/api/billionaires/live', { cache: 'no-store' })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (d) {
        var iso = (d && d.meta && d.meta.lastUpdated) || (d && d.lastUpdated) || DEFAULT_ISO;
        applyToDom(iso);
      })
      .catch(loadStatic);
  }

  window.BillionaireSync = {
    formatUtcIst: formatUtcIst,
    update: applyToDom,
    refresh: fetchAndSync
  };

  window.addEventListener('bw-data-updated', function (ev) {
    var iso = ev && ev.detail && ev.detail.meta && ev.detail.meta.lastUpdated;
    if (iso) applyToDom(iso);
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', fetchAndSync);
  } else {
    fetchAndSync();
  }
})();
