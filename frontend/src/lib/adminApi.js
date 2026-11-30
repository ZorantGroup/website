import { request } from "./api";

export const STATUSES = ["New", "In Review", "Quote Sent", "Accepted", "Rejected", "Closed"];
const CHANGE_EVENT = "zorant-quotes-change";
const emit = () => window.dispatchEvent(new Event(CHANGE_EVENT));
export function subscribeQuotes(callback) { const poll = () => getUnreadCount().then(callback).catch(() => {}); const timer = window.setInterval(poll, 30000); window.addEventListener("focus", poll); window.addEventListener(CHANGE_EVENT, callback); return () => { clearInterval(timer); window.removeEventListener("focus", poll); window.removeEventListener(CHANGE_EVENT, callback); }; }
export async function getQuotes(filters = {}) { const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value)); const data = await request("GET", `/admin/quotes${query.toString() ? `?${query}` : ""}`); return Array.isArray(data) ? data : data?.quotes || []; }
export const getQuote = (id) => request("GET", `/admin/quotes/${id}`);
export async function markRead(id) { const result = await request("PATCH", `/admin/quotes/${id}`, { read: true }); emit(); return result; }
export async function updateStatus(id, status) { const result = await request("PATCH", `/admin/quotes/${id}`, { status }); emit(); return result; }
export async function addNote(id, text) { const result = await request("POST", `/admin/quotes/${id}/notes`, { text }); emit(); return result; }
export async function sendReply(id, text) { const result = await request("POST", `/admin/quotes/${id}/replies`, { text }); emit(); return result; }
export const getStats = () => request("GET", "/admin/stats");
export async function getUnreadCount() { const data = await request("GET", "/admin/quotes/unread-count"); return data?.unread ?? 0; }
export async function getClients() { const data = await request("GET", "/admin/clients"); return Array.isArray(data) ? data : data?.clients || []; }
export function downloadQuotesCsv(quotes, filename = "zorant-quotes.csv") { const columns = ["id", "createdAt", "status", "service", "name", "email", "company", "phone", "budget", "description"]; const csv = [columns, ...quotes.map((quote) => columns.map((column) => String(quote[column] ?? "").replaceAll('"', '""')))].map((row) => row.map((value) => `"${value}"`).join(",")).join("\n"); const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); const link = document.createElement("a"); link.href = url; link.download = filename; link.click(); URL.revokeObjectURL(url); }
