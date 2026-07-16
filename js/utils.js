/* =========================================================
   utils.js
   Small, dependency-free helpers shared across every module.
   Nothing in this file knows about a specific feature —
   it only knows about the DOM, storage and formatting.
   ========================================================= */

/** Shorthand querySelector, optionally scoped to a parent. */
export function qs(selector, parent = document) {
  return parent.querySelector(selector);
}

/** Shorthand querySelectorAll that returns a real array. */
export function qsa(selector, parent = document) {
  return Array.from(parent.querySelectorAll(selector));
}

/** Create a DOM element with attributes and children in one call. */
export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  Object.entries(attrs).forEach(([key, value]) => {
    if (key === 'html') node.innerHTML = value;
    else if (key.startsWith('on') && typeof value === 'function') node.addEventListener(key.slice(2), value);
    else if (value !== undefined && value !== null) node.setAttribute(key, value);
  });
  (Array.isArray(children) ? children : [children]).forEach((child) => {
    if (child === undefined || child === null) return;
    node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
  });
  return node;
}

/** Debounce: delays calling `fn` until `wait` ms after the last call. */
export function debounce(fn, wait = 250) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
}

/** Format seconds as m:ss for audio players. */
export function formatTime(seconds) {
  if (!isFinite(seconds) || seconds < 0) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

/** Escape HTML special characters before inserting text into innerHTML. */
export function escapeHtml(str = '') {
  return str.replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

/** Wrap every case-insensitive match of `query` in <mark> tags. */
export function highlightText(text, query) {
  const safe = escapeHtml(text);
  if (!query) return safe;
  const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return safe.replace(new RegExp(`(${escapedQuery})`, 'ig'), '<mark>$1</mark>');
}

/** Basic email format check, used by the contact form and auth forms. */
export function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

/* ---------------- localStorage helpers ---------------- */

export function getStore(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (err) {
    console.warn(`Could not read "${key}" from storage`, err);
    return fallback;
  }
}

export function setStore(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.warn(`Could not write "${key}" to storage`, err);
    return false;
  }
}

/* ---------------- Toast notifications ---------------- */

let toastTimer;

/** Show a small toast message. type: 'default' | 'success' | 'error'. */
export function showToast(message, type = 'default') {
  const toast = qs('#toast');
  if (!toast) return;
  toast.textContent = message;
  toast.className = `toast show ${type === 'default' ? '' : type}`.trim();
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 2800);
}
