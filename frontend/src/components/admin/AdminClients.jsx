import { useEffect, useState } from "react";
import { getClients } from "../../lib/adminApi";
import { initials } from "../../lib/auth";
import { Card, EmptyState, ErrorBox, PageHeader, Spinner, StatusBadge } from "./AdminUi";
import { formatDate, inputClass } from "./adminFormat";

export default function AdminClients() {
  const [clients, setClients] = useState(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [openEmail, setOpenEmail] = useState("");

  useEffect(() => {
    getClients().then(setClients).catch((err) => setError(err.message));
  }, []);

  const term = search.trim().toLowerCase();
  const visible = (clients || []).filter(
    (c) => !term || [c.name, c.email, c.company, c.phone].some((v) => v?.toLowerCase().includes(term))
  );

  return (
    <div className="space-y-5">
      <PageHeader eyebrow="People" title="Clients">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search clients"
          aria-label="Search clients"
          className={`${inputClass} w-64`}
        />
      </PageHeader>

      <ErrorBox>{error}</ErrorBox>

      <Card className="overflow-hidden">
        {clients === null && !error ? (
          <Spinner label="Loading clients…" />
        ) : visible.length === 0 ? (
          <EmptyState icon="◉" title={term ? "No clients match your search" : "No clients yet"} />
        ) : (
          <ul className="divide-y divide-slate-100">
            {visible.map((c) => {
              const expanded = openEmail === c.email;
              return (
                <li key={c.email}>
                  <button
                    type="button"
                    onClick={() => setOpenEmail(expanded ? "" : c.email)}
                    aria-expanded={expanded}
                    className="flex w-full items-center gap-3 px-5 py-3 text-left transition hover:bg-[#FBF8F2]"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#F6D9A6] via-[#C79B50] to-[#7E5A2A] p-[2px]">
                      <span className="flex h-full w-full items-center justify-center rounded-full bg-[#12344A] font-heading text-xs font-bold text-[#F3D19A]">
                        {initials(c.name)}
                      </span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-bold text-[#112B3C]">{c.name}</span>
                      <span className="block truncate text-xs text-slate-500">
                        {c.email}
                        {c.company && ` · ${c.company}`}
                      </span>
                    </span>
                    <span className="hidden text-right text-xs text-slate-500 sm:block">
                      <span className="block font-semibold text-[#112B3C]">
                        {c.quoteCount} {c.quoteCount === 1 ? "quote" : "quotes"}
                      </span>
                      {c.lastQuoteAt ? `Last ${formatDate(c.lastQuoteAt)}` : `Joined ${formatDate(c.joinedAt)}`}
                    </span>
                    {c.registered && (
                      <span className="hidden rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 md:inline">Account</span>
                    )}
                    <span aria-hidden="true" className={`text-slate-400 transition-transform ${expanded ? "rotate-90" : ""}`}>›</span>
                  </button>

                  {expanded && (
                    <div className="bg-slate-50/70 px-5 py-3 sm:pl-[72px]">
                      <p className="text-xs text-slate-500">
                        {c.phone || "No phone"} · {c.registered ? "Has an account" : "No account (sample data)"}
                      </p>
                      {c.quotes.length === 0 ? (
                        <p className="mt-2 text-sm text-slate-500">No quote requests yet.</p>
                      ) : (
                        <ul className="mt-2 space-y-1.5">
                          {c.quotes.map((q) => (
                            <li key={q.id}>
                              <a href={`/admin/quotes/${q.id}`} className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-md bg-white px-3 py-2 text-sm ring-1 ring-slate-200 transition hover:ring-[#C79B50]">
                                <span className="font-heading text-xs font-bold text-[#B58A45]">{q.id}</span>
                                <span className="flex-1 text-slate-700">{q.service}</span>
                                <StatusBadge status={q.status} />
                                <span className="text-xs text-slate-400">{formatDate(q.createdAt)}</span>
                              </a>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}
