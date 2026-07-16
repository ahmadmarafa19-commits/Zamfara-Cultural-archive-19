/* =========================================================
   auth.js
   A small, self-contained authentication layer backed by
   localStorage so the site works fully offline.

   IMPORTANT — this is a DEMO auth system, not production
   security. Passwords are hashed with SHA-256 client-side
   purely to avoid storing plain text in localStorage; that
   is not a substitute for a real backend.

   ---------------------------------------------------------
   SWAPPING IN FIREBASE AUTHENTICATION LATER
   Every exported function below is written as `async` and
   returns the same {success, error, user} shape a Firebase
   wrapper would return. To migrate:
     - registerUser()   -> createUserWithEmailAndPassword()
     - loginUser()      -> signInWithEmailAndPassword()
     - logoutUser()     -> signOut()
     - getCurrentSession() -> onAuthStateChanged() listener
     - requestPasswordReset() -> sendPasswordResetEmail()
   The rest of the app only calls these exported functions,
   so no other file should need to change.
   ========================================================= */

import { getStore, setStore, isValidEmail } from './utils.js';

const USERS_KEY = 'zca-users';
const SESSION_KEY = 'zca-session';

/* ---------------- password hashing (demo-grade) ---------------- */

async function hashPassword(password) {
  const encoded = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest('SHA-256', encoded);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

/* ---------------- internal storage helpers ---------------- */

function getUsers() {
  return getStore(USERS_KEY, []);
}

function saveUsers(users) {
  setStore(USERS_KEY, users);
}

function findUserByEmail(email) {
  return getUsers().find((u) => u.email.toLowerCase() === email.toLowerCase());
}

/* ---------------- public API ---------------- */

/** Register a new user. Returns {success, error?, user?}. */
export async function registerUser({ name, email, password }) {
  if (!name || name.trim().length < 2) return { success: false, error: 'Please enter your full name.' };
  if (!isValidEmail(email)) return { success: false, error: 'Please enter a valid email address.' };
  if (!password || password.length < 6) return { success: false, error: 'Password must be at least 6 characters.' };
  if (findUserByEmail(email)) return { success: false, error: 'An account with that email already exists.' };

  const users = getUsers();
  const newUser = {
    id: `user_${Date.now()}`,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    passwordHash: await hashPassword(password),
    createdAt: new Date().toISOString(),
  };
  users.push(newUser);
  saveUsers(users);

  return { success: true, user: { id: newUser.id, name: newUser.name, email: newUser.email } };
}

/** Log a user in. Returns {success, error?, user?}. */
export async function loginUser({ email, password, remember = false }) {
  if (!isValidEmail(email)) return { success: false, error: 'Please enter a valid email address.' };
  const user = findUserByEmail(email);
  if (!user) return { success: false, error: 'No account found with that email.' };

  const hash = await hashPassword(password);
  if (hash !== user.passwordHash) return { success: false, error: 'Incorrect password. Please try again.' };

  const session = { id: user.id, name: user.name, email: user.email, loginAt: new Date().toISOString() };
  // "Remember me" persists across browser restarts (localStorage);
  // otherwise the session only lasts the current tab (sessionStorage).
  if (remember) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    sessionStorage.removeItem(SESSION_KEY);
  } else {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    localStorage.removeItem(SESSION_KEY);
  }

  return { success: true, user: session };
}

/** Clear any active session. */
export function logoutUser() {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
}

/** Read the active session, if any, from either storage. */
export function getCurrentSession() {
  const raw = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/** Update the signed-in user's display name (used by the profile page). */
export function updateProfileName(newName) {
  const session = getCurrentSession();
  if (!session || !newName || !newName.trim()) return { success: false, error: 'Enter a valid name.' };

  const users = getUsers();
  const user = users.find((u) => u.id === session.id);
  if (user) {
    user.name = newName.trim();
    saveUsers(users);
  }

  const updatedSession = { ...session, name: newName.trim() };
  const storageArea = localStorage.getItem(SESSION_KEY) ? localStorage : sessionStorage;
  storageArea.setItem(SESSION_KEY, JSON.stringify(updatedSession));

  return { success: true, user: updatedSession };
}

/**
 * Demo "forgot password" flow. There is no email backend, so this
 * simulates the request and confirms it without actually resetting
 * anything — it exists to show the intended UI/UX.
 */
export function requestPasswordReset(email) {
  if (!isValidEmail(email)) return { success: false, error: 'Please enter a valid email address.' };
  const user = findUserByEmail(email);
  if (!user) return { success: false, error: 'No account found with that email.' };
  return { success: true, message: `If an account exists for ${email}, a reset link has been sent (demo only).` };
}

/**
 * Guard a page that requires a signed-in user. Redirects to the
 * login page (with a return-to link) if no session is present.
 * Call this as early as possible on protected pages.
 */
export function requireAuth(redirectTo = 'login.html') {
  const session = getCurrentSession();
  if (!session) {
    window.location.href = redirectTo;
    return null;
  }
  return session;
}
