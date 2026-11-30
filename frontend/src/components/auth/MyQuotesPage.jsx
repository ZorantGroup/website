import { useEffect, useState } from "react";
import { getMyQuotes, isAdmin, loginUrl } from "../../lib/auth";
import useAuth from "../../lib/useAuth";
import ScrollReveal from "../ScrollReveal";
import { StatusBadge } from "../admin/AdminUi";
import { formatDateTime } from "../admin/adminFormat";

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default function MyQuotesPage() {
  const user = useAuth();
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    // Load quotes after we know which user is signed in, and show loading text while waiting.
    if (!user) window.location.replace(loginUrl("/my-quotes"));
    else if (isAdmin(user)) window.location.replace("/admin");
    if (user && !isAdmin(user)) getMyQuotes().then(setQuotes).catch((e) => setError(e.message)).finally(() => setLoading(false));
  }, [user]);

  if (!user || isAdmin(user)) return null;

  return (
    <div className="bg-[#F8F6F1] text-[#112B3C]">
      {/* QUOTES */}
      <section className="px-5 py-10 sm:px-6 md:py-12">
        <div className="mx-auto max-w-[1480px]">
          <div className="flex items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-[2px] text-[#B58A45]">Welcome back, {user.name.split(" ")[0]}</span>
              <h2 className="mt-1 text-2xl font-bold">My Quotes</h2>
            </div>
            <div className="flex items-center gap-4">
              <span className="hidden text-sm text-slate-500 sm:inline">
                {quotes.length} {quotes.length === 1 ? "request" : "requests"}
              </span>
              <a href="/get-a-quote" className="inline-flex items-center gap-2 whitespace-nowrap rounded-md bg-[#C79B50] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#B38842]">
                New Quote Request <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>

          {loading ? <p className="mt-6 rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">Loading your quote requests…</p> : error ? <p className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">{error}</p> : quotes.length === 0 ? (
            <ScrollReveal className="mt-6 flex flex-col items-center rounded-xl border border-slate-200 bg-white px-6 py-9 text-center shadow-[0_14px_35px_rgba(16,45,61,0.06)]">
              <span className="flex h-14 w-14 items-center justify-center rounded-lg bg-[#C79B50]/10 text-[#B67F34]">
                <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" />
                  <path d="M14 3v5h5M9 13h6M9 17h4" />
                </svg>
              </span>
              <h3 className="mt-5 text-lg font-bold">No quote requests yet</h3>
              <p className="mt-1 max-w-sm text-sm text-slate-600">
                Click “New Quote Request” to tell us about your project. It will appear here.
              </p>
            </ScrollReveal>
          ) : (
            <ul className="mt-6 grid gap-4 md:grid-cols-2">
              {quotes.map((quote, index) => (
                <ScrollReveal
                  as="li"
                  key={quote.id}
                  delay={(index % 2) * 80}
                  className="rounded-xl border border-slate-200 bg-white p-5 transition hover:border-[#C79B50] hover:shadow-[0_14px_35px_rgba(16,45,61,0.08)]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-heading text-xs font-bold tracking-[1.5px] text-[#B58A45]">{quote.id}</span>
                    <StatusBadge status={quote.status} />
                  </div>

                  <h3 className="mt-2 text-lg font-bold">{quote.service}</h3>

                  <p className="mt-1 line-clamp-2 text-sm leading-6 text-slate-600">{quote.description}</p>

                  <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3 text-xs">
                    <div>
                      <dt className="text-slate-400">Submitted</dt>
                      <dd className="mt-0.5 font-semibold">{formatDate(quote.createdAt)}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-400">Budget</dt>
                      <dd className="mt-0.5 font-semibold">{quote.budget || "Not provided"}</dd>
                    </div>
                  </dl>

                  {quote.replies?.length > 0 && (
                    <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
                      <p className="text-xs font-bold uppercase tracking-[1.5px] text-[#B58A45]">
                        Reply from Zorant
                      </p>
                      {quote.replies.map((reply, i) => (
                        <div key={i} className="rounded-lg border-l-[3px] border-[#C79B50] bg-[#FBF8F2] px-3 py-2">
                          <p className="whitespace-pre-line text-sm leading-6 text-slate-700">{reply.text}</p>
                          <p className="mt-1 text-[11px] text-slate-400">
                            {reply.by} · {formatDateTime(reply.at)}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </ScrollReveal>
              ))}
            </ul>
          )}

          {/* HOW IT WORKS */}
          <div className="mt-10">
            <span className="text-xs font-bold uppercase tracking-[2px] text-[#B58A45]">How it works</span>
            <ol className="mt-4 grid gap-4 md:grid-cols-3">
              {[
                ["Share your requirement", "Fill the quote form with your project details and budget."],
                ["We review it", "Our team studies your needs and may call you for a quick chat."],
                ["Get your proposal", "Receive a clear scope, timeline and price. Replies show up here."],
              ].map(([title, text], i) => (
                <li key={title} className="flex gap-4 rounded-xl border border-slate-200 bg-white p-5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#C79B50]/10 font-heading text-sm font-bold text-[#9E7536]">
                    0{i + 1}
                  </span>
                  <div>
                    <h3 className="font-bold">{title}</h3>
                    <p className="mt-1 text-sm leading-6 text-slate-600">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <p className="mt-6 text-center text-xs text-slate-400">
            Demo mode: requests are stored only in this browser.
          </p>
        </div>
      </section>
    </div>
  );
}
