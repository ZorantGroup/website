import { FaBuilding, FaFileInvoice, FaHome, FaQuestionCircle, FaSignOutAlt, FaUserEdit } from "react-icons/fa";
import { signOut } from "../../lib/auth";
import useAuth from "../../lib/useAuth";

const items = [
  ["Overview", "/client", FaHome],
  ["My Quotes", "/my-quotes", FaFileInvoice],
  ["New Quote Request", "/get-a-quote", FaUserEdit],
  ["Profile & Company", "/profile", FaBuilding],
  ["Help & Support", "/help-support", FaQuestionCircle],
];

export default function ClientPortalLayout({ children, title, eyebrow, action, contentClassName = "" }) {
  const user = useAuth();
  const path = window.location.pathname;

  // The desktop rail and mobile strip share this logout path so both layouts clear the same session.
  const logout = async () => {
    await signOut();
    window.location.href = "/";
  };

  return (
    <div className="bg-[#F8F6F1] text-[#112B3C]">
      <div className="mx-auto grid max-w-[1480px] gap-0 lg:block lg:min-h-[calc(100vh-4rem)] lg:max-w-none lg:px-0 lg:py-0">
        <aside className="hidden h-full border-b border-slate-200 bg-white lg:fixed lg:left-0 lg:top-16 lg:z-30 lg:block lg:h-[calc(100vh-4rem)] lg:w-[236px] lg:overflow-hidden lg:rounded-none lg:border-b-0 lg:border-r">
          <div className="hidden px-5 pb-4 pt-6 lg:block">
            <p className="text-[10px] font-bold uppercase tracking-[1.8px] text-slate-400">Client account</p>
            <p className="mt-1 truncate text-sm font-bold">{user?.name || "Your account"}</p>
          </div>
          <nav aria-label="Client account navigation" className="flex flex-wrap gap-1 overflow-visible p-2 lg:block lg:px-3 lg:pb-5 max-lg:grid max-lg:grid-cols-3 max-lg:gap-1.5">
            {items.map(([label, href, Icon]) => {
              const active = href === "/client" ? path === "/client" : href === path;
              return (
                <a
                  key={label}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-w-max items-center gap-2.5 rounded-md px-3 py-2.5 text-xs font-semibold transition lg:mb-1 lg:min-h-10 lg:min-w-0 lg:justify-start max-lg:min-w-0 max-lg:min-h-12 max-lg:justify-center max-lg:gap-1.5 max-lg:px-2 max-lg:text-[11px] ${active ? "bg-[#FBF7EF] text-[#B58A45]" : "text-slate-600 hover:bg-[#F8F5EF] hover:text-[#B58A45]"}`}
                >
                  <Icon aria-hidden="true" className="h-4 w-4 shrink-0 lg:w-5" />
                  <span>{label}</span>
                </a>
              );
            })}
            <button type="button" onClick={logout} className="flex min-w-max items-center gap-2.5 rounded-md px-3 py-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 lg:min-h-10 lg:w-full lg:justify-start max-lg:col-span-3 max-lg:min-h-11 max-lg:justify-center">
              <FaSignOutAlt aria-hidden="true" className="h-4 w-4 shrink-0 lg:w-5" />
              <span>Log out</span>
            </button>
          </nav>
        </aside>

        <main className="min-w-0 bg-[#F8F6F1] px-4 py-5 sm:px-6 lg:ml-[236px] lg:min-h-[calc(100vh-4rem)] lg:px-9 lg:py-8">
          {/* Keep portal navigation below the sticky site header on mobile while allowing long labels to move sideways. */}
          <nav aria-label="Mobile client portal navigation" className="sticky top-16 z-20 -mx-4 -mt-5 mb-5 flex gap-1 overflow-x-auto overflow-y-hidden border-b border-slate-200 bg-white px-3 py-2 shadow-sm sm:-mx-6 sm:px-5 lg:hidden">
            {items.map(([label, href, Icon]) => {
              const active = href === "/client" ? path === "/client" : href === path;
              return <a key={label} href={href} aria-current={active ? "page" : undefined} className={`flex min-h-10 shrink-0 items-center gap-2 rounded-md px-3 text-xs font-semibold ${active ? "bg-[#FBF7EF] text-[#B58A45]" : "text-slate-600 hover:bg-[#F8F5EF]"}`}><Icon aria-hidden="true" className="h-3.5 w-3.5" />{label}</a>;
            })}
          </nav>
          <div className={contentClassName}>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-[2px] text-[#B58A45]">{eyebrow || "Client portal"}</span>
                <h1 className="mt-1 font-heading text-2xl font-bold text-[#112B3C] sm:text-3xl">{title}</h1>
              </div>
              {action}
            </div>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
