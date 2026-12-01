import { useEffect, useRef, useState } from "react";
import { initials, isHrAdmin, signOut } from "../../lib/auth";
import { getUnreadCount, subscribeQuotes } from "../../lib/adminApi";

function NavIcon({ name }) {
  const paths = {
    dashboard: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    quotes: <><path d="M6 3h9l4 4v14H6z" /><path d="M15 3v5h4M9 12h6M9 16h4" /></>,
    clients: <><circle cx="9" cy="8" r="3" /><path d="M3.5 20v-1.5A5.5 5.5 0 0 1 9 13a5.5 5.5 0 0 1 5.5 5.5V20M16 5.5a3 3 0 0 1 0 5.5M17 14a5 5 0 0 1 3.5 4.8V20" /></>,
    careers: <><path d="M4 7h16v13H4z" /><path d="M9 7V4h6v3M8 12h8M10 16h4" /></>,
    hrms: <><circle cx="9" cy="7" r="3" /><path d="M3.5 19v-1.5A5.5 5.5 0 0 1 9 12a5.5 5.5 0 0 1 5.5 5.5V19M15 4.5a3 3 0 0 1 0 5.8M16.5 13a5.5 5.5 0 0 1 4 5.3V19" /></>,
    employee: <><circle cx="12" cy="8" r="3.5" /><path d="M5 21v-2a7 7 0 0 1 14 0v2" /></>,
    salary: <><rect x="3" y="6" width="18" height="14" rx="2" /><path d="M3 10h18M16 15h2M7 15h5" /></>,
  };
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-[18px] w-[18px]" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
}

const NAV = [
  { href: "/admin", label: "Dashboard", icon: <NavIcon name="dashboard" />, match: (p) => p === "/admin" },
  { href: "/admin/quotes", label: "Quotes", icon: <NavIcon name="quotes" />, match: (p) => p.startsWith("/admin/quotes"), badge: true },
  { href: "/admin/clients", label: "Clients", icon: <NavIcon name="clients" />, match: (p) => p.startsWith("/admin/clients") },
  { href: "/admin/careers", label: "Careers", icon: <NavIcon name="careers" />, match: (p) => p.startsWith("/admin/careers") },
  { href: "/admin/hrms", label: "HRMS", icon: <NavIcon name="hrms" />, match: (p) => p === "/admin/hrms" || p === "/admin/hrms/overview" },
  { href: "/admin/hrms/employees", label: "Employees", icon: <NavIcon name="employee" />, match: (p) => p.startsWith("/admin/hrms/employees"), child: true },
  { href: "/admin/hrms/salaries", label: "Salary", icon: <NavIcon name="salary" />, match: (p) => p.startsWith("/admin/hrms/salaries"), child: true },
];

const logOut = async () => {
  await signOut();
  window.location.href = "/login?next=%2Fadmin";
};

function SidebarContent({ path, unread, onNavigate, user }) {
  return (
    <>
      <a href="/admin" className="flex items-center gap-3 px-5 py-4" onClick={onNavigate}>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#F6D9A6] via-[#C79B50] to-[#7E5A2A] p-[2px]">
          <span className="flex h-full w-full items-center justify-center rounded-full bg-white">
            <img src="/zorant-logo-exact.png" alt="" className="h-7 w-7 object-contain" />
          </span>
        </span>
        <span className="leading-tight">
          <strong className="font-brand block text-[15px] font-bold text-white">Zorant</strong>
          <small className="text-[10px] font-semibold uppercase tracking-[2px] text-[#E6BE80]">Admin Portal</small>
        </span>
      </a>

      <nav aria-label="Admin" className="mt-2 flex-1 space-y-1 px-3">
        {NAV.filter((item) => isHrAdmin(user) || !item.href.includes("/salaries")).map((item) => {
          const active = item.match(path);
          return (
            <a
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${item.child ? "ml-5 py-2 text-[13px]" : ""} ${
                active
                  ? "bg-[#C79B50]/15 text-[#F3D19A] shadow-[inset_3px_0_0_#C79B50]"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              }`}
            >
              <span aria-hidden="true" className="w-5 text-center text-base">{item.icon}</span>
              <span className="flex-1">{item.label}</span>
              {item.badge && unread > 0 && (
                <span className="rounded-full bg-[#C79B50] px-2 py-0.5 text-[11px] font-bold text-white" aria-label={`${unread} unread`}>
                  {unread}
                </span>
              )}
            </a>
          );
        })}
      </nav>

      <div className="space-y-1 border-t border-white/10 p-3">
        <a href="/" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-400 transition hover:bg-white/5 hover:text-white">
          <span aria-hidden="true" className="w-5 text-center">↗</span> View website
        </a>
        <button
          type="button"
          onClick={logOut}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-400 transition hover:bg-red-500/10 hover:text-red-300"
        >
          <span aria-hidden="true" className="w-5 text-center">⏻</span> Log out
        </button>
      </div>
    </>
  );
}

function UserMenu({ user }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 transition hover:bg-slate-100"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#F6D9A6] via-[#C79B50] to-[#7E5A2A] p-[2px]">
          <span className="flex h-full w-full items-center justify-center rounded-full bg-[#12344A] font-heading text-xs font-bold text-[#F3D19A]">
            {initials(user.name)}
          </span>
        </span>
        <span className="hidden text-left leading-tight sm:block">
          <span className="block text-sm font-bold text-[#112B3C]">{user.name}</span>
          <span className="block text-[11px] text-slate-500">Administrator</span>
        </span>
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full z-30 mt-2 w-56 overflow-hidden rounded-xl border border-slate-100 border-t-[3px] border-t-[#C79B50] bg-white shadow-[0_18px_45px_rgba(16,45,61,0.16)]">
          <p className="truncate border-b border-slate-100 px-4 py-3 text-xs text-slate-500">{user.email}</p>
          <a role="menuitem" href="/" className="block px-4 py-2.5 text-sm font-medium text-[#112B3C] hover:bg-[#F8F5EF] hover:text-[#B58A45]">
            View website
          </a>
          <button role="menuitem" type="button" onClick={logOut} className="w-full border-t border-slate-100 px-4 py-2.5 text-left text-sm font-semibold text-red-600 hover:bg-red-50">
            Log out
          </button>
        </div>
      )}
    </div>
  );
}

export default function AdminLayout({ user, children }) {
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  const [unread, setUnread] = useState(0);
  const [drawer, setDrawer] = useState(false);
  const [search, setSearch] = useState(() => new URLSearchParams(window.location.search).get("search") || "");

  useEffect(() => {
    // The API call is asynchronous, so keep its result in state instead of using it as a store snapshot.
    let active = true;
    const refreshUnread = () => Promise.resolve(getUnreadCount()).then((count) => active && setUnread(count)).catch(() => {});
    refreshUnread();
    const unsubscribe = subscribeQuotes(refreshUnread);
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!drawer) return;
    const onKey = (e) => e.key === "Escape" && setDrawer(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [drawer]);

  const onSearch = (event) => {
    event.preventDefault();
    const term = search.trim();
    window.location.href = term ? `/admin/quotes?search=${encodeURIComponent(term)}` : "/admin/quotes";
  };

  return (
    <div className="min-h-screen bg-[#F7F8F9] text-[#112B3C]">
      {/* DESKTOP SIDEBAR */}
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-60 flex-col bg-gradient-to-b from-[#0E3041] to-[#0B2635] lg:flex">
        <SidebarContent path={path} unread={unread} user={user} />
      </aside>

      {/* MOBILE DRAWER */}
      {drawer && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-black/40" onClick={() => setDrawer(false)} />
          <aside className="relative flex h-full w-64 flex-col bg-gradient-to-b from-[#0E3041] to-[#0B2635] shadow-xl">
            <SidebarContent path={path} unread={unread} user={user} onNavigate={() => setDrawer(false)} />
          </aside>
        </div>
      )}

      <div className="lg:pl-60">
        {/* TOP BAR */}
        <header className="sticky top-0 z-10 flex h-14 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6">
          <button
            type="button"
            onClick={() => setDrawer(true)}
            aria-label="Open menu"
            className="flex h-9 w-9 items-center justify-center rounded-md text-xl text-[#112B3C] hover:bg-slate-100 lg:hidden"
          >
            ☰
          </button>

          <form onSubmit={onSearch} role="search" className="relative max-w-md flex-1">
            <span aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">⌕</span>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search quotes by ID, name, email…"
              aria-label="Search quotes"
              className="h-9 w-full rounded-full border border-slate-200 bg-slate-50 pl-8 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#C79B50] focus:bg-white focus:ring-2 focus:ring-[#C79B50]/20"
            />
          </form>

          <div className="ml-auto">
            <UserMenu user={user} />
          </div>
        </header>

        <main className="px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
