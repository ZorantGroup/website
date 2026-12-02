import { request } from "./api";

export const STATUSES = ["New", "In Review", "Quote Sent", "Accepted", "Rejected", "Closed"];
const CHANGE_EVENT = "zorant-quotes-change";
const emit = () => window.dispatchEvent(new Event(CHANGE_EVENT));
// Unread count is cached so React's useSyncExternalStore gets the same number
// back on every read; polling refreshes it and only notifies on a change.
let unreadCache = 0;
const listeners = new Set();
let pollTimer = null;
const notify = () => listeners.forEach((callback) => callback());
async function refreshUnread() {
  try {
    const data = await request("GET", "/admin/quotes/unread-count");
    const next = data?.unread ?? 0;
    if (next !== unreadCache) { unreadCache = next; notify(); }
  } catch { /* keep the last known number */ }
}
const onFocus = () => refreshUnread();
const onChange = () => { notify(); refreshUnread(); };
export function subscribeQuotes(callback) {
  listeners.add(callback);
  if (listeners.size === 1) {
    refreshUnread();
    pollTimer = window.setInterval(refreshUnread, 30000);
    window.addEventListener("focus", onFocus);
    window.addEventListener(CHANGE_EVENT, onChange);
  }
  return () => {
    listeners.delete(callback);
    if (listeners.size === 0) {
      clearInterval(pollTimer);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener(CHANGE_EVENT, onChange);
    }
  };
}
// Synchronous on purpose: read by useSyncExternalStore for the sidebar badge.
export function getUnreadCount() { return unreadCache; }
export async function getQuotes(filters = {}) { const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value)); const data = await request("GET", `/admin/quotes${query.toString() ? `?${query}` : ""}`); return Array.isArray(data) ? data : data?.quotes || []; }
export const getQuote = (id) => request("GET", `/admin/quotes/${id}`);
export async function markRead(id) { const result = await request("PATCH", `/admin/quotes/${id}`, { read: true }); emit(); return result; }
export async function updateStatus(id, status) { const result = await request("PATCH", `/admin/quotes/${id}`, { status }); emit(); return result; }
export async function addNote(id, text) { const result = await request("POST", `/admin/quotes/${id}/notes`, { text }); emit(); return result; }
export async function sendReply(id, text) { const result = await request("POST", `/admin/quotes/${id}/replies`, { text }); emit(); return result; }
export const getStats = () => request("GET", "/admin/stats");
export async function getClients() { const data = await request("GET", "/admin/clients"); return Array.isArray(data) ? data : data?.clients || []; }
export function downloadQuotesCsv(quotes, filename = "zorant-quotes.csv") { const columns = ["id", "createdAt", "status", "service", "name", "email", "company", "phone", "budget", "description"]; const csv = [columns, ...quotes.map((quote) => columns.map((column) => String(quote[column] ?? "").replaceAll('"', '""')))].map((row) => row.map((value) => `"${value}"`).join(",")).join("\n"); const url = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv" })); const link = document.createElement("a"); link.href = url; link.download = filename; link.click(); URL.revokeObjectURL(url); }
