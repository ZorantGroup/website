# Zorant Website — Project Context & Change Log

> Read this first at the start of any new session. It records what the project is, how it is built,
> the design decisions made so far, the owner's preferences, and every change made to date.
> Keep it updated at the end of each working session (add to the **Change log** and **Open items**).

Last updated: **06 Nov 2026**

---

## 1. Project overview

- **Site:** Marketing website for **Zorant Technology** — the IT services division of **Zorant Group Private Limited**, Kolkata.
- **Contact details used on the site:** +91 9007003794 · info@zorantgroup.com · 32/3/J Gariahat Road, South Kolkata – 700031.
- **Services offered (6):** ERP Solutions, E-commerce Solutions, School Management Systems, Digital Marketing, Web Design & Development, Hosting Services.
- **Other docs in this folder:**
  - `Zorant_Group_Website_PRD_V1.md` — product requirements.
  - `Zorant_Website_Design_Blueprint.md` — original design blueprint.

## 2. Tech stack

| Item | Detail |
|---|---|
| Framework | React 19 + Vite 8 |
| Styling | Tailwind CSS v4 (via `@tailwindcss/vite`) + some legacy plain CSS in `src/index.css` |
| Icons | `react-icons` (Font Awesome set, `react-icons/fa`) — **see Open items: not in package.json** |
| Routing | No router library. `src/App.jsx` checks `window.location.pathname` |
| Version control | **None** (folder is not a git repo). Claude Code keeps per-file snapshots in `C:\Users\mk372\.claude\file-history\` |

Commands (run inside `zorant/zorant`):

```bash
npm run dev      # local dev server
npm run build    # production build -> dist/
npm run lint     # eslint
```

## 3. Pages & files

| URL | Component | Notes |
|---|---|---|
| `/` | `Hero`, `Services`, `About`, `WorkProcess`, `ContactCTA` | Home page |
| `/about` | `src/components/AboutPage.jsx` | About page |
| `/hosting-services` | `src/components/HostingServices.jsx` | Hosting & domain page |
| `/get-a-quote` | `src/components/GetQuotePage.jsx` | Quote form (`?service=` pre-selects a service). Submitting requires login |
| `/login` | `src/components/auth/LoginPage.jsx` | Demo login (`?next=` return path) |
| `/signup` | `src/components/auth/SignupPage.jsx` | Demo sign-up |
| `/my-quotes` | `src/components/auth/MyQuotesPage.jsx` | Logged-in user's quote requests |
| `/admin`, `/admin/quotes`, `/admin/quotes/:id`, `/admin/clients` | `src/components/admin/AdminApp.jsx` | **Admin portal** (admins only, own layout, lazy-loaded). Demo admin: `admin@zorantgroup.com` / `Admin@123` |
| all pages | `Header.jsx`, `Footer.jsx`, `Brand.jsx` | Shared layout |

Other useful files:
- `src/components/ScrollReveal.jsx` — scroll-in animation wrapper. Props: `as`, `delay`, `direction` (`up` default, `left`, `right`), `className`.
- `src/data/content.js` — shared content/data.
- `src/index.css` — Google Fonts import, Tailwind import, legacy CSS (minified one-line blocks), and the typography system at the bottom.
- `public/` — images: `business-technology-team.jpg`, `E-Commerce Strategy Meeting.png`, `web-digital-planning.jpg`, `website-hosting-concept-with-screen.jpg` (14 MB — should be compressed), `zorant-about-person.png`, `zorant_logo.png`.

Note: several component files keep an **older version commented out at the top** of the file (e.g. `HostingServices.jsx`, `AboutPage.jsx`). That is the owner's choice — leave it in place.

## 4. Design system

**Colours**

| Token | Hex | Use |
|---|---|---|
| Navy (main) | `#112B3C` | Headings, dark sections |
| Navy (deep) | `#102D3D`, `#0E3041`, `#0B2635` | Banners, footer, gradients |
| Gold | `#C79B50` | Accents, buttons, rings |
| Gold (hover) | `#B38842` / `#B58A45` | Hover states, eyebrow text on light bg |
| Gold (light) | `#E6BE80`, `#F3D19A`, `#F6D9A6` | Text accents on dark bg, gradient highlights |
| Cream bg | `#F8F6F1`, `#F7F8F9` | Light sections |

**Typography** (defined at the bottom of `src/index.css`)
- Headings `h1–h4`: **Manrope** (500–800) via `--font-heading`; Tailwind utility `font-heading` for non-heading elements.
- Body: **Inter** (400–700) via `--font-sans`, with alternate glyphs `cv11` (single-storey a), `ss01` (open digits), `ss03` (rounded quotes).
- `text-wrap: balance` on headings, `pretty` on paragraphs; antialiased font smoothing.
- Base rules are in `@layer base`, so Tailwind utilities (e.g. `tracking-tight`) still override them.

**Signature visual motif — "gold ring"** (owner likes this; reuse it for consistency)
- Gold gradient ring: `bg-gradient-to-br from-[#F6D9A6] via-[#C79B50] to-[#7E5A2A] p-[2px]` around a dark radial face `bg-[radial-gradient(circle_at_30%_25%,#2D5A70,#12344A_65%,#0D2838)]`.
- Dashed orbit ring that spins: `border border-dashed ... animate-[spin_16s_linear_infinite] motion-reduce:animate-none`.
- Soft gold glow: `shadow-[0_0_45px_rgba(199,155,80,0.4)]`.
- Thin gold gradient line connecting items on desktop.
- Always include `motion-reduce:animate-none` on spinning elements.

## 5. Owner preferences (important)

- **Keep sections compact.** The owner repeatedly flagged sections as "taking too much height" (hosting section, navbar, About banner, footer). Default to tight padding (`py-8`–`py-10`), avoid extra rows, and put headings + CTA on one row on desktop.
- **Likes:** the circular gold-ring design for the domain cards; consistent ring motif.
- **Disliked / reverted:** a navy circle + rings + info chip behind the girl image in the home `About.jsx` section — reverted to the original. Don't re-add heavy decoration there.
- **Wants the site not to look like a template** — prefer distinctive, polished details over generic cards.
- **Don't redesign whole pages unasked.** An earlier session rewrote the hosting page without being asked and the owner objected; it was restored. Change only what is requested.
- Must work well on **all devices** (phone, tablet, desktop).
- Communicates briefly/informally — interpret intent (e.g. "brant text" = brand text).

## 6. Change log

### Session — 06 Nov 2026 (earlier session, before this log)
An earlier Claude session edited `index.css`, `content.js`, `Hero.jsx`, `Services.jsx`, `GetQuotePage.jsx`, `About.jsx`, `Brand.jsx` and fully redesigned `HostingServices.jsx`. Those other files were **not** reverted (the owner only objected to the hosting page).

### Session — 06 Nov 2026 (this session)

1. **Hosting page restored** to the owner's original version (from the Claude file-history snapshot). The unwanted redesign was saved at
   `C:\Users\mk372\AppData\Local\Temp\claude\1e0570bd01705a5f\6af88141-0497-4df5-abba-5c2617b870f8\scratchpad\HostingServices.redesigned.jsx` (temp folder — may be cleaned up).
2. **Hosting → domain price cards made circular** and then redesigned: gold gradient ring, dark radial face, spinning dashed orbit on active/hover, glow + slight scale on the selected one, "Popular" tag on `.com` (`popular: true` in the `domains` array), ✓ badge, price shown as `$12.08` with small `$`/cents, connecting gold line on desktop, "Searching with .com" helper line. Clicking a circle selects it and focuses the search input (`inputRef`, `pickDomain`).
3. **Hosting → "What We Help You With"** redesigned with the ring motif: 4 gold-ring icon badges (inline SVG icons in `serviceIcons`: server, globe, upload, headset) with number tags, connecting line, hover spin. Then **compacted**: heading + "Discuss Your Requirements" pill on one row, 64px badges, icon-beside-text layout on mobile/tablet, `py-8 md:py-10`.
4. **Hosting → final CTA** redesigned: concentric spinning rings on the right, gold-pill "Get a Hosting Quote" button with round arrow.
5. **Brand text smaller** (`Brand.jsx`): name `text-base sm:text-lg`, tagline `text-[9px] sm:text-[10px]`.
6. **Navbar shorter** (`Header.jsx`): height `h-20` → `h-16`, logo `h-10 sm:h-11`, nav links `lg:text-[15px]`, smaller "Get a Quote" button, slimmer top contact bar with 24px social icons.
7. **About page banner redesigned** (`AboutPage.jsx`): the old `/about-banner.jpg` did not exist (banner was plain navy) — now uses `/business-technology-team.jpg` with navy gradient; breadcrumb pill; headline "Technology that makes everyday work simpler." (new copy — owner may change); logo inside gold rings with ERP / E-commerce / Web / Hosting chips (desktop only). Then **compacted** (`py-7 md:py-8`, 170px rings, 34px heading, removed duplicate eyebrow).
8. **Responsive pass** (About, Hosting, Header):
   - Domain search input is 16px on mobile (prevents iOS zoom).
   - Domain circle text scales down for 320px phones (`min-[380px]:` breakpoint).
   - CTA rings fainter on phones.
   - Top contact bar is a single row on phones (location from `sm`, email from `md`).
   - Mobile menu scrolls if taller than the screen (`max-h-[calc(100dvh-4rem)] overflow-y-auto`).
   - "Hover over the logos" hint only on hover-capable devices; About page `overflow-x-hidden`.
9. **Footer compacted** (`Footer.jsx`): `py-8`, headings with inline gold dash, tighter link spacing, contact rows with map/mail/phone icons (screen-reader labels kept), smaller socials; on phones Explore + Our Services sit side-by-side; copyright bar on one row.
10. **Home About section (`About.jsx`)** — tried a decorative background behind the girl; owner disliked it → **reverted exactly to original**.
11. **Typography system** (`index.css`): fixed faux-bold (Inter 700 and Manrope 500 now loaded), Manrope on all headings, Inter alternate glyphs, balanced headings, font smoothing; `font-heading` added to brand name and domain circle text.

12. **Accounts (DEMO, browser-only)** — manager's requirement: users must have an account before they can request a quote.
    - `src/lib/auth.js` — demo auth + quote store in `localStorage` (keys `zorant_demo_users`, `zorant_demo_session`, `zorant_demo_quotes`). API: `signUp`, `signIn`, `signOut`, `getCurrentUser`, `subscribe`, `saveQuote`, `getMyQuotes`, `safeNext`, `loginUrl`, `initials`. **Swap these function bodies for Supabase/Firebase to go live; pages need no changes.**
    - `src/lib/useAuth.js` — React hook returning the current user (updates on login/logout, across tabs).
    - Demo account: **demo@zorantgroup.com / Demo@123** (auto-created; "Use demo account" button on the login page).
    - New pages in `src/components/auth/`: `LoginPage` (`/login`), `SignupPage` (`/signup`), `MyQuotesPage` (`/my-quotes`), shared `AuthLayout` + `AuthFields`. Routes added in `App.jsx`.
    - `?next=` param returns the user to where they came from; `&reason=quote` shows the "one quick step" notice.
    - `GetQuotePage.jsx`: anyone can fill the form; Submit requires login. If logged out, the form is saved to `sessionStorage` (`zorant_quote_draft`) and restored after login/signup. Name/email prefilled from the account. On submit: quote saved (ID `ZQ-XXXXXX`) and the existing mailto email still opens so the team actually receives it.
    - `Header.jsx`: "Log in" link (desktop) / Log in + Sign up buttons (mobile menu); when logged in, gold-ring initials avatar with menu (My Quotes, New Quote Request, Log out). Logging out on `/my-quotes` returns to home.

13. **Hosting page slow to load — fixed.** Cause: `website-hosting-concept-with-screen.jpg` was 13.9 MB (7095×3689) and `zorant_logo.png` 1.5 MB (1254×1254, shown at ~44px on every page). Resized in place (same filenames) to 1920×998 / 129 KB and 256×256 / 95 KB. Originals backed up in `zorant/zorant/image-originals/` (not deployed). Banner `<img>` got `fetchPriority="high"` + width/height. **Rule: keep photos ≤ ~2000px wide and ≤ ~400 KB; logos ≤ 256px.**

All changes were verified with `vite build` and `eslint` (no errors); the auth logic was also checked with a small Node test script. They were **not** visually checked in a browser by Claude — the owner reviews in the browser.

14. **Admin portal (frontend only, mock data). 06 Nov 2026.** Backend is handled by the backend team; contract in `docs/ADMIN_API.md`.
    - `src/lib/adminApi.js`: the only data source for admin pages (async mock over `zorant_demo_quotes` + 6 seeded sample quotes, flag `zorant_demo_admin_seeded`). Statuses: New → In Review → Quote Sent → Accepted / Rejected → Closed.
    - `auth.js`: users now have `role` (`client`/`admin`), seeded `DEMO_ADMIN`, `isAdmin()`, `listUsers()`. New quotes start as `New` with `read/notes/replies/activity`; old `Received` is shown as `New`.
    - `src/components/admin/`: `AdminApp` (guard + routing), `AdminLayout` (navy sidebar with unread badge, top search, mobile drawer), `AdminDashboard`, `AdminQuotes` (status tabs, filters in URL, table/cards, pagination, CSV export), `AdminQuoteDetail` (status, quick status chips, reply-to-client vs internal note, call/WhatsApp/email, activity timeline), `AdminClients`, shared `AdminUi.jsx` (components) + `adminFormat.js` (helpers).
    - Login: admins go to `/admin` by default; "Use demo admin" button. Header avatar menu shows **Admin Portal** for admins. My Quotes shows coloured status badges and team replies.
    - Verified: eslint, vite build, Node test of the full client → admin → client flow. Not browser-checked by Claude.

15. **Footer map.** Small embedded Google Map (h-28, gold gradient border, slightly greyscale until hover, lazy-loaded) under "Get in Touch" in `Footer.jsx`, with an "Open in Google Maps" pill. Location comes from the address text (`MAP_QUERY`); swap in exact coordinates if the pin is off.

## 7. Open items / to-do

- [ ] **Replace demo auth with a real backend before launch** (recommended: Supabase — auth + database + row-level security so users only see their own quotes). Demo accounts live only in one browser, aren't secure, and quotes don't reach the team except via the mailto email. Also needed then: email verification, real "Forgot password", team email notification on new quotes, quote status updates by staff.

- [ ] **`react-icons` is missing from `package.json`** and is not in this project's `node_modules`. The build only works because it resolves from `C:\Users\mk372\node_modules`. On any other machine / hosting build it will fail. Fix: run `npm install react-icons` in `zorant/zorant`.
- [ ] Replace demo content on the About page: pravatar team photos ("Team Member 01…") and fictional client brands (Nexora Labs, etc.).
- [ ] Domain prices on the hosting page are illustrative third-party (Namecheap) reference prices — replace with real Zorant prices before launch. The search opens Namecheap in a new tab.
- [ ] Social links in Header and Footer are `#` placeholders.
- [x] ~~Compress hosting banner image~~ — done (see change log #13).
- [ ] `public/E-Commerce Strategy Meeting.png` (2.1 MB) isn't used anywhere in the code — delete it or compress it before using it.
- [ ] Responsive pass not yet done for: Home page sections, Get a Quote page.
- [ ] Admin portal: connect real API (see `docs/ADMIN_API.md`); remove `mailto:` on quote submit once backend emails the team; Settings page not built yet.
- [ ] Wider shared layout container (`site-container`, ~1440px) — planned, awaiting owner go-ahead.
- [ ] Optional: consider initialising git so changes can be reviewed and reverted safely.

### Session — 07 Nov 2026
16. **Home About section background (`About.jsx`)**: the owner said plain white behind the girl looked bad and left the style choice to Claude. Change: the section has a warm cream gradient, and behind the image (same wrapper, so it moves with her) there is a soft gold radial glow, one thin gold ring (no fill) and a small gold dot on the ring. Kept deliberately light, since the earlier navy circle + chip was disliked. Verified with eslint + vite build; not browser-checked. **Owner disliked it too → reverted exactly to original.** Two background attempts behind the girl have now been rejected — leave it plain unless the owner gives a specific direction.
17. **About page "too much white" (`AboutPage.jsx`)**: the owner likes the banner and the girl image, so both were left untouched. **What We Do** is now a dark navy gradient band with faint gold corner rings, glassy cards, and gold-ring number badges (same ring motif). **Our Team** background changed from white to cream `#F8F6F1`. Section rhythm is now navy → white → navy → cream → light gray → navy footer. eslint + build pass; not browser-checked.
