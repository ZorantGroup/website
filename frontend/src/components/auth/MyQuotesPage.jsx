import { useEffect } from "react";
import { getMyQuotes, initials, isAdmin, loginUrl } from "../../lib/auth";
import useAuth from "../../lib/useAuth";
import ScrollReveal from "../ScrollReveal";
import { StatusBadge } from "../admin/AdminUi";
import { formatDateTime } from "../admin/adminFormat";

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default function MyQuotesPage() {
  const user = useAuth();

  useEffect(() => {
    if (!user) window.location.replace(loginUrl("/my-quotes"));
    else if (isAdmin(user)) window.location.replace("/admin");
  }, [user]);

  if (!user || isAdmin(user)) return null;

  const quotes = getMyQuotes();

  return (
    <div className="bg-[#F8F6F1] text-[#112B3C]">
      {/* COMPACT BANNER */}
      <section className="relative overflow-hidden bg-[#0E3041]">
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B2635] via-[#0E3041] to-[#173D50]" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 top-1/2 h-64 w-64 -translate-y-1/2 opacity-60">
          <span className="absolute inset-0 rounded-full border border-dashed border-[#C79B50]/45 animate-[spin_40s_linear_infinite] motion-reduce:animate-none" />
          <span className="absolute inset-10 rounded-full border border-[#C79B50]/25" />
        </div>

        <div className="relative mx-auto flex max-w-[1480px] flex-col gap-5 px-5 py-7 sm:flex-row sm:items-center sm:justify-between sm:px-6 md:py-8">
          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#F6D9A6] via-[#C79B50] to-[#7E5A2A] p-[2px]">
              <span className="flex h-full w-full items-center justify-center rounded-full bg-[#12344A] font-heading text-lg font-bold text-[#F3D19A]">
                {initials(user.name)}
              </span>
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[2px] text-[#E6BE80]">My Account</p>
              <h1 className="mt-0.5 text-2xl font-bold text-white sm:text-3xl">Hello, {user.name.split(" ")[0]}</h1>
              <p className="text-sm text-slate-300">{user.email}</p>
            </div>
          </div>

          <a
            href="/get-a-quote"
            className="group inline-flex w-fit items-center gap-3 rounded-full bg-gradient-to-br from-[#E6BE80] via-[#C79B50] to-[#9E7536] py-1.5 pl-5 pr-1.5 text-sm font-semibold text-white shadow-[0_0_0_5px_rgba(199,155,80,0.18)] transition hover:-translate-y-0.5"
          >
            New Quote Request
            <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-full bg-[#112B3C] text-[#E6BE80] transition-transform group-hover:translate-x-0.5">
              +
            </span>
          </a>
        </div>
      </section>

      {/* QUOTES */}
      <section className="px-5 py-8 sm:px-6 md:py-10">
        <div className="mx-auto max-w-[1480px]">
          <div className="flex items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-[2px] text-[#B58A45]">Your Requests</span>
              <h2 className="mt-1 text-2xl font-bold">My Quotes</h2>
            </div>
            <span className="text-sm text-slate-500">
              {quotes.length} {quotes.length === 1 ? "request" : "requests"}
            </span>
          </div>

          {quotes.length === 0 ? (
            <ScrollReveal className="mt-6 flex flex-col items-center rounded-2xl border border-dashed border-[#C79B50]/50 bg-white px-6 py-12 text-center">
              <span className="relative flex h-16 w-16 items-center justify-center">
                <span className="absolute -inset-1.5 rounded-full border border-dashed border-[#C79B50]/50" />
                <span className="flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br from-[#F6D9A6] via-[#C79B50] to-[#7E5A2A] p-[2px]">
                  <span className="flex h-full w-full items-center justify-center rounded-full bg-[#12344A] text-xl text-[#F3D19A]">✎</span>
                </span>
              </span>
              <h3 className="mt-5 text-lg font-bold">No quote requests yet</h3>
              <p className="mt-1 max-w-sm text-sm text-slate-600">
                Tell us about your project and your request will appear here.
              </p>
              <a href="/get-a-quote" className="mt-5 rounded-md bg-[#C79B50] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#B38842]">
                Request a Quote →
              </a>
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

          <p className="mt-6 text-center text-xs text-slate-400">
            Demo mode: requests are stored only in this browser.
          </p>
        </div>
      </section>
    </div>
  );
}
