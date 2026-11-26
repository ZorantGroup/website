import ScrollReveal from "../ScrollReveal";

const benefits = [
  "Request quotes for any Zorant service",
  "Track every request in My Quotes",
  "Your details are saved, so there's no retyping",
];

function CheckRing() {
  return (
    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#F6D9A6] via-[#C79B50] to-[#7E5A2A] p-[2px]">
      <span className="flex h-full w-full items-center justify-center rounded-full bg-[#12344A] text-[11px] font-bold text-[#F3D19A]">
        ✓
      </span>
    </span>
  );
}

export default function AuthLayout({ eyebrow, title, subtitle, children, footer }) {
  return (
    <section className="relative flex min-h-[calc(100dvh-6rem)] flex-col justify-center overflow-hidden bg-[#F8F6F1] px-4 py-8 sm:px-6 md:py-10">
      {/* Faint corner rings */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -left-28 -top-28 h-72 w-72 rounded-full border border-dashed border-[#C79B50]/30"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-36 -right-24 h-80 w-80 rounded-full border border-[#C79B50]/20"
      />

      <ScrollReveal className="relative mx-auto grid max-w-5xl overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-[0_24px_60px_rgba(16,45,61,0.12)] lg:grid-cols-[0.9fr_1.1fr]">
        {/* LEFT: brand panel (desktop) */}
        <aside className="relative hidden overflow-hidden bg-[#0E3041] p-10 text-white lg:flex lg:flex-col">
          <div className="absolute inset-0 bg-gradient-to-br from-[#0B2635] via-[#0E3041] to-[#173D50]" />

          {/* Orbit rings, bottom-right */}
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72">
            <span className="absolute inset-0 rounded-full border border-dashed border-[#C79B50]/40 animate-[spin_40s_linear_infinite] motion-reduce:animate-none" />
            <span className="absolute inset-10 rounded-full border border-[#C79B50]/25" />
            <span className="absolute inset-[72px] rounded-full bg-[radial-gradient(circle,rgba(199,155,80,0.45),rgba(199,155,80,0)_70%)]" />
          </div>

          <div className="relative">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#F6D9A6] via-[#C79B50] to-[#7E5A2A] p-[2px]">
                <span className="flex h-full w-full items-center justify-center rounded-full bg-white">
                  <img src="/zorant_logo_transparent.png" alt="" className="h-7 w-7 object-contain" />
                </span>
              </span>
              <span className="text-xs font-bold uppercase tracking-[2px] text-[#E6BE80]">
                Zorant Client Account
              </span>
            </div>

            <h2 className="mt-8 text-3xl font-bold leading-tight">
              Your projects,
              <span className="block text-[#E6BE80]">in one place.</span>
            </h2>

            <p className="mt-3 max-w-xs text-sm leading-6 text-slate-300">
              Create a free account to request quotes and keep track of every enquiry you send us.
            </p>

            <ul className="mt-8 space-y-4">
              {benefits.map((item) => (
                <li key={item} className="flex items-center gap-3 text-sm text-slate-200">
                  <CheckRing />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* RIGHT: form */}
        <div className="p-6 sm:p-10">
          {eyebrow && (
            <div className="flex items-center gap-3">
              <span className="h-0.5 w-6 bg-[#C79B50]" />
              <span className="text-xs font-bold uppercase tracking-[2px] text-[#B58A45]">{eyebrow}</span>
            </div>
          )}

          <h1 className="mt-2 text-2xl font-bold text-[#112B3C] sm:text-3xl">{title}</h1>

          {subtitle && <p className="mt-2 text-sm leading-6 text-slate-600">{subtitle}</p>}

          <div className="mt-6">{children}</div>

          {footer && (
            <div className="mt-6 border-t border-slate-100 pt-5 text-sm text-slate-600">{footer}</div>
          )}
        </div>
      </ScrollReveal>

      <footer className="relative mx-auto mt-5 flex w-full max-w-5xl flex-wrap items-center justify-center gap-x-4 gap-y-2 text-center text-xs text-slate-500 sm:justify-between">
        <span>© 2026 Zorant Group Private Limited</span>
        <a href="/" className="font-semibold text-[#B58A45] transition hover:text-[#9B7438] hover:underline">
          ← Back to website
        </a>
      </footer>
    </section>
  );
}
