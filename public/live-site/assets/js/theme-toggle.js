(function () {
  var STORAGE_KEY = 'bw_theme';
  var LEGACY_KEY = 'theme';

  function readStoredTheme() {
    try {
      var saved = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch (e) {}
    return 'dark';
  }

  function writeStoredTheme(mode) {
    try {
      localStorage.setItem(STORAGE_KEY, mode);
      localStorage.setItem(LEGACY_KEY, mode);
    } catch (e) {}
  }

  function updateToggleUI(mode) {
    var isLight = mode === 'light';

    var btnDark = document.getElementById('btnDarkTheme');
    var btnLight = document.getElementById('btnLightTheme');
    if (btnDark && btnLight) {
      btnDark.setAttribute('aria-pressed', String(!isLight));
      btnLight.setAttribute('aria-pressed', String(isLight));
      btnDark.className = !isLight
        ? 'theme-opt px-2.5 py-1 rounded-md text-xs font-extrabold bg-goldBtn text-goldInk shadow-sm transition-colors cursor-pointer'
        : 'theme-opt px-2.5 py-1 rounded-md text-xs font-semibold text-mutedInk hover:text-ink transition-colors cursor-pointer';
      btnLight.className = isLight
        ? 'theme-opt px-2.5 py-1 rounded-md text-xs font-extrabold bg-goldBtn text-goldInk shadow-sm transition-colors cursor-pointer'
        : 'theme-opt px-2.5 py-1 rounded-md text-xs font-semibold text-mutedInk hover:text-ink transition-colors cursor-pointer';
    }

    var toggleBtns = document.querySelectorAll('#theme-toggle, [data-bw-theme-toggle]');
    toggleBtns.forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(isLight));
      btn.setAttribute('aria-label', isLight ? 'Switch to dark mode' : 'Switch to light mode');
      btn.setAttribute('title', isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode');

      var sunEl = btn.querySelector('[data-theme-icon="sun"]');
      var moonEl = btn.querySelector('[data-theme-icon="moon"]');
      var labelEl = btn.querySelector('[data-theme-label]');

      if (sunEl && moonEl) {
        sunEl.style.display = isLight ? 'none' : 'inline-flex';
        moonEl.style.display = isLight ? 'inline-flex' : 'none';
      } else {
        var iconSpan = btn.querySelector('#theme-icon') || btn.querySelector('.theme-icon');
        if (iconSpan) {
          iconSpan.innerHTML = isLight
            ? '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>'
            : '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41"/></svg>';
        }
      }

      if (labelEl) {
        labelEl.textContent = isLight ? 'Dark' : 'Light';
      }
    });
  }

  function applyTheme(mode, persist) {
    var normalized = mode === 'light' ? 'light' : 'dark';
    var root = document.documentElement;
    root.classList.toggle('theme-light', normalized === 'light');
    root.setAttribute('data-theme', normalized);
    if (persist !== false) {
      writeStoredTheme(normalized);
    }
    updateToggleUI(normalized);
    try {
      window.dispatchEvent(new CustomEvent('bw-theme-change', { detail: { theme: normalized } }));
    } catch (e) {}
    return normalized;
  }

  function bindControls() {
    var btnDark = document.getElementById('btnDarkTheme');
    var btnLight = document.getElementById('btnLightTheme');
    if (btnDark && !btnDark.dataset.bwThemeBound) {
      btnDark.dataset.bwThemeBound = '1';
      btnDark.addEventListener('click', function () {
        applyTheme('dark', true);
      });
    }
    if (btnLight && !btnLight.dataset.bwThemeBound) {
      btnLight.dataset.bwThemeBound = '1';
      btnLight.addEventListener('click', function () {
        applyTheme('light', true);
      });
    }

    var toggleBtns = document.querySelectorAll('#theme-toggle, [data-bw-theme-toggle]');
    toggleBtns.forEach(function (btn) {
      if (btn.dataset.bwThemeBound) return;
      btn.dataset.bwThemeBound = '1';
      btn.addEventListener('click', function () {
        var current = document.documentElement.classList.contains('theme-light') ? 'light' : 'dark';
        applyTheme(current === 'light' ? 'dark' : 'light', true);
      });
    });

    updateToggleUI(readStoredTheme());
  }

  window.BillionaireTheme = {
    get: function () {
      return document.documentElement.classList.contains('theme-light') ? 'light' : 'dark';
    },
    set: function (mode) {
      return applyTheme(mode, true);
    },
    toggle: function () {
      var next = this.get() === 'light' ? 'dark' : 'light';
      return applyTheme(next, true);
    },
    syncButtons: function () {
      updateToggleUI(this.get());
    }
  };

  // Apply immediately so classList and data-theme stay synced
  applyTheme(readStoredTheme(), false);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindControls);
  } else {
    bindControls();
  }

  window.addEventListener('storage', function (e) {
    if (e.key === STORAGE_KEY || e.key === LEGACY_KEY) {
      applyTheme(readStoredTheme(), false);
    }
  });
})();
