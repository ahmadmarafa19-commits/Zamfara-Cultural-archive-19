/* =========================================================
   theme.js
   Dark / light theme toggling, persisted in localStorage
   and restored automatically on every page load.
   ========================================================= */

import { qs, getStore, setStore } from './utils.js';

const STORAGE_KEY = 'zca-theme';

function applyTheme(theme) {
  if (theme === 'dark') {
    document.body.setAttribute('data-theme', 'dark');
  } else {
    document.body.removeAttribute('data-theme');
  }
}

/** Read the saved theme (if any) and apply it before first paint of content. */
export function initTheme() {
  const saved = getStore(STORAGE_KEY, null);
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = saved || (prefersDark ? 'dark' : 'light');
  applyTheme(theme);

  const themeBtn = qs('#themeBtn');
  if (themeBtn) {
    themeBtn.addEventListener('click', toggleTheme);
  }
}

/** Flip the current theme and persist the choice. */
export function toggleTheme() {
  const isDark = document.body.getAttribute('data-theme') === 'dark';
  const next = isDark ? 'light' : 'dark';
  applyTheme(next);
  setStore(STORAGE_KEY, next);
}
