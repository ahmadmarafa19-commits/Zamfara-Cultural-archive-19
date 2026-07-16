/* =========================================================
   search.js
   Builds a single searchable index out of every content
   module and powers the live search modal.
   ========================================================= */

import { qs, qsa, el, debounce, highlightText } from './utils.js';
import { getAllStories } from './stories.js';
import { proverbs } from './proverbs.js';
import { playlist } from './audio.js';
import { galleryItems } from './gallery.js';
import { categories } from './categories.js';

/** Build a flat, typed list of everything that can be searched. */
function buildIndex() {
  const stories = getAllStories().map((s) => ({
    type: 'Story', title: s.enTitle, detail: s.category,
  }));
  const proverbEntries = proverbs.map((p) => ({
    type: 'Proverb', title: p.en, detail: p.theme,
  }));
  const audioEntries = playlist.map((a) => ({
    type: 'Audio', title: a.title, detail: a.speaker,
  }));
  const galleryEntries = galleryItems.map((g) => ({
    type: 'Gallery', title: g.label, detail: g.cat,
  }));
  const categoryEntries = categories.map((c) => ({
    type: 'Category', title: c.name, detail: `${c.count} items`,
  }));
  return [...stories, ...proverbEntries, ...audioEntries, ...galleryEntries, ...categoryEntries];
}

let activeTypeFilter = 'All Content';

// Maps the visible chip label to the internal `type` value used in the index,
// since simple pluralization ("Categories" -> "Categorie") doesn't work generically.
const TYPE_LABEL_MAP = {
  Stories: 'Story',
  Proverbs: 'Proverb',
  Audio: 'Audio',
  Gallery: 'Gallery',
  Categories: 'Category',
};

function renderResults(query) {
  const resultsEl = qs('#searchResults');
  if (!resultsEl) return;

  if (!query) {
    resultsEl.innerHTML = '';
    resultsEl.appendChild(el('p', {}, 'Start typing to search across the full archive.'));
    return;
  }

  const q = query.toLowerCase();
  const index = buildIndex().filter((item) => {
    const matchesType = activeTypeFilter === 'All Content' || item.type === TYPE_LABEL_MAP[activeTypeFilter];
    const matchesText = item.title.toLowerCase().includes(q) || item.detail.toLowerCase().includes(q);
    return matchesType && matchesText;
  }).slice(0, 12);

  resultsEl.innerHTML = '';
  if (index.length === 0) {
    resultsEl.appendChild(el('p', {}, 'No results found.'));
    return;
  }

  index.forEach((item) => {
    const row = el('div', { class: 'search-result-item' });
    row.appendChild(el('b', {}, item.type));
    row.appendChild(el('div', { html: highlightText(item.title, query) }));
    resultsEl.appendChild(row);
  });
}

function bindTypeFilters() {
  const modal = qs('#searchModal');
  if (!modal) return;
  const filterRow = modal.querySelector('.filter-row');
  if (!filterRow) return;
  filterRow.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    qsa('.chip', filterRow).forEach((c) => c.classList.remove('active'));
    btn.classList.add('active');
    activeTypeFilter = btn.textContent.trim();
    renderResults(qs('#searchInput').value.trim());
  });
}

/** Entry point called from app.js when the search modal is present. */
export function initSearch() {
  const input = qs('#searchInput');
  if (!input) return;
  bindTypeFilters();
  renderResults('');
  input.addEventListener('input', debounce((e) => renderResults(e.target.value.trim()), 200));
}
