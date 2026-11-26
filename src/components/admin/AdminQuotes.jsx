import { useEffect, useState } from "react";
import { services as serviceData } from "../../data/content";
import { downloadQuotesCsv, getQuotes, getStats, STATUSES, subscribeQuotes } from "../../lib/adminApi";
import { Card, EmptyState, ErrorBox, PageHeader, Spinner, StatusBadge } from "./AdminUi";
import { formatDate, inputClass, outlineButton, timeAgo } from "./adminFormat";

const SERVICES = serviceData.map((s) => s.title);
const PAGE_SIZE = 10;
const FILTER_KEYS = ["search", "status", "service", "from", "to", "sort"];

const readFilters = () => {
  const params = new URLSearchParams(window.location.search);
  return Object.fromEntries(FILTER_KEYS.map((key) => [key, params.get(key) || ""]));
};

// Keep filters in the URL so the view can be bookmarked / refreshed.
const writeFilters = (filters) => {
  const params = new URLSearchParams();
  FILTER_KEYS.forEach((key) => filters[key] && params.set(key, filters[key]));
  const query = params.toString();
  window.history.replaceState(null, "", `/admin/quotes${query ? `?${query}` : ""}`);
};

const openQuote = (id) => {
  window.location.href = `/admin/quotes/${encodeURIComponent(id)}`;
};

export default function AdminQuotes() {
  const [filters, setFilters] = useState(readFilters);
  const [searchText, setSearchText] = useState(filters.search);
  const [quotes, setQuotes] = useState(null);
  const [counts, setCounts] = useState({});
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => subscribeQuotes(() => setRefresh((n) => n + 1)), []);

  // Debounce typing in the search box.
  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters((f) => (f.search === searchText ? f : { ...f, search: searchText }));
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchText]);

  useEffect(() => {
    let cancelled = false;
    writeFilters(filters);
    Promise.all([getQuotes(filters), getStats()])
      .then(([list, stats]) => {
        if (cancelled) return;
        setQuotes(list);
        setCounts({ "": stats.total, ...stats.byStatus });
        setError("");
      })
      .catch((err) => !cancelled && setError(err.message));
    return () => {
      cancelled = true;
    };
  }, [filters, refresh]);

  const setFilter = (key, value) => {
    setFilters((f) => ({ ...f, [key]: value }));
    setPage(1);
  };

  const clearFilters = () => {
    setSearchText("");
    setFilters(Object.fromEntries(FILTER_KEYS.map((k) => [k, ""])));
    setPage(1);
  };

  const hasFilters = FILTER_KEYS.some((k) => k !== "status" && k !== "sort" && filters[k]);
  const pages = quotes ? Math.max(1, Math.ceil(quotes.length / PAGE_SIZE)) : 1;
  const current = Math.min(page, pages);
  const visible = quotes ? quotes.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE) : [];

  return (
    <div className="space-y-5">
      <PageHeader eyebrow="Requests" title="Quotes">
        <button
          type="button"
          className={outlineButton}
          disabled={!quotes?.length}
          onClick={() => downloadQuotesCsv(quotes, `zorant-quotes-${new Date().toISOString().slice(0, 10)}.csv`)}
        >
          ⤓ Export CSV
        </button>
      </PageHeader>

      {/* STATUS TABS */}
      <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <div role="tablist" aria-label="Filter by status" className="flex w-max gap-1 rounded-lg border border-slate-200 bg-white p-1">
          {["", ...STATUSES].map((status) => {
            const active = filters.status === status;
            return (
              <button
                key={status || "all"}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter("status", status)}
                className={`flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-semibold transition ${
                  active ? "bg-[#112B3C] text-white" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {status || "All"}
                <span className={`rounded-full px-1.5 text-[11px] ${active ? "bg-white/15 text-[#F3D19A]" : "bg-slate-100 text-slate-500"}`}>
                  {counts[status] ?? 0}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* FILTERS */}
      <Card className="grid gap-3 p-3 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_0.8fr_0.8fr_0.8fr_auto] lg:items-end">
        <label className="text-xs font-semibold text-slate-500">
          Search
          <input
            type="search"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="ID, name, email, company, phone"
            className={`mt-1 ${inputClass}`}
          />
        </label>
        <label className="text-xs font-semibold text-slate-500">
          Service
          <select value={filters.service} onChange={(e) => setFilter("service", e.target.value)} className={`mt-1 ${inputClass}`}>
            <option value="">All services</option>
            {SERVICES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        <label className="text-xs font-semibold text-slate-500">
          From
          <input type="date" value={filters.from} max={filters.to || undefined} onChange={(e) => setFilter("from", e.target.value)} className={`mt-1 ${inputClass}`} />
        </label>
        <label className="text-xs font-semibold text-slate-500">
          To
          <input type="date" value={filters.to} min={filters.from || undefined} onChange={(e) => setFilter("to", e.target.value)} className={`mt-1 ${inputClass}`} />
        </label>
        <label className="text-xs font-semibold text-slate-500">
          Sort
          <select value={filters.sort || "newest"} onChange={(e) => setFilter("sort", e.target.value === "newest" ? "" : e.target.value)} className={`mt-1 ${inputClass}`}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </label>
        <button type="button" onClick={clearFilters} disabled={!hasFilters && !filters.status} className="h-[38px] rounded-md px-3 text-sm font-semibold text-[#B58A45] hover:bg-[#F8F5EF] disabled:cursor-default disabled:opacity-40">
          Clear
        </button>
      </Card>

      <ErrorBox>{error}</ErrorBox>

      <Card className="overflow-hidden">
        {quotes === null && !error ? (
          <Spinner label="Loading quotes…" />
        ) : quotes?.length === 0 ? (
          <EmptyState
            title={hasFilters || filters.status ? "No quotes match these filters" : "No quote requests yet"}
            text={hasFilters || filters.status ? "Try clearing a filter or searching for something else." : "New requests from the website will appear here."}
          >
            {(hasFilters || filters.status) && (
              <button type="button" onClick={clearFilters} className={`mt-4 ${outlineButton}`}>Clear filters</button>
            )}
          </EmptyState>
        ) : (
          quotes && (
            <>
              {/* DESKTOP TABLE */}
              <table className="hidden w-full text-left text-sm md:table">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th scope="col" className="px-4 py-3">Quote</th>
                    <th scope="col" className="px-4 py-3">Client</th>
                    <th scope="col" className="px-4 py-3">Service</th>
                    <th scope="col" className="hidden px-4 py-3 xl:table-cell">Budget</th>
                    <th scope="col" className="px-4 py-3">Status</th>
                    <th scope="col" className="px-4 py-3 text-right">Received</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visible.map((q) => (
                    <tr
                      key={q.id}
                      onClick={() => openQuote(q.id)}
                      className={`cursor-pointer transition hover:bg-[#FBF8F2] ${q.read ? "" : "bg-sky-50/40"}`}
                    >
                      <td className="px-4 py-3">
                        <a href={`/admin/quotes/${q.id}`} onClick={(e) => e.stopPropagation()} className="flex items-center gap-2 font-heading text-xs font-bold tracking-[1px] text-[#B58A45] hover:underline">
                          {!q.read && <span className="h-2 w-2 rounded-full bg-sky-500" aria-label="Unread" />}
                          {q.id}
                        </a>
                      </td>
                      <td className="px-4 py-3">
                        <p className={`${q.read ? "font-medium" : "font-bold"} text-[#112B3C]`}>{q.name}</p>
                        <p className="text-xs text-slate-500">{q.company || q.email}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-700">{q.service}</td>
                      <td className="hidden px-4 py-3 text-slate-600 xl:table-cell">{q.budget || "—"}</td>
                      <td className="px-4 py-3"><StatusBadge status={q.status} /></td>
                      <td className="px-4 py-3 text-right text-xs text-slate-500" title={formatDate(q.createdAt)}>{timeAgo(q.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* MOBILE CARDS */}
              <ul className="divide-y divide-slate-100 md:hidden">
                {visible.map((q) => (
                  <li key={q.id}>
                    <a href={`/admin/quotes/${q.id}`} className={`block px-4 py-3 ${q.read ? "" : "bg-sky-50/40"}`}>
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 font-heading text-xs font-bold tracking-[1px] text-[#B58A45]">
                          {!q.read && <span className="h-2 w-2 rounded-full bg-sky-500" aria-label="Unread" />}
                          {q.id}
                        </span>
                        <StatusBadge status={q.status} />
                      </div>
                      <p className="mt-1 font-bold text-[#112B3C]">{q.name}</p>
                      <p className="text-sm text-slate-600">{q.service}</p>
                      <p className="mt-1 text-xs text-slate-400">{timeAgo(q.createdAt)}</p>
                    </a>
                  </li>
                ))}
              </ul>

              {/* PAGINATION */}
              <div className="flex items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 text-sm text-slate-500">
                <span>
                  {(current - 1) * PAGE_SIZE + 1}–{Math.min(current * PAGE_SIZE, quotes.length)} of {quotes.length}
                </span>
                <div className="flex gap-2">
                  <button type="button" className={`${outlineButton} px-3 py-1.5`} disabled={current === 1} onClick={() => setPage(current - 1)}>
                    ← Prev
                  </button>
                  <button type="button" className={`${outlineButton} px-3 py-1.5`} disabled={current === pages} onClick={() => setPage(current + 1)}>
                    Next →
                  </button>
                </div>
              </div>
            </>
          )
        )}
      </Card>
    </div>
  );
}
