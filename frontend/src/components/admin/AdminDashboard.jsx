import { useEffect, useState } from "react";
import { services as serviceData } from "../../data/content";
import { getStats, STATUSES, subscribeQuotes } from "../../lib/adminApi";
import { Card, EmptyState, ErrorBox, PageHeader, Spinner, StatusBadge } from "./AdminUi";
import { STATUS_STYLES, timeAgo } from "./adminFormat";

const SERVICES = serviceData.map((s) => s.title);

function HeroTile({ label, value, hint, href }) {
  return (
    <a href={href} className="relative overflow-hidden rounded-xl bg-gradient-to-br from-[#0E3041] to-[#173D50] p-5 text-white transition hover:-translate-y-0.5 hover:shadow-[0_14px_35px_rgba(16,45,61,0.18)]">
      <span aria-hidden="true" className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full border border-dashed border-[#C79B50]/40 animate-[spin_30s_linear_infinite] motion-reduce:animate-none" />
      <span aria-hidden="true" className="pointer-events-none absolute -right-2 -top-2 h-16 w-16 rounded-full border border-[#C79B50]/25" />
      <p className="text-xs font-bold uppercase tracking-[2px] text-[#E6BE80]">{label}</p>
      <p className="mt-2 font-heading text-4xl font-extrabold">{value}</p>
      <p className="mt-1 text-xs text-slate-300">{hint}</p>
    </a>
  );
}

function StatusTile({ status, value }) {
  return (
    <a
      href={`/admin/quotes?status=${encodeURIComponent(status)}`}
      className="rounded-xl border border-slate-200 bg-white p-4 transition hover:border-[#C79B50] hover:shadow-[0_10px_25px_rgba(16,45,61,0.06)]"
    >
      <p className="flex items-center gap-2 text-xs font-semibold text-slate-500">
        <span className={`h-2 w-2 rounded-full ${STATUS_STYLES[status].dot}`} />
        {status}
      </p>
      <p className="mt-1.5 font-heading text-2xl font-bold text-[#112B3C]">{value}</p>
    </a>
  );
}

export default function AdminDashboard({ user }) {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => subscribeQuotes(() => setRefresh((n) => n + 1)), []);

  useEffect(() => {
    let cancelled = false;
    getStats()
      .then((s) => !cancelled && setStats(s))
      .catch((err) => !cancelled && setError(err.message));
    return () => {
      cancelled = true;
    };
  }, [refresh]);

  if (error) return <ErrorBox>{error}</ErrorBox>;
  if (!stats) return <Spinner label="Loading dashboard…" />;

  const serviceRows = SERVICES.map((name) => ({ name, count: stats.byService[name] || 0 })).sort((a, b) => b.count - a.count);
  const maxService = Math.max(1, ...serviceRows.map((r) => r.count));
  const open = (stats.byStatus.New || 0) + (stats.byStatus["In Review"] || 0) + (stats.byStatus["Quote Sent"] || 0);

  return (
    <div className="space-y-5">
      <PageHeader eyebrow="Overview" title={`Welcome back, ${user.name.split(" ")[0]}`}>
        <a href="/admin/quotes" className="text-sm font-semibold text-[#B58A45] hover:underline">View all quotes →</a>
      </PageHeader>

      {/* HEADLINE NUMBERS */}
      <div className="grid gap-4 sm:grid-cols-3">
        <HeroTile label="Unread" value={stats.unread} hint="New requests nobody has opened" href="/admin/quotes?status=New" />
        <HeroTile label="Open" value={open} hint="New, in review or quote sent" href="/admin/quotes" />
        <HeroTile label="This month" value={stats.thisMonth} hint={`${stats.total} quote requests in total`} href="/admin/quotes" />
      </div>

      {/* STATUS BREAKDOWN */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {STATUSES.map((s) => (
          <StatusTile key={s} status={s} value={stats.byStatus[s] || 0} />
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        {/* BY SERVICE */}
        <Card>
          <div className="border-b border-slate-100 px-5 py-3">
            <h2 className="text-sm font-bold uppercase tracking-[1.5px]">Quotes by service</h2>
          </div>
          <ul className="space-y-3 p-5">
            {serviceRows.map((row) => (
              <li key={row.name}>
                <a
                  href={`/admin/quotes?service=${encodeURIComponent(row.name)}`}
                  title={`${row.name}: ${row.count} ${row.count === 1 ? "quote" : "quotes"}`}
                  className="group block"
                >
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="truncate text-slate-700 group-hover:text-[#112B3C]">{row.name}</span>
                    <span className="font-semibold tabular-nums text-[#112B3C]">{row.count}</span>
                  </div>
                  <div className="mt-1.5 h-2 rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#C79B50] transition-all group-hover:bg-[#B38842]"
                      style={{ width: `${(row.count / maxService) * 100}%`, minWidth: row.count ? "8px" : 0 }}
                    />
                  </div>
                </a>
              </li>
            ))}
          </ul>
        </Card>

        {/* LATEST */}
        <Card>
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
            <h2 className="text-sm font-bold uppercase tracking-[1.5px]">Latest requests</h2>
            <a href="/admin/quotes" className="text-xs font-semibold text-[#B58A45] hover:underline">See all</a>
          </div>
          {stats.latest.length === 0 ? (
            <EmptyState title="No quote requests yet" text="New requests from the website will appear here." />
          ) : (
            <ul className="divide-y divide-slate-100">
              {stats.latest.map((q) => (
                <li key={q.id}>
                  <a href={`/admin/quotes/${q.id}`} className="flex items-center gap-3 px-5 py-3 transition hover:bg-[#FBF8F2]">
                    <span className={`h-2 w-2 shrink-0 rounded-full ${q.read ? "bg-transparent" : "bg-sky-500"}`} aria-label={q.read ? undefined : "Unread"} />
                    <div className="min-w-0 flex-1">
                      <p className={`truncate text-sm ${q.read ? "font-medium" : "font-bold"} text-[#112B3C]`}>{q.name}</p>
                      <p className="truncate text-xs text-slate-500">{q.id} · {q.service}</p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <StatusBadge status={q.status} />
                      <span className="text-[11px] text-slate-400">{timeAgo(q.createdAt)}</span>
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
