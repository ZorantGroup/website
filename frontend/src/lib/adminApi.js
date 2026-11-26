// ============================================================
// ADMIN API (mock, browser-only)
// ------------------------------------------------------------
// Every admin screen gets its data ONLY through the functions
// in this file. They are async and return plain objects, so the
// backend team can replace each body with a real API call
// (fetch/axios) without touching any page.
//
// Contract: see docs/ADMIN_API.md
//
// For now everything is stored in this browser's localStorage,
// in the same list the public quote form writes to
// ("zorant_demo_quotes"), plus a few sample quotes for demos.
// ============================================================

import { getCurrentUser, isAdmin, listUsers } from "./auth";

const QUOTES_KEY = "zorant_demo_quotes";
const SEEDED_KEY = "zorant_demo_admin_seeded";
const CHANGE_EVENT = "zorant-quotes-change";

export const STATUSES = ["New", "In Review", "Quote Sent", "Accepted", "Rejected", "Closed"];

const wait = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms));
const now = () => new Date().toISOString();

const read = () => {
  try {
    const raw = localStorage.getItem(QUOTES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const write = (quotes) => {
  try {
    localStorage.setItem(QUOTES_KEY, JSON.stringify(quotes));
  } catch {
    throw new Error("Couldn't save changes in this browser. Allow site data and try again.");
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
};

// Fill in fields that older demo quotes don't have.
const normalize = (quote) => ({
  read: false,
  notes: [],
  replies: [],
  activity: [{ type: "created", text: "Quote request submitted", by: quote.name, at: quote.createdAt }],
  updatedAt: quote.createdAt,
  ...quote,
  status: quote.status === "Received" || !quote.status ? "New" : quote.status,
});

const daysAgo = (days, hours = 0) => new Date(Date.now() - (days * 24 + hours) * 36e5).toISOString();

const sample = (id, data, days, extra = {}) => {
  const createdAt = daysAgo(days, 3);
  return {
    id,
    company: "",
    budget: "Not decided yet",
    read: true,
    notes: [],
    replies: [],
    status: "New",
    ...data,
    createdAt,
    updatedAt: createdAt,
    activity: [{ type: "created", text: "Quote request submitted", by: data.name, at: createdAt }],
    sample: true,
    ...extra,
  };
};

const SAMPLE_QUOTES = () => [
  sample("ZQ-S1A7K2", {
    name: "Ananya Mukherjee", email: "ananya@brightkids.edu.in", userEmail: "ananya@brightkids.edu.in",
    phone: "+91 98300 11223", company: "Bright Kids Academy", service: "School Management Systems",
    budget: "₹1,00,000–₹3,00,000", read: false,
    description: "We need a system for admissions, attendance, fee collection and parent notifications for about 900 students across two branches.",
  }, 0),
  sample("ZQ-S2B9M4", {
    name: "Rohit Agarwal", email: "rohit@agarwaltextiles.com", userEmail: "rohit@agarwaltextiles.com",
    phone: "+91 90070 45566", company: "Agarwal Textiles", service: "E-commerce Solutions",
    budget: "₹50,000–₹1,00,000", read: false,
    description: "Online store for our saree collection with payment gateway, COD and shipping integration. Around 400 products to start.",
  }, 1),
  sample("ZQ-S3C1P8", {
    name: "Farhan Ali", email: "farhan@quickmeds.in", userEmail: "farhan@quickmeds.in",
    phone: "+91 98741 22001", company: "QuickMeds Pharmacy", service: "ERP Solutions",
    budget: "Above ₹3,00,000", status: "In Review",
    description: "Inventory, billing and purchase management for 6 pharmacy outlets with GST reports and expiry tracking.",
  }, 3),
  sample("ZQ-S4D6Q3", {
    name: "Megha Banerjee", email: "megha.b@gmail.com", userEmail: "megha.b@gmail.com",
    phone: "+91 83350 77889", service: "Web Design & Development", budget: "Under ₹50,000",
    status: "Quote Sent",
    description: "Portfolio website for my interior design studio with a project gallery and contact form.",
  }, 6),
  sample("ZQ-S5E2R7", {
    name: "Sourav Dutta", email: "sourav@duttalogistics.com", userEmail: "sourav@duttalogistics.com",
    phone: "+91 97480 33445", company: "Dutta Logistics", service: "Digital Marketing",
    budget: "₹50,000–₹1,00,000", status: "Accepted",
    description: "Google Ads and social media campaigns to generate B2B leads for our freight services in East India.",
  }, 12),
  sample("ZQ-S6F4T1", {
    name: "Kavita Jain", email: "kavita@jainjewellers.in", userEmail: "kavita@jainjewellers.in",
    phone: "+91 90510 66778", company: "Jain Jewellers", service: "Hosting Services",
    status: "Rejected",
    description: "Need hosting and business email for 10 users. Currently on a shared plan that is very slow.",
  }, 20),
];

const ensureSeeded = () => {
  try {
    if (localStorage.getItem(SEEDED_KEY)) return;
    const existing = read();
    const ids = new Set(existing.map((q) => q.id));
    // Written directly (no change event) because this can run during a render.
    localStorage.setItem(QUOTES_KEY, JSON.stringify([...existing, ...SAMPLE_QUOTES().filter((q) => !ids.has(q.id))]));
    localStorage.setItem(SEEDED_KEY, "1");
  } catch {
    // ignore: storage blocked
  }
};

const requireAdmin = () => {
  const user = getCurrentUser();
  if (!isAdmin(user)) throw new Error("You need an admin account to do this.");
  return user;
};

const allQuotes = () => {
  ensureSeeded();
  return read().map(normalize);
};

// Apply a change to one quote and log it in its activity history.
const updateQuote = (id, change, activityText, type = "update") => {
  const admin = requireAdmin();
  const quotes = allQuotes();
  const index = quotes.findIndex((q) => q.id === id);
  if (index === -1) throw new Error("Quote not found.");
  const at = now();
  const current = quotes[index];
  const next = { ...current, ...change(current, admin, at), updatedAt: at };
  if (activityText) {
    next.activity = [...next.activity, { type, text: activityText, by: admin.name, at }];
  }
  quotes[index] = next;
  write(quotes);
  return next;
};

// ---------- Subscriptions (live updates across tabs) ----------

export function subscribeQuotes(callback) {
  const onStorage = (event) => {
    if (!event.key || event.key === QUOTES_KEY) callback();
  };
  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener("storage", onStorage);
  };
}

// ---------- Quotes ----------

// filters: { search, status, service, from, to, sort: "newest" | "oldest" }
// Backend: GET /admin/quotes?search=&status=&service=&from=&to=&sort=
export async function getQuotes(filters = {}) {
  await wait();
  requireAdmin();
  const { search = "", status = "", service = "", from = "", to = "", sort = "newest" } = filters;
  const term = search.trim().toLowerCase();
  const fromTime = from ? new Date(`${from}T00:00:00`).getTime() : null;
  const toTime = to ? new Date(`${to}T23:59:59`).getTime() : null;

  return allQuotes()
    .filter((q) => !status || q.status === status)
    .filter((q) => !service || q.service === service)
    .filter((q) => {
      const t = new Date(q.createdAt).getTime();
      return (fromTime === null || t >= fromTime) && (toTime === null || t <= toTime);
    })
    .filter(
      (q) =>
        !term ||
        [q.id, q.name, q.email, q.company, q.phone, q.service].some((v) => v?.toLowerCase().includes(term))
    )
    .sort((a, b) => {
      const diff = new Date(b.createdAt) - new Date(a.createdAt);
      return sort === "oldest" ? -diff : diff;
    });
}

// Backend: GET /admin/quotes/:id
export async function getQuote(id) {
  await wait();
  requireAdmin();
  const quote = allQuotes().find((q) => q.id === id);
  if (!quote) throw new Error("Quote not found.");
  return quote;
}

// Backend: PATCH /admin/quotes/:id { read: true }
export async function markRead(id) {
  await wait(0);
  return updateQuote(id, () => ({ read: true }));
}

// Backend: PATCH /admin/quotes/:id { status }
export async function updateStatus(id, status) {
  await wait();
  if (!STATUSES.includes(status)) throw new Error("Unknown status.");
  return updateQuote(id, () => ({ status }), `Status changed to ${status}`, "status");
}

// Internal note: only admins see it.
// Backend: POST /admin/quotes/:id/notes { text }
export async function addNote(id, text) {
  await wait();
  const body = text.trim();
  if (!body) throw new Error("Note can't be empty.");
  return updateQuote(
    id,
    (q, admin, at) => ({ notes: [...q.notes, { text: body, by: admin.name, at }] }),
    "Added an internal note",
    "note"
  );
}

// Reply: visible to the client on their My Quotes page.
// Backend: POST /admin/quotes/:id/replies { text } (and email the client)
export async function sendReply(id, text) {
  await wait();
  const body = text.trim();
  if (!body) throw new Error("Reply can't be empty.");
  return updateQuote(
    id,
    (q, admin, at) => ({ replies: [...q.replies, { text: body, by: admin.name, at }] }),
    "Replied to the client",
    "reply"
  );
}

// ---------- Dashboard ----------

// Backend: GET /admin/stats
export async function getStats() {
  await wait();
  requireAdmin();
  const quotes = allQuotes();
  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);

  const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  const byService = {};
  quotes.forEach((q) => {
    byStatus[q.status] = (byStatus[q.status] || 0) + 1;
    byService[q.service] = (byService[q.service] || 0) + 1;
  });

  return {
    total: quotes.length,
    unread: quotes.filter((q) => !q.read).length,
    thisMonth: quotes.filter((q) => new Date(q.createdAt) >= monthStart).length,
    byStatus,
    byService,
    latest: [...quotes].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5),
  };
}

// Sync, cheap: used for the sidebar "unread" badge.
export function getUnreadCount() {
  try {
    if (!isAdmin(getCurrentUser())) return 0;
    return allQuotes().filter((q) => !q.read).length;
  } catch {
    return 0;
  }
}

// ---------- Clients ----------

// Backend: GET /admin/clients
export async function getClients() {
  await wait();
  requireAdmin();
  const map = new Map();
  listUsers()
    .filter((u) => u.role !== "admin")
    .forEach((u) => map.set(u.email, { name: u.name, email: u.email, phone: "", company: "", registered: true, joinedAt: u.createdAt, quotes: [] }));

  allQuotes().forEach((q) => {
    const key = (q.userEmail || q.email).toLowerCase();
    const client = map.get(key) || { name: q.name, email: key, phone: "", company: "", registered: false, joinedAt: q.createdAt, quotes: [] };
    client.phone ||= q.phone;
    client.company ||= q.company;
    client.quotes.push({ id: q.id, service: q.service, status: q.status, createdAt: q.createdAt });
    map.set(key, client);
  });

  return [...map.values()]
    .map((c) => ({
      ...c,
      quoteCount: c.quotes.length,
      lastQuoteAt: c.quotes.reduce((latest, q) => (q.createdAt > latest ? q.createdAt : latest), ""),
    }))
    .sort((a, b) => (b.lastQuoteAt || b.joinedAt).localeCompare(a.lastQuoteAt || a.joinedAt));
}

// ---------- Export ----------

// Pure frontend helper: downloads the given quotes as a CSV file.
export function downloadQuotesCsv(quotes, filename = "zorant-quotes.csv") {
  const columns = ["id", "createdAt", "status", "service", "name", "email", "phone", "company", "budget", "description"];
  const escape = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
  const rows = [columns.join(","), ...quotes.map((q) => columns.map((c) => escape(q[c])).join(","))];
  // BOM so Excel opens the file as UTF-8 (₹ symbols etc.)
  const blob = new Blob([String.fromCharCode(0xfeff) + rows.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
