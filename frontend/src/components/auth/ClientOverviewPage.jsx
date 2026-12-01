import { useEffect, useState } from "react";
import { getMyQuotes, isAdmin, loginUrl } from "../../lib/auth";
import useAuth from "../../lib/useAuth";
import { StatusBadge } from "../admin/AdminUi";
import ClientPortalLayout from "./ClientPortalLayout";

export default function ClientOverviewPage() {
  const user = useAuth();
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    // Keep client data scoped to the signed-in browser session and redirect admins to their own portal.
    if (!user) window.location.replace(loginUrl("/client"));
    else if (isAdmin(user)) window.location.replace("/admin");
    else getMyQuotes().then(setQuotes).catch((e) => setError(e.message)).finally(() => setLoading(false));
  }, [user]);

  if (!user || isAdmin(user)) return null;
  const active = quotes.filter((quote) => !["Closed", "Rejected"].includes(quote.status)).length;
  const needsReply = quotes.filter((quote) => quote.status === "Quote Sent").length;

  return (
    <ClientPortalLayout title="Your workspace" eyebrow={`Welcome back, ${user.name.split(" ")[0]}`} action={<a href="/get-a-quote" className="inline-flex min-h-11 items-center rounded-md bg-[#C79B50] px-5 text-sm font-semibold text-white transition hover:bg-[#B38842]">New Quote Request</a>}>
      <p className="mt-1 text-sm leading-6 text-slate-600">Track your requests and stay connected with the Zorant team.</p>
       {loading && <p className="mt-7 rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500">Loading your workspace…</p>}
       {error && <p role="alert" className="mt-7 rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">{error}</p>}
       {!loading && !error && <div className="mt-7 grid gap-3 sm:grid-cols-3">
        {[["Active requests", active, "Currently open"], ["Needs your response", needsReply, "Review a proposal"], ["Total requests", quotes.length, "Across your account"]].map(([label, value, hint]) => (
          <div key={label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_10px_25px_rgba(16,45,61,0.04)]"><p className="text-xs font-bold uppercase tracking-[1.3px] text-slate-500">{label}</p><p className="mt-2 font-heading text-3xl font-bold">{value}</p><p className="mt-1 text-xs text-[#B58A45]">{hint}</p></div>
        ))}
       </div>}
      <div className="mt-8 flex items-center justify-between"><h2 className="font-heading text-lg font-bold">Recent requests</h2><a href="/my-quotes" className="text-sm font-semibold text-[#B58A45] hover:underline">View all</a></div>
       {!loading && !error && <div className="mt-3 rounded-xl border border-slate-200 bg-white px-5">
        {quotes.length === 0 ? <div className="py-10 text-center"><p className="font-heading font-bold">No quote requests yet</p><p className="mt-1 text-sm text-slate-500">Start by telling us about your project.</p><a href="/get-a-quote" className="mt-4 inline-flex text-sm font-semibold text-[#B58A45]">Create a request →</a></div> : quotes.slice(0, 3).map((quote) => <a key={quote.id} href="/my-quotes" className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 py-4 last:border-0"><span><span className="block font-semibold">{quote.service}</span><span className="mt-1 block text-xs text-slate-500">{quote.id}</span></span><span className="flex items-center gap-3"><StatusBadge status={quote.status} /><span className="text-lg text-[#B58A45]">→</span></span></a>)}
       </div>}
    </ClientPortalLayout>
  );
}
