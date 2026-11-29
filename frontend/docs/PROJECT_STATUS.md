# Zorant Project Status

**Last updated:** 24 November 2026  
**Overall status:** Active development — the frontend demo is functional and builds successfully.

This document provides a current snapshot of everything implemented in the Zorant project. Historical decisions and detailed session notes remain in `PROJECT_CONTEXT.md`.

---

## 1. Project summary

Zorant is a responsive marketing website and browser-based management demo for **Zorant Technology**, the IT services division of **Zorant Group Private Limited**.

The project currently includes:

- Public marketing website
- Services and hosting information
- Account registration and login demo
- Quote request workflow
- Client quote history
- Authenticated admin portal
- Quote and client management
- Frontend-only HRMS module

The application is currently a frontend demonstration. Authentication, quotes, admin data, and HRMS data use browser storage and are not connected to a production backend.

## 2. Technology and architecture

| Area | Current implementation |
|---|---|
| Framework | React 19 |
| Build tool | Vite 8 |
| Styling | Tailwind CSS v4 and existing CSS in `src/index.css` |
| Routing | Lightweight pathname routing using `window.location.pathname` |
| Fonts | Inter for body text and Manrope for headings |
| State | React state, browser events, and `localStorage` |
| Authentication | Frontend-only demo authentication |
| Backend | Not implemented |
| Database | Not implemented |
| Version control | The project folder is not currently a Git repository |

No new UI library was introduced for the admin portal or HRMS. Reusable components and inline SVG icons are used instead.

## 3. Public website status

| Feature | Status | Notes |
|---|---|---|
| Home page | Complete | Hero, services, about, work process, and contact CTA |
| About page | Complete | Responsive banner and content sections |
| Hosting services page | Complete | Hosting details, domain cards, search interaction, and CTA |
| Get a Quote page | Complete for demo | Requires login before final submission |
| Shared header | Complete | Responsive navigation and account menu |
| Shared footer | Complete | Contact information, links, social placeholders, and embedded map |
| Responsive layouts | Mostly complete | Admin and HRMS checked; further public home-page review remains |

### Public routes

| Route | Purpose |
|---|---|
| `/` | Home page |
| `/about` | About Zorant |
| `/hosting-services` | Hosting and domain services |
| `/get-a-quote` | Quote request form |
| `/login` | Account login |
| `/signup` | Account registration |
| `/my-quotes` | Client quote history |

## 4. Design system status

The existing visual system has been preserved across all new work.

- **Body font:** Inter
- **Heading font:** Manrope
- **Primary dark colour:** navy (`#112B3C` and related shades)
- **Accent colour:** gold (`#C79B50` and related shades)
- **Light backgrounds:** cream and light grey
- **Common radius:** compact rounded cards and controls
- **Reusable motif:** gold gradient rings and dark navy surfaces
- **Admin style:** compact cards, tables, forms, badges, and responsive sidebar

The admin sidebar now uses consistent, monochrome inline SVG icons for:

- Dashboard
- Quotes
- Clients
- HRMS
- Employees
- Attendance
- Leave
- Salary

## 5. Account and quote workflow

### Implemented

- Demo account creation
- Demo login and logout
- Session persistence in the browser
- Safe return path after login or registration
- Saved quote form draft during authentication redirects
- Quote submission with generated quote ID
- Client-specific quote history
- Status badges and admin replies on the client quote page
- Demo user and demo administrator accounts

### Demo accounts

| Role | Email | Password |
|---|---|---|
| Client | `demo@zorantgroup.com` | `Demo@123` |
| Administrator | `admin@zorantgroup.com` | `Admin@123` |

### Important limitation

The current authentication system is for demonstration only. Browser-side role checks and route guards are not production security. Authentication and authorization must eventually be enforced by a backend.

## 6. Admin portal status

The admin portal is available only through `/admin` routes and uses its own authenticated layout.

### Admin routes

| Route | Feature | Status |
|---|---|---|
| `/admin` | Admin dashboard | Complete |
| `/admin/quotes` | Quote list and filters | Complete |
| `/admin/quotes/:id` | Quote details and management | Complete |
| `/admin/clients` | Client list and quote history | Complete |
| `/admin/hrms` | HRMS overview | Complete |
| `/admin/hrms/employees` | Employee management | Complete |
| `/admin/hrms/attendance` | Attendance management | Complete |
| `/admin/hrms/leaves` | Leave management | Complete |
| `/admin/hrms/salaries` | Salary management | Complete |

### Admin functionality

- Responsive navy sidebar and mobile drawer
- Admin account menu and logout
- Unread quote badge
- Dashboard summary cards
- Quote search, status tabs, filtering, sorting, and pagination
- Quote CSV export
- Quote status updates
- Internal notes
- Client replies
- Quote activity history
- Client list with expandable quote history
- Admin-only frontend route guard

## 7. HRMS module status

The HRMS is implemented inside the existing admin portal. It does not appear on the public website or client portal.

### HRMS overview

- Total active employees
- Today's attendance count
- Employees currently on approved leave
- Current monthly salary summary
- Today's attendance list
- Recent leave requests

### Employee management

- Employee ID and name
- Email and phone number
- Department and designation
- Joining date
- Monthly salary
- Active or inactive status
- Add employee
- View employee details
- Edit employee
- Delete employee and associated HRMS records
- Search employees
- Filter by active or inactive status

### Attendance management

- Daily attendance records
- Present status
- Absent status
- Half-day status
- On-leave status
- Manual attendance creation
- Attendance status updates
- Record deletion
- Date filtering
- Employee filtering

### Leave management

- Employee name
- Leave type
- Start and end dates
- Reason
- Pending status
- Approved status
- Rejected status
- Add, edit, and delete leave records
- Filter by date and employee

### Salary management

- Employee name
- Month and year
- Monthly salary amount
- Paid or pending status
- Payment date
- Add, edit, and delete payment records
- Filter by month and employee

### HRMS data architecture

- Data service: `src/lib/hrmsApi.js`
- Interface: `src/components/admin/AdminHrms.jsx`
- Storage key: `zorant_demo_hrms`
- Data source: realistic seeded browser data
- Persistence: `localStorage`
- Updates: custom browser event plus storage-event subscription
- Access check: existing demo administrator role
- API style: asynchronous functions returning plain objects, ready to replace with backend requests later

## 8. Important project files

| File | Purpose |
|---|---|
| `src/App.jsx` | Main public and account route selection |
| `src/index.css` | Fonts, Tailwind import, global design and typography rules |
| `src/lib/auth.js` | Demo authentication and client quote storage |
| `src/lib/adminApi.js` | Mock admin quote and client data service |
| `src/lib/hrmsApi.js` | Mock HRMS data service |
| `src/components/admin/AdminApp.jsx` | Admin authentication guard and route selection |
| `src/components/admin/AdminLayout.jsx` | Admin sidebar, top bar, drawer, and navigation icons |
| `src/components/admin/AdminUi.jsx` | Shared admin cards, headers, status badges, and states |
| `src/components/admin/adminFormat.js` | Shared admin formatting and control styles |
| `src/components/admin/AdminHrms.jsx` | HRMS overview and management interfaces |
| `docs/ADMIN_API.md` | Future admin backend contract |
| `docs/PROJECT_CONTEXT.md` | Historical decisions and detailed change log |

## 9. Data storage currently used

| Storage key | Purpose |
|---|---|
| `zorant_demo_users` | Demo accounts |
| `zorant_demo_session` | Current browser session |
| `zorant_demo_quotes` | Quote requests and admin quote data |
| `zorant_demo_admin_seeded` | Admin sample-data seed flag |
| `zorant_demo_hrms` | Employees, attendance, leave, and salary records |
| `zorant_quote_draft` | Temporary quote form draft in `sessionStorage` |

Clearing browser site data resets the frontend demo data.

## 10. Verification status

### Automated checks

- ESLint passes.
- Vite production build passes.
- No additional HRMS dependencies were added.

### Browser checks completed

- Admin login and HRMS access
- Desktop admin sidebar
- Mobile HRMS overview layout
- HRMS overview cards and lists
- Employee table
- Employee creation form
- Employee search filter
- Attendance record editing
- Attendance status display
- Leave page rendering
- Salary page rendering
- Admin and HRMS route navigation
- Browser console checked without HRMS errors

### Latest successful commands

```bash
npm run lint
npm run build
```

## 11. Current limitations

- No production backend or database
- No server-side authentication or authorization
- Demo data is browser-specific
- Data is not shared between users or devices
- No production employee portal
- No automated payroll calculations
- No biometric attendance
- No recruitment or performance management
- No advanced HRMS analytics or reports
- Quote email still relies partly on the existing mail workflow
- Social links remain placeholders

## 12. Remaining work before production

### High priority

- Replace demo authentication with a real authentication provider.
- Add backend APIs for quotes, clients, employees, attendance, leave, and salary records.
- Add a production database.
- Enforce authorization and data access on the server.
- Add server-side validation and audit logging.
- Add email notifications for quote and HRMS events where required.
- Replace or remove all demo data and demo credentials.

### Existing project follow-ups

- Add `react-icons` to the project dependencies if existing public components continue to use it.
- Replace fictional team and client content.
- Replace illustrative domain prices with actual Zorant prices.
- Replace placeholder social links.
- Review and optimize remaining large or unused images.
- Complete the final responsive review of remaining public home-page sections.
- Consider initializing Git for safer review and rollback.

## 13. Production-readiness assessment

| Area | Assessment |
|---|---|
| Public frontend | Functional demo |
| Responsive design | Mostly complete |
| Client account flow | Functional demo |
| Admin portal | Functional frontend demo |
| HRMS | Functional frontend demo |
| Backend integration | Not started |
| Production authentication | Not started |
| Server-side authorization | Not started |
| Database persistence | Not started |
| Production deployment readiness | Not ready until backend and security work are completed |

---

The current project is suitable for interface demonstration, stakeholder review, and future backend integration. It should not be treated as a production HRMS or secure admin system in its current frontend-only form.
