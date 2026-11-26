
import { useEffect, useRef, useState } from "react";
import Brand from "./Brand";
import { initials, isAdmin, loginUrl, signOut } from "../lib/auth";
import useAuth from "../lib/useAuth";
import {
  FaFacebookF,
  FaInstagram,
  FaTwitter,
} from "react-icons/fa";

const services = [
  { name: "ERP Solutions", href: "/#services" },
  { name: "E-commerce Solutions", href: "/#services" },
  { name: "School Management Systems", href: "/#services" },
  { name: "Digital Marketing", href: "/#services" },
  { name: "Web Design & Development", href: "/#services" },
  { name: "Hosting Services", href: "/hosting-services" },
];

// Replace # with real company social links later
const socialLinks = [
  { name: "Facebook", href: "#", Icon: FaFacebookF },
  { name: "Instagram", href: "#", Icon: FaInstagram },
  { name: "Twitter", href: "#", Icon: FaTwitter },
];

const AUTH_PAGES = ["/login", "/signup"];
const PRIVATE_PAGES = ["/my-quotes"];

const logOutAndLeave = async () => {
  await signOut();
  if (PRIVATE_PAGES.includes(window.location.pathname)) {
    window.location.href = "/";
  }
};

// Login link that brings the visitor back to the page they were on.
const loginHref = () =>
  AUTH_PAGES.includes(window.location.pathname) ? "/login" : loginUrl();

function AccountMenu({ user }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (event) => {
      if (!ref.current?.contains(event.target)) setOpen(false);
    };
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative hidden lg:block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`Account menu for ${user.name}`}
        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-gradient-to-br from-[#F6D9A6] via-[#C79B50] to-[#7E5A2A] p-[2px] transition hover:shadow-[0_0_0_4px_rgba(199,155,80,0.2)]"
      >
        <span className="flex h-full w-full items-center justify-center rounded-full bg-[#12344A] font-heading text-xs font-bold text-[#F3D19A]">
          {initials(user.name)}
        </span>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-3 w-64 overflow-hidden rounded-xl border border-slate-100 border-t-[3px] border-t-[#C79B50] bg-white shadow-[0_18px_45px_rgba(16,45,61,0.16)]"
        >
          <div className="border-b border-slate-100 px-4 py-3">
            <p className="truncate text-sm font-bold text-[#112B3C]">{user.name}</p>
            <p className="truncate text-xs text-slate-500">{user.email}</p>
          </div>
          {isAdmin(user) && (
            <a
              role="menuitem"
              href="/admin"
              className="flex items-center justify-between bg-[#112B3C] px-4 py-2.5 text-sm font-semibold text-[#F3D19A] transition hover:bg-[#0E3041]"
            >
              Admin Portal <span aria-hidden="true">→</span>
            </a>
          )}
          {!isAdmin(user) && (
            <>
              <a
                role="menuitem"
                href="/my-quotes"
                className="flex items-center justify-between px-4 py-2.5 text-sm font-medium text-[#112B3C] transition hover:bg-[#F8F5EF] hover:text-[#B58A45]"
              >
                My Quotes <span aria-hidden="true">→</span>
              </a>
              <a
                role="menuitem"
                href="/get-a-quote"
                className="flex items-center justify-between px-4 py-2.5 text-sm font-medium text-[#112B3C] transition hover:bg-[#F8F5EF] hover:text-[#B58A45]"
              >
                New Quote Request <span aria-hidden="true">+</span>
              </a>
            </>
          )}
          <button
            role="menuitem"
            type="button"
            onClick={async () => {
              setOpen(false);
              await logOutAndLeave();
            }}
            className="w-full border-t border-slate-100 px-4 py-2.5 text-left text-sm font-semibold text-red-600 transition hover:bg-red-50"
          >
            Log out
          </button>
        </div>
      )}
    </div>
  );
}

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const user = useAuth();

  const closeMenu = () => {
    setMenuOpen(false);
    setServicesOpen(false);
  };

  const linkStyle =
    "py-3 text-base font-semibold text-[#112b3c] transition-colors hover:text-[#C79B50] lg:py-1.5 lg:text-[15px]";

  return (
    <>
      {/* TOP CONTACT BAR */}
      <div className="bg-[#0E3041] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-1.5 lg:px-8">
          <span className="hidden text-xs sm:inline">📍 Kolkata, India</span>

          <div className="flex w-full items-center justify-between gap-x-5 sm:w-auto sm:justify-end">
            <a
              href="tel:+919007003794"
              className="text-xs transition hover:text-[#C79B50]"
            >
              +91 9007003794
            </a>

            <a
              href="mailto:info@zorantgroup.com"
              className="hidden text-xs transition hover:text-[#C79B50] md:inline"
            >
              info@zorantgroup.com
            </a>

            {/* SOCIAL MEDIA ICONS */}
            <div className="flex items-center gap-2 border-white/20 sm:border-l sm:pl-4">
              {socialLinks.map(({ name, href, Icon }) => (
                <a
                  key={name}
                  href={href}
                  onClick={(e) => {
                    if (href === "#") e.preventDefault();
                  }}
                  target={href === "#" ? undefined : "_blank"}
                  rel={href === "#" ? undefined : "noopener noreferrer"}
                  aria-label={name}
                  title={name}
                  className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-white/20 text-white transition-all duration-300 hover:-translate-y-1 hover:border-[#C79B50] hover:bg-[#C79B50] hover:shadow-md"
                >
                  <Icon size={11} />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* MAIN NAVBAR */}
      <header className="sticky top-0 z-50 border-b border-gray-100 bg-white shadow-md">
        <div className="mx-auto grid h-16 max-w-7xl grid-cols-[1fr_auto] items-center gap-4 px-5 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:px-8">

          {/* LEFT: LOGO */}
          <div className="justify-self-start">
            <Brand />
          </div>

          {/* CENTER: NAVIGATION */}
          <nav
            aria-label="Main navigation"
            className={`absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] flex-col overflow-y-auto overscroll-contain border-t lg:max-h-none lg:overflow-visible border-gray-100 bg-white px-6 py-4 shadow-lg lg:static lg:col-start-2 lg:flex lg:flex-row lg:items-center lg:gap-9 lg:border-0 lg:p-0 lg:shadow-none ${
              menuOpen ? "flex" : "hidden lg:flex"
            }`}
          >
            <a
              href="/#home"
              className={linkStyle}
              onClick={closeMenu}
            >
              Home
            </a>

            <a
              href="/about"
              className={linkStyle}
              onClick={closeMenu}
            >
              About Us
            </a>

            {/* SERVICES DROPDOWN */}
            <div
              className="relative"
              onMouseEnter={() => {
                if (
                  window.matchMedia("(min-width: 1024px)").matches
                ) {
                  setServicesOpen(true);
                }
              }}
              onMouseLeave={() => setServicesOpen(false)}
            >
              <button
                type="button"
                onClick={() => setServicesOpen(!servicesOpen)}
                aria-expanded={servicesOpen}
                aria-controls="services-dropdown"
                className={`flex w-full cursor-pointer items-center justify-between gap-2 ${linkStyle}`}
              >
                Services

                <svg
                  className={`h-4 w-4 transition-transform duration-200 ${
                    servicesOpen ? "rotate-180" : ""
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="m6 9 6 6 6-6"
                  />
                </svg>
              </button>

              {servicesOpen && (
                <div
                  id="services-dropdown"
                  className="w-full overflow-hidden rounded-md border-t-[3px] border-[#C79B50] bg-white shadow-lg lg:absolute lg:left-0 lg:top-full lg:w-[290px]"
                >
                  {services.map((service) => (
                    <a
                      key={service.name}
                      href={service.href}
                      onClick={closeMenu}
                      className="flex items-center justify-between gap-3 border-b border-gray-100 px-5 py-3 text-sm font-medium text-[#112b3c] transition hover:bg-[#f8f5ef] hover:text-[#C79B50]"
                    >
                      {service.name}
                      <span aria-hidden="true">→</span>
                    </a>
                  ))}
                </div>
              )}
            </div>

            <a
              href="/#contact"
              className={linkStyle}
              onClick={closeMenu}
            >
              Contact
            </a>

            {/* MOBILE ACCOUNT */}
            <div className="mt-2 border-t border-gray-100 pt-3 lg:hidden">
              {user ? (
                <>
                  <div className="flex items-center gap-3 py-2">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#F6D9A6] via-[#C79B50] to-[#7E5A2A] p-[2px]">
                      <span className="flex h-full w-full items-center justify-center rounded-full bg-[#12344A] font-heading text-[11px] font-bold text-[#F3D19A]">
                        {initials(user.name)}
                      </span>
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-bold text-[#112b3c]">{user.name}</span>
                      <span className="block truncate text-xs text-slate-500">{user.email}</span>
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-5">
                    {isAdmin(user) && (
                      <a href="/admin" onClick={closeMenu} className="py-3 text-base font-semibold text-[#B58A45] transition-colors hover:text-[#C79B50]">
                        Admin Portal
                      </a>
                    )}
                    {!isAdmin(user) && (
                      <a href="/my-quotes" onClick={closeMenu} className={linkStyle}>
                        My Quotes
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={async () => {
                        closeMenu();
                        await logOutAndLeave();
                      }}
                      className="py-3 text-base font-semibold text-red-600"
                    >
                      Log out
                    </button>
                  </div>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-3 py-1">
                  <a
                    href={loginHref()}
                    onClick={closeMenu}
                    className="flex h-11 items-center justify-center rounded-md border-2 border-[#112b3c] text-sm font-semibold text-[#112b3c]"
                  >
                    Log in
                  </a>
                  <a
                    href="/signup"
                    onClick={closeMenu}
                    className="flex h-11 items-center justify-center rounded-md border-2 border-[#C79B50] text-sm font-semibold text-[#112b3c]"
                  >
                    Sign up
                  </a>
                </div>
              )}
            </div>

            {/* MOBILE GET A QUOTE */}
            <a
              href="/get-a-quote"
              onClick={closeMenu}
              className="mt-3 inline-flex cursor-pointer justify-center rounded-md bg-[#C79B50] px-6 py-3 text-sm font-semibold !text-white transition-all duration-300 hover:bg-[#B38842] lg:hidden"
            >
              Get a Quote →
            </a>
          </nav>

          {/* RIGHT: DESKTOP CTA + MOBILE MENU */}
          <div className="flex items-center justify-end gap-3 lg:col-start-3">

            {/* DESKTOP ACCOUNT */}
            {user ? (
              <AccountMenu user={user} />
            ) : (
              <a
                href={loginHref()}
                className="hidden whitespace-nowrap px-2 text-[15px] font-semibold text-[#112b3c] transition-colors hover:text-[#C79B50] lg:inline"
              >
                Log in
              </a>
            )}

            {/* DESKTOP GET A QUOTE - FIXED */}
            <a
              href="/get-a-quote"
              className="hidden cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-md bg-[#C79B50] px-5 py-2.5 text-sm font-semibold !text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#B38842] hover:shadow-lg lg:inline-flex"
            >
              Get a Quote
              <span aria-hidden="true">→</span>
            </a>

            {/* MOBILE HAMBURGER */}
            <button
              type="button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              onClick={() => {
                setMenuOpen(!menuOpen);
                setServicesOpen(false);
              }}
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-md text-2xl text-[#112b3c] lg:hidden"
            >
              {menuOpen ? "×" : "☰"}
            </button>

          </div>
        </div>
      </header>
    </>
  );
}
