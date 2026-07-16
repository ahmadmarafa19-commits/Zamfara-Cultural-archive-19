/* =========================================================
   proverbs.js
   Owns the Proverbs section: data, theme filtering, rendering
   and the pronunciation-preview button.
   ========================================================= */

import { qs, qsa, el } from './utils.js';
import { playTone } from './audio.js';

export const proverbs = [
  { ha: 'Kowa ya ga ranarsa, ba ya jin damuwar ranar wani.', en: "Whoever has seen his own hard day does not feel another's.", meaning: 'Empathy is easiest for those who have suffered similarly themselves.', theme: 'Wisdom' },
  { ha: 'Gida da yawan mutane, ba ya taba zama banza.', en: 'A house full of people is never truly empty.', meaning: 'Family and togetherness are described as a form of wealth in themselves.', theme: 'Family' },
  { ha: 'Ba a maganar dattijo da tsawa.', en: 'One does not answer an elder with a raised voice.', meaning: 'Respect for elders is expressed through tone as much as words.', theme: 'Respect' },
  { ha: 'Sarki ba ya gudu, sai ya ja fada.', en: 'A king does not run; he draws the palace toward him.', meaning: 'True leadership moves others rather than reacting to events.', theme: 'Leadership' },
  { ha: 'Rani ba ya cika rijiya.', en: 'The dry season does not fill the well by itself.', meaning: 'Preparation and labor, not the season, are what sustain a farm.', theme: 'Farming' },
  { ha: 'Addini ba maganar baki ba ne, aiki ne.', en: 'Faith is not a matter of the mouth, but of deeds.', meaning: 'Religious conviction is judged by conduct rather than by speech.', theme: 'Religion' },
  { ha: 'Hakuri maganin duniya.', en: 'Patience is the remedy for the world.', meaning: "Endurance is presented as the answer to most of life's hardships.", theme: 'Wisdom' },
  { ha: 'Yaro mai biyayya, gado ne na iyaye.', en: 'An obedient child is the inheritance of the parents.', meaning: "A child's good character is considered a parent's true legacy.", theme: 'Family' },
  { ha: 'Gona ba ta san ranar hutu ba.', en: 'The farm knows no day of rest.', meaning: 'Diligence in farming is described as constant, not occasional.', theme: 'Farming' },
];

function buildProverbCard(p) {
  const card = el('div', { class: 'proverb-card' });
  card.appendChild(el('div', { class: 'proverb-ha' }, `\u201C${p.ha}\u201D`));
  card.appendChild(el('div', { class: 'proverb-en' }, p.en));
  card.appendChild(el('div', { class: 'proverb-meaning' }, p.meaning));

  const foot = el('div', { class: 'proverb-foot' });
  foot.appendChild(el('span', { class: 'theme-pill' }, p.theme));
  const playBtn = el('button', {
    type: 'button', class: 'play-btn', 'aria-label': `Play pronunciation of "${p.ha}"`,
    html: '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
  });
  playBtn.addEventListener('click', () => playTone());
  foot.appendChild(playBtn);
  card.appendChild(foot);

  return card;
}

/** Render the proverb grid, optionally filtered by theme ('all' shows everything). */
export function renderProverbs(filter = 'all') {
  const grid = qs('#proverbGrid');
  if (!grid) return;
  grid.innerHTML = '';
  const filtered = proverbs.filter((p) => filter === 'all' || p.theme === filter);
  filtered.forEach((p) => grid.appendChild(buildProverbCard(p)));
}

function bindFilters() {
  const filterRow = qs('#proverbFilters');
  if (!filterRow) return;
  filterRow.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    qsa('.chip', filterRow).forEach((c) => c.classList.remove('active'));
    btn.classList.add('active');
    renderProverbs(btn.dataset.themeF);
  });
}

/** Entry point called from app.js when the Proverbs section is present. */
export function initProverbs() {
  bindFilters();
  renderProverbs('all');
}
