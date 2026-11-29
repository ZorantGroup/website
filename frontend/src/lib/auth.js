// ============================================================
// DEMO AUTH + QUOTE STORE (browser-only)
// ------------------------------------------------------------
// Everything here is saved in the visitor's own browser
// (localStorage). It is for demonstrating the flow only:
// it is NOT secure and nothing reaches a server.
//
// To go live, replace the bodies of these functions with a
// real service (e.g. Supabase / Firebase). Keep the same
// function names and the pages will keep working unchanged.
// ============================================================

const USERS_KEY = "zorant_demo_users";
const SESSION_KEY = "zorant_demo_session";
const QUOTES_KEY = "zorant_demo_quotes";
const AUTH_EVENT = "zorant-auth-change";

export const DEMO_ACCOUNT = {
  name: "Demo User",
  email: "demo@zorantgroup.com",
  password: "Demo@123",
};

// Demo admin for the admin portal (/admin).
export const DEMO_ADMIN = {
  name: "Zorant Admin",
  email: "admin@zorantgroup.com",
  password: "Admin@123",
  role: "admin",
};

const read = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
};

// Demo-only scrambling so passwords are not stored as plain text.
// This is NOT real security.
const hashPassword = (password) => {
  let hash = 0x811c9dc5;
  const input = `zorant-demo:${password}`;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16);
};

const normalizeEmail = (email) => email.trim().toLowerCase();
const wait = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));
const emitChange = () => window.dispatchEvent(new Event(AUTH_EVENT));

const getUsers = () => {
  const users = read(USERS_KEY, {});
  let changed = false;
  [DEMO_ACCOUNT, DEMO_ADMIN].forEach((account) => {
    if (!users[account.email]) {
      users[account.email] = {
        name: account.name,
        email: account.email,
        passwordHash: hashPassword(account.password),
        role: account.role || "client",
        createdAt: new Date().toISOString(),
      };
      changed = true;
    }
  });
  if (changed) write(USERS_KEY, users);
  return users;
};

const toPublicUser = (user) =>
  user
    ? { name: user.name, email: user.email, role: user.role || "client", createdAt: user.createdAt }
    : null;

export const isAdmin = (user) => user?.role === "admin";

// All accounts without passwords. Used by the admin portal (Clients page).
export function listUsers() {
  return Object.values(getUsers()).map(toPublicUser);
}

const setSession = (email) => {
  try {
    localStorage.setItem(SESSION_KEY, email);
  } catch {
    throw new Error("This browser is blocking site storage, so you can't stay logged in. Allow site data and try again.");
  }
  emitChange();
};

// ---------- Session ----------

export function getSessionEmail() {
  try {
    return localStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

export function getCurrentUser() {
  const email = getSessionEmail();
  return email ? toPublicUser(getUsers()[email]) : null;
}

export function subscribe(callback) {
  const onStorage = (event) => {
    if (!event.key || event.key === SESSION_KEY) callback();
  };
  window.addEventListener(AUTH_EVENT, callback);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(AUTH_EVENT, callback);
    window.removeEventListener("storage", onStorage);
  };
}

// ---------- Auth actions ----------

export async function signUp({ name, email, password }) {
  await wait();
  const users = getUsers();
  const key = normalizeEmail(email);

  if (users[key]) {
    throw new Error("An account with this email already exists. Please log in instead.");
  }

  users[key] = {
    name: name.trim(),
    email: key,
    passwordHash: hashPassword(password),
    role: "client",
    createdAt: new Date().toISOString(),
  };

  if (!write(USERS_KEY, users)) {
    throw new Error("Couldn't save your account in this browser. Allow site data and try again.");
  }

  setSession(key);
  return toPublicUser(users[key]);
}

export async function signIn({ email, password }) {
  await wait();
  const user = getUsers()[normalizeEmail(email)];

  if (!user || user.passwordHash !== hashPassword(password)) {
    throw new Error("Incorrect email or password.");
  }

  setSession(user.email);
  return toPublicUser(user);
}

export async function signOut() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
  emitChange();
}

// ---------- Quotes ----------

export async function saveQuote(quote) {
  await wait();
  const user = getCurrentUser();
  if (!user) throw new Error("Please log in to submit a quote request.");

  const entry = {
    ...quote,
    id: `ZQ-${Date.now().toString(36).toUpperCase().slice(-6)}`,
    userEmail: user.email,
    status: "New",
    read: false,
    notes: [],
    replies: [],
    activity: [{ type: "created", text: "Quote request submitted", by: user.name, at: new Date().toISOString() }],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const all = read(QUOTES_KEY, []);
  all.unshift(entry);
  if (!write(QUOTES_KEY, all)) {
    throw new Error("Couldn't save your request in this browser. Please try again.");
  }
  return entry;
}

export function getMyQuotes() {
  const user = getCurrentUser();
  if (!user) return [];
  return read(QUOTES_KEY, [])
    .filter((quote) => quote.userEmail === user.email)
    .map((quote) => ({ ...quote, status: quote.status === "Received" ? "New" : quote.status }));
}

// ---------- Helpers ----------

// Only allow same-site redirects like "/get-a-quote" (never "//evil.com").
export function safeNext(value, fallback = "/") {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : fallback;
}

export function loginUrl(next = window.location.pathname + window.location.search, extra = "") {
  return `/login?next=${encodeURIComponent(next)}${extra}`;
}

export function initials(name = "") {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase() || "U"
  );
}
