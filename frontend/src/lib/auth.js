import { request } from "./api";

const AUTH_EVENT = "zorant-auth-change";
let currentUser = null;
let authReady = false;
let authPromise = null;

const emitChange = () => window.dispatchEvent(new Event(AUTH_EVENT));
const normalizeEmail = (email) => email.trim().toLowerCase();

export const isAdmin = (user) => user?.role === "admin" || user?.role === "hr_admin";
export const isHrAdmin = (user) => user?.role === "hr_admin";

export function getCurrentUser() { return currentUser; }
export function getSessionEmail() { return currentUser?.email || null; }

export function subscribe(callback) {
  window.addEventListener(AUTH_EVENT, callback);
  return () => window.removeEventListener(AUTH_EVENT, callback);
}

export function bootstrapAuth() {
  // Check the saved login before showing the app, so private pages do not flash briefly.
  if (!authPromise) {
    authPromise = request("GET", "/auth/me")
      .then((payload) => { currentUser = payload?.user || null; authReady = true; emitChange(); return currentUser; })
      .catch((error) => { authReady = true; currentUser = null; emitChange(); return error; });
  }
  return authPromise;
}

export const isAuthReady = () => authReady;

export async function signUp({ name, email, password }) {
  const payload = await request("POST", "/auth/signup", { name: name.trim(), email: normalizeEmail(email), password });
  currentUser = payload?.user || payload;
  emitChange();
  return currentUser;
}

export async function signIn({ email, password }) {
  const payload = await request("POST", "/auth/login", { email: normalizeEmail(email), password });
  currentUser = payload?.user || payload;
  emitChange();
  return currentUser;
}

export async function signOut() {
  await request("POST", "/auth/logout");
  currentUser = null;
  emitChange();
}

export async function saveQuote(quote) {
  return request("POST", "/quotes", quote);
}

export async function getMyQuotes() {
  const payload = await request("GET", "/quotes/mine");
  return Array.isArray(payload) ? payload : payload?.quotes || [];
}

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
