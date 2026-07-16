/* =========================================================
   app.js
   Single entry point, loaded on every page. It wires up the
   things every page shares (nav, theme, modals, footer year)
   and then calls each feature module's init() only if that
   page actually contains the markup that module needs.
   ========================================================= */

import { qs, qsa, el, isValidEmail, showToast } from './utils.js';
import { initTheme } from './theme.js';
import { initStories, addCustomStory, deleteCustomStory, getAllStories, stories as baseStories } from './stories.js';
import { initProverbs, proverbs } from './proverbs.js';
import { initAudio, playlist } from './audio.js';
import { initGallery, galleryItems } from './gallery.js';
import { initCategories, categories } from './categories.js';
import { initSearch } from './search.js';
import {
  getCurrentSession, logoutUser, loginUser, registerUser,
  requestPasswordReset, requireAuth, updateProfileName,
} from './auth.js';

/* ---------------- shared chrome: nav, theme, modals ---------------- */

function bindMobileNav() {
  const toggle = qs('#mobileBtn');
  const links = qs('.navlinks');
  if (!toggle || !links) return;
  toggle.addEventListener('click', () => links.classList.toggle('mobile-open'));
}

function bindSearchModal() {
  const searchBtn = qs('#searchBtn');
  const modal = qs('#searchModal');
  if (!searchBtn || !modal) return;
  searchBtn.addEventListener('click', () => modal.classList.add('open'));
}

/** Any element with [data-close-modal] closes its nearest .modal-bg;
 *  clicking the dark backdrop or pressing Escape also closes it. */
function bindGenericModals() {
  qsa('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => btn.closest('.modal-bg')?.classList.remove('open'));
  });
  qsa('.modal-bg').forEach((modal) => {
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('open'); });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    qsa('.modal-bg.open').forEach((modal) => modal.classList.remove('open'));
  });
}

/** Reflects the signed-in state in the nav's auth slot, on every page. */
function renderNavAuth() {
  const slot = qs('#navAuth');
  if (!slot) return;
  const session = getCurrentSession();
  const base = slot.dataset.base || '';

  slot.innerHTML = '';
  if (session) {
    const chip = el('span', { class: 'user-chip' }, `Hi, ${session.name.split(' ')[0]}`);
    const profileLink = el('a', { href: `${base}pages/profile.html` }, 'Profile');
    const logoutBtn = el('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Log out', html: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>' });
    logoutBtn.addEventListener('click', () => {
      logoutUser();
      showToast('You have been logged out.', 'success');
      renderNavAuth();
      if (document.body.dataset.protected === 'true') window.location.href = `${base}pages/login.html`;
    });
    slot.append(chip, profileLink, logoutBtn);
  } else {
    slot.append(
      el('a', { href: `${base}pages/login.html` }, 'Login'),
      el('a', { href: `${base}pages/register.html`, class: 'btn btn-gold', style: 'padding:8px 16px;font-size:.78rem;' }, 'Register'),
    );
  }
}

function setFooterYear() {
  qsa('[data-year]').forEach((elm) => { elm.textContent = new Date().getFullYear(); });
}

/* ---------------- contact form (used on pages/contact.html) ---------------- */

function bindContactForm() {
  const form = qs('#contactForm');
  if (!form) return;

  const fields = {
    name: qs('#contactName'),
    email: qs('#contactEmail'),
    message: qs('#contactMessage'),
  };

  function setError(field, message) {
    const wrapper = field.closest('.field');
    wrapper.classList.toggle('has-error', Boolean(message));
    const errorEl = wrapper.querySelector('.field-error');
    if (errorEl) errorEl.textContent = message || '';
  }

  function validate() {
    let valid = true;
    if (!fields.name.value.trim()) { setError(fields.name, 'Please enter your name.'); valid = false; }
    else setError(fields.name, '');

    if (!isValidEmail(fields.email.value)) { setError(fields.email, 'Please enter a valid email address.'); valid = false; }
    else setError(fields.email, '');

    if (fields.message.value.trim().length < 10) { setError(fields.message, 'Message should be at least 10 characters.'); valid = false; }
    else setError(fields.message, '');

    return valid;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validate()) {
      showToast('Please fix the highlighted fields.', 'error');
      return;
    }
    // No backend is connected yet — this simulates a successful send.
    showToast('Message sent — thank you for reaching out.', 'success');
    form.reset();
  });
}

/* ---------------- auth pages ---------------- */

function bindLoginForm() {
  const form = qs('#loginForm');
  if (!form) return;
  const alertBox = qs('#authAlert');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = qs('#loginEmail').value;
    const password = qs('#loginPassword').value;
    const remember = qs('#rememberMe')?.checked ?? false;

    const result = await loginUser({ email, password, remember });
    if (!result.success) {
      alertBox.textContent = result.error;
      alertBox.className = 'auth-alert error show';
      return;
    }
    alertBox.className = 'auth-alert success show';
    alertBox.textContent = `Welcome back, ${result.user.name}. Redirecting...`;
    setTimeout(() => { window.location.href = '../index.html'; }, 800);
  });

  const forgotLink = qs('#forgotLink');
  const forgotPanel = qs('#forgotForm');
  if (forgotLink && forgotPanel) {
    forgotLink.addEventListener('click', () => forgotPanel.classList.toggle('open'));
  }

  const forgotForm = qs('#forgotForm');
  if (forgotForm) {
    forgotForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = qs('#forgotEmail').value;
      const result = requestPasswordReset(email);
      showToast(result.success ? result.message : result.error, result.success ? 'success' : 'error');
      if (result.success) forgotForm.reset();
    });
  }
}

function bindRegisterForm() {
  const form = qs('#registerForm');
  if (!form) return;
  const alertBox = qs('#authAlert');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = qs('#registerName').value;
    const email = qs('#registerEmail').value;
    const password = qs('#registerPassword').value;
    const confirm = qs('#registerConfirm').value;

    if (password !== confirm) {
      alertBox.textContent = 'Passwords do not match.';
      alertBox.className = 'auth-alert error show';
      return;
    }

    const result = await registerUser({ name, email, password });
    if (!result.success) {
      alertBox.textContent = result.error;
      alertBox.className = 'auth-alert error show';
      return;
    }
    alertBox.className = 'auth-alert success show';
    alertBox.textContent = 'Account created. Redirecting to login...';
    setTimeout(() => { window.location.href = 'login.html'; }, 900);
  });
}

function initProfilePage() {
  const root = qs('#profilePage');
  if (!root) return;
  const session = requireAuth('login.html');
  if (!session) return;

  qs('#profileName').textContent = session.name;
  qs('#profileEmail').textContent = session.email;
  qs('#profileNameDisplay').textContent = session.name;
  qs('#profileEmailDisplay').textContent = session.email;
  qs('#profileInitial').textContent = session.name.charAt(0).toUpperCase();
  qs('#profileSince').textContent = new Date(session.loginAt).toLocaleDateString();
  qs('#profileNameInput').value = session.name;

  const editForm = qs('#profileEditForm');
  if (editForm) {
    editForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const result = updateProfileName(qs('#profileNameInput').value);
      if (result.success) {
        showToast('Profile updated.', 'success');
        qs('#profileName').textContent = result.user.name;
        qs('#profileNameDisplay').textContent = result.user.name;
        qs('#profileInitial').textContent = result.user.name.charAt(0).toUpperCase();
      } else {
        showToast(result.error, 'error');
      }
    });
  }

  qs('#profileLogout')?.addEventListener('click', () => {
    logoutUser();
    window.location.href = '../index.html';
  });
}

/* ---------------- admin page ---------------- */

function initAdminPage() {
  const root = qs('#adminPage');
  if (!root) return;
  const session = requireAuth('login.html');
  if (!session) return;

  qs('#adminUserName').textContent = session.name;

  // Stats
  qs('#statStories').textContent = getAllStories().length;
  qs('#statProverbs').textContent = proverbs.length;
  qs('#statAudio').textContent = playlist.length;
  qs('#statGallery').textContent = galleryItems.length;

  renderAdminStoryTable();

  const addForm = qs('#adminStoryForm');
  if (addForm) {
    addForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const story = {
        category: qs('#adminCategory').value,
        readTime: qs('#adminReadTime').value || '5 min',
        enTitle: qs('#adminEnTitle').value,
        haTitle: qs('#adminHaTitle').value,
        enSummary: qs('#adminEnSummary').value,
        haSummary: qs('#adminHaSummary').value,
        enFull: qs('#adminEnFull').value,
        haFull: qs('#adminHaFull').value,
      };
      if (!story.enTitle || !story.enSummary || !story.enFull) {
        showToast('English title, summary and full text are required.', 'error');
        return;
      }
      addCustomStory(story);
      showToast('Story added to the archive.', 'success');
      addForm.reset();
      renderAdminStoryTable();
      qs('#statStories').textContent = getAllStories().length;
    });
  }
}

function renderAdminStoryTable() {
  const tbody = qs('#adminStoryTableBody');
  if (!tbody) return;
  tbody.innerHTML = '';
  getAllStories().forEach((story) => {
    const isCustom = !baseStories.some((s) => s.id === story.id);
    const row = el('tr');
    row.appendChild(el('td', {}, story.enTitle));
    row.appendChild(el('td', {}, story.category));
    row.appendChild(el('td', {}, isCustom ? 'Added via admin' : 'Built-in archive'));
    const actionsCell = el('td', { class: 'row-actions' });
    if (isCustom) {
      const delBtn = el('button', { type: 'button', class: 'link-btn' }, 'Delete');
      delBtn.addEventListener('click', () => {
        deleteCustomStory(story.id);
        renderAdminStoryTable();
        qs('#statStories').textContent = getAllStories().length;
        showToast('Story removed.', 'success');
      });
      actionsCell.appendChild(delBtn);
    } else {
      actionsCell.appendChild(el('span', { style: 'color:var(--ink-soft);font-size:.78rem;' }, 'Protected'));
    }
    row.appendChild(actionsCell);
    tbody.appendChild(row);
  });
}

/* ---------------- boot ---------------- */

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  bindMobileNav();
  bindSearchModal();
  bindGenericModals();
  renderNavAuth();
  setFooterYear();

  // Home-page sections (only initialize what's actually on the page)
  initStories();
  initProverbs();
  initAudio();
  initGallery();
  initCategories();
  initSearch();

  // Standalone pages
  bindContactForm();
  bindLoginForm();
  bindRegisterForm();
  initProfilePage();
  initAdminPage();
});
