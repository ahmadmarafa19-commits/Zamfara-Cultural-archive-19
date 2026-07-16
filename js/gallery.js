/* =========================================================
   gallery.js
   Cultural gallery grid and its lightbox: zoom, captions,
   previous/next navigation and full keyboard support.
   ========================================================= */

import { qs, el, showToast } from './utils.js';

/** Images live in assets/images/gallery/. These are generated
 *  placeholder illustrations (see assets/images/gallery/README.txt) —
 *  drop in real photography with the same filenames to go live. */
export const galleryItems = [
  { file: 'attire.jpg', label: 'Riga Gown Embroidery', cat: 'Traditional Attire' },
  { file: 'festival.jpg', label: 'Sallah Durbar Festival', cat: 'Festivals' },
  { file: 'cuisine.jpg', label: 'Tuwo & Miyar Kuka', cat: 'Cuisine' },
  { file: 'architecture.jpg', label: 'Zaure Entrance Hall', cat: 'Architecture' },
  { file: 'craft.jpg', label: 'Calabash Carving', cat: 'Crafts' },
  { file: 'historical.jpg', label: 'Kaura Namoda Old Market', cat: 'Historical Places' },
  { file: 'instrument.jpg', label: 'Kalangu Talking Drum', cat: 'Musical Instruments' },
  { file: 'ceremony.jpg', label: 'Naming Ceremony', cat: 'Ceremonies' },
  { file: 'indigo.jpg', label: 'Indigo Dye Pits', cat: 'Crafts' },
  { file: 'basket.jpg', label: 'Woven Grain Baskets', cat: 'Crafts' },
  { file: 'bridal.jpg', label: 'Hausa Bridal Attire', cat: 'Traditional Attire' },
  { file: 'Dance.jpg', label: 'Harvest Festival Dance', cat: 'Festivals' },
].map((item, i) => ({ ...item, id: i, src: `assets/images/gallery/${item.file}` }));

let currentIndex = 0;
let isZoomed = false;
let lightboxDom = null;

function buildGalleryGrid() {
  const grid = qs('#galleryGrid');
  if (!grid) return;
  grid.innerHTML = '';
  galleryItems.forEach((item, i) => {
    const tile = el('div', { class: 'gtile', tabindex: '0', role: 'button', 'aria-label': `Open ${item.label}` });
    const inner = el('div', { class: 'gtile-inner' });
    const img = el('img', {
      src: item.src, alt: item.label, loading: 'lazy', decoding: 'async',
    });
    inner.appendChild(img);
    inner.appendChild(el('div', { class: 'gtile-label' }, item.label));
    tile.appendChild(inner);

    const open = () => openLightbox(i);
    tile.addEventListener('click', open);
    tile.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
    });

    grid.appendChild(tile);
  });
}

function buildLightbox() {
  let modal = qs('#galleryModal');
  if (modal) { modal.remove(); }

  modal = el('div', { class: 'lightbox', id: 'galleryModal', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Image viewer' });
  const stage = el('div', { class: 'lightbox-stage' });

  const closeBtn = el('button', { type: 'button', class: 'lightbox-close', 'aria-label': 'Close' }, '\u00d7');
  const zoomBtn = el('button', { type: 'button', class: 'lightbox-zoom', 'aria-label': 'Zoom in' }, '+');
  const prevBtn = el('button', { type: 'button', class: 'lightbox-nav lightbox-prev', 'aria-label': 'Previous image' }, '\u2039');
  const nextBtn = el('button', { type: 'button', class: 'lightbox-nav lightbox-next', 'aria-label': 'Next image' }, '\u203a');

  const frame = el('div', { class: 'lightbox-frame' });
  const img = el('img', { alt: '' });
  frame.appendChild(img);

  const caption = el('div', { class: 'lightbox-caption' });
  const captionTitle = el('b', {}, '');
  const captionCat = el('span', {}, '');
  caption.append(captionTitle, captionCat);

  stage.append(closeBtn, zoomBtn, prevBtn, nextBtn, frame, caption);
  modal.appendChild(stage);
  document.body.appendChild(modal);

  closeBtn.addEventListener('click', closeLightbox);
  zoomBtn.addEventListener('click', toggleZoom);
  prevBtn.addEventListener('click', () => showImage(currentIndex - 1));
  nextBtn.addEventListener('click', () => showImage(currentIndex + 1));
  modal.addEventListener('click', (e) => { if (e.target === modal) closeLightbox(); });
  img.addEventListener('click', toggleZoom);

  document.addEventListener('keydown', handleKeydown);

  lightboxDom = { modal, img, captionTitle, captionCat };
  return lightboxDom;
}

function handleKeydown(e) {
  if (!lightboxDom || !lightboxDom.modal.classList.contains('open')) return;
  if (e.key === 'Escape') closeLightbox();
  else if (e.key === 'ArrowRight') showImage(currentIndex + 1);
  else if (e.key === 'ArrowLeft') showImage(currentIndex - 1);
  else if (e.key === '+' || e.key === '=') { if (!isZoomed) toggleZoom(); }
  else if (e.key === '-') { if (isZoomed) toggleZoom(); }
}

function showImage(index) {
  currentIndex = ((index % galleryItems.length) + galleryItems.length) % galleryItems.length;
  const item = galleryItems[currentIndex];
  isZoomed = false;
  lightboxDom.img.src = item.src;
  lightboxDom.img.alt = item.label;
  lightboxDom.img.classList.remove('zoomed');
  lightboxDom.captionTitle.textContent = item.label;
  lightboxDom.captionCat.textContent = `\u2014 ${item.cat}`;
}

function toggleZoom() {
  isZoomed = !isZoomed;
  lightboxDom.img.classList.toggle('zoomed', isZoomed);
}

export function openLightbox(index) {
  if (!lightboxDom) buildLightbox();
  showImage(index);
  lightboxDom.modal.classList.add('open');
}

function closeLightbox() {
  if (lightboxDom) lightboxDom.modal.classList.remove('open');
}

/** Entry point called from app.js when the Gallery section is present. */
export function initGallery() {
  if (!qs('#galleryGrid')) return;
  buildGalleryGrid();
  buildLightbox();
}
