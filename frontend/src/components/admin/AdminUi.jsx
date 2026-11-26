// Small shared building blocks for the admin portal.
import { STATUS_STYLES } from "./adminFormat";



export function StatusBadge({ status, className = "" }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.Closed;
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${style.badge} ${className}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {status}
    </span>
  );
}

export function Card({ className = "", children }) {
  return <div className={`rounded-xl border border-slate-200 bg-white ${className}`}>{children}</div>;
}

export function Spinner({ label = "Loading…" }) {
  return (
    <div className="flex items-center justify-center gap-3 py-12 text-sm text-slate-500" role="status">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#C79B50]/30 border-t-[#C79B50]" />
      {label}
    </div>
  );
}

export function ErrorBox({ children }) {
  if (!children) return null;
  return (
    <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      {children}
    </p>
  );
}

// Gold-ring empty state (same motif as the public site).
export function EmptyState({ icon = "✎", title, text, children }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <span className="relative flex h-14 w-14 items-center justify-center">
        <span className="absolute -inset-1.5 rounded-full border border-dashed border-[#C79B50]/50" />
        <span className="flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br from-[#F6D9A6] via-[#C79B50] to-[#7E5A2A] p-[2px]">
          <span className="flex h-full w-full items-center justify-center rounded-full bg-[#12344A] text-lg text-[#F3D19A]">{icon}</span>
        </span>
      </span>
      <h3 className="mt-4 text-base font-bold text-[#112B3C]">{title}</h3>
      {text && <p className="mt-1 max-w-sm text-sm text-slate-500">{text}</p>}
      {children}
    </div>
  );
}

export function PageHeader({ eyebrow, title, children }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        {eyebrow && <p className="text-xs font-bold uppercase tracking-[2px] text-[#B58A45]">{eyebrow}</p>}
        <h1 className="mt-0.5 text-2xl font-bold text-[#112B3C]">{title}</h1>
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}
