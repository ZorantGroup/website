const USERS_KEY = "zorant_demo_users";
const SESSION_KEY = "zorant_demo_session";
const QUOTES_KEY = "zorant_demo_quotes";
const AUTH_EVENT = "zorant-auth-change";
export const DEMO_ACCOUNT = { name: "Demo User", email: "demo@zorantgroup.com", password: "Demo@123" };
export const DEMO_ADMIN = { name: "Zorant Admin", email: "admin@zorantgroup.com", password: "Admin@123", role: "admin" };
const read = (key, fallback) => { try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch { return fallback; } };
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } };
const hashPassword = (password) => { let hash = 0x811c9dc5; for (const char of `zorant-demo:${password}`) { hash ^= char.charCodeAt(0); hash = Math.imul(hash, 0x01000193); } return (hash >>> 0).toString(16); };
const normalizeEmail = (email) => email.trim().toLowerCase();
const wait = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms));
const emitChange = () => window.dispatchEvent(new Event(AUTH_EVENT));
const getUsers = () => { const users = read(USERS_KEY, {}); let changed = false; [DEMO_ACCOUNT, DEMO_ADMIN].forEach((account) => { if (!users[account.email]) { users[account.email] = { name: account.name, email: account.email, passwordHash: hashPassword(account.password), role: account.role || "client", createdAt: new Date().toISOString() }; changed = true; } }); if (changed) write(USERS_KEY, users); return users; };
const toPublicUser = (user) => user ? {
  name: user.name,
  email: user.email,
  role: user.role || "client",
  phone: user.phone || "",
  company: user.company || "",
  jobTitle: user.jobTitle || "",
  website: user.website || "",
  address: user.address || "",
  createdAt: user.createdAt,
} : null;
export const isAdmin = (user) => user?.role === "admin" || user?.role === "hr_admin";
export const isHrAdmin = (user) => user?.role === "hr_admin";
export function listUsers() { return Object.values(getUsers()).map(toPublicUser); }
export function getSessionEmail() { try { return localStorage.getItem(SESSION_KEY); } catch { return null; } }
export function getCurrentUser() { const email = getSessionEmail(); return email ? toPublicUser(getUsers()[email]) : null; }
export function subscribe(callback) { const onStorage = (event) => { if (!event.key || event.key === SESSION_KEY) callback(); }; window.addEventListener(AUTH_EVENT, callback); window.addEventListener("storage", onStorage); return () => { window.removeEventListener(AUTH_EVENT, callback); window.removeEventListener("storage", onStorage); }; }
export function bootstrapAuth() { const user = getCurrentUser(); emitChange(); return Promise.resolve(user); }
export const isAuthReady = () => true;
export async function signUp({ name, email, password }) { await wait(); const users = getUsers(); const key = normalizeEmail(email); if (users[key]) throw new Error("An account with this email already exists. Please log in instead."); users[key] = { name: name.trim(), email: key, passwordHash: hashPassword(password), role: "client", createdAt: new Date().toISOString() }; if (!write(USERS_KEY, users)) throw new Error("Couldn't save your account in this browser."); localStorage.setItem(SESSION_KEY, key); emitChange(); return toPublicUser(users[key]); }
export async function signIn({ email, password }) { await wait(); const user = getUsers()[normalizeEmail(email)]; if (!user || user.passwordHash !== hashPassword(password)) throw new Error("Incorrect email or password."); localStorage.setItem(SESSION_KEY, user.email); emitChange(); return toPublicUser(user); }
export async function signOut() { try { localStorage.removeItem(SESSION_KEY); } catch { /* storage may be unavailable */ } emitChange(); }
// Demo-only profile persistence mirrors the future PATCH /api/profile contract.
export async function updateProfile(changes) { const email = getSessionEmail(); if (!email) throw new Error("Please log in to update your profile."); const users = getUsers(); const current = users[email]; if (!current) throw new Error("Account not found."); users[email] = { ...current, name: changes.name?.trim() || current.name, phone: changes.phone?.trim() || "", company: changes.company?.trim() || "", jobTitle: changes.jobTitle?.trim() || "", website: changes.website?.trim() || "", address: changes.address?.trim() || "" }; if (!write(USERS_KEY, users)) throw new Error("Couldn't save your profile in this browser."); emitChange(); return toPublicUser(users[email]); }
export async function saveQuote(quote) { await wait(); const user = getCurrentUser(); if (!user) throw new Error("Please log in to submit a quote request."); const now = new Date().toISOString(); const entry = { ...quote, id: `ZQ-${Date.now().toString(36).toUpperCase().slice(-6)}`, userEmail: user.email, status: "New", read: false, notes: [], replies: [], activity: [{ type: "created", text: "Quote request submitted", by: user.name, at: now }], createdAt: now, updatedAt: now }; const all = read(QUOTES_KEY, []); all.unshift(entry); if (!write(QUOTES_KEY, all)) throw new Error("Couldn't save your request in this browser."); return entry; }
export async function getMyQuotes() { await wait(0); const user = getCurrentUser(); if (!user) return []; return read(QUOTES_KEY, []).filter((quote) => quote.userEmail === user.email).map((quote) => ({ ...quote, status: quote.status === "Received" ? "New" : quote.status })); }

export function safeNext(value, fallback = "/") {
  // Only accept paths inside this website after login. This blocks unsafe external redirects.
  return value && value.startsWith("/") && !value.startsWith("//") ? value : fallback;
}

export function loginUrl(next = window.location.pathname + window.location.search, extra = "") {
  return `/login?next=${encodeURIComponent(next)}${extra}`;
}

export function initials(name = "") {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0]).join("").toUpperCase() || "U";
}
