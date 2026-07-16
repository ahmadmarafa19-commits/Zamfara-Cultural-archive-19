/* =========================================================
   categories.js
   Renders the Categories grid used to browse the archive.
   ========================================================= */

import { qs, el } from './utils.js';

export const categories = [
  { name: 'Folktales', count: 38 },
  { name: 'Legends', count: 21 },
  { name: 'Proverbs', count: 96 },
  { name: 'Music', count: 44 },
  { name: 'Dance', count: 17 },
  { name: 'Festivals', count: 12 },
  { name: 'Traditional Clothing', count: 29 },
  { name: 'Historical Figures', count: 15 },
  { name: 'Cuisine', count: 26 },
  { name: 'Language Lessons', count: 33 },
];

export function renderCategories() {
  const grid = qs('#catGrid');
  if (!grid) return;
  grid.innerHTML = '';
  categories.forEach((c) => {
    const card = el('div', { class: 'cat-card' });
    card.appendChild(el('span', { class: 'num' }, String(c.count).padStart(2, '0')));
    card.appendChild(el('h4', {}, c.name));
    card.appendChild(el('span', {}, 'items in archive'));
    grid.appendChild(card);
  });
}

/** Entry point called from app.js when the Categories section is present. */
export function initCategories() {
  renderCategories();
}
