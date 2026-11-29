# Admin Portal: API Contract (frontend → backend)

The admin portal (`/admin`) is fully built on the frontend. It gets **all** of its data through
the functions in `src/lib/adminApi.js`, which currently use mock data in `localStorage`.

**To connect the real backend:** replace the body of each function below with an API call.
Keep the names, arguments and return shapes the same and no page needs to change.
All functions are `async`. On failure they should **throw an `Error` with a readable message**:
the UI shows `error.message` to the admin.

Login/session functions live in `src/lib/auth.js` (`signIn`, `signOut`, `getCurrentUser`,
`saveQuote`, `getMyQuotes`) and need the same treatment.

---

## Data shapes

### User (from `getCurrentUser()`)
```js
{ name: "Zorant Admin", email: "admin@zorantgroup.com", role: "admin" | "client", createdAt: ISOString }
```
The portal only checks `role === "admin"`. **The backend must enforce this too.** The frontend check is for UX only.

### Quote
```js
{
  id: "ZQ-1A2B3C",
  name, email, phone, company,          // from the quote form
  service: "ERP Solutions",             // one of the 6 service titles in src/data/content.js
  budget: "₹50,000–₹1,00,000" | "",     // free text from a dropdown
  description: "…",
  userEmail: "client@x.com",            // account that submitted it
  status: "New" | "In Review" | "Quote Sent" | "Accepted" | "Rejected" | "Closed",
  read: false,                          // has an admin opened it?
  notes:    [{ text, by, at }],         // INTERNAL, never return these to clients
  replies:  [{ text, by, at }],         // visible to the client on /my-quotes
  activity: [{ type, text, by, at }],   // type: created | status | note | reply
  createdAt: ISOString,
  updatedAt: ISOString
}
```

---

## Functions

| Function | Suggested endpoint | Returns |
|---|---|---|
| `getQuotes(filters)` | `GET /admin/quotes?search=&status=&service=&from=&to=&sort=` | `Quote[]` |
| `getQuote(id)` | `GET /admin/quotes/:id` | `Quote` |
| `markRead(id)` | `PATCH /admin/quotes/:id` `{ read: true }` | updated `Quote` |
| `updateStatus(id, status)` | `PATCH /admin/quotes/:id` `{ status }` | updated `Quote` |
| `addNote(id, text)` | `POST /admin/quotes/:id/notes` `{ text }` | updated `Quote` |
| `sendReply(id, text)` | `POST /admin/quotes/:id/replies` `{ text }`, **also email the client** | updated `Quote` |
| `getStats()` | `GET /admin/stats` | see below |
| `getClients()` | `GET /admin/clients` | see below |
| `getUnreadCount()` | (sidebar badge) | `number`, currently **sync**, see notes |
| `STATUSES` (constant) | keep in sync with backend enum | `string[]` |

`filters` fields are all optional strings: `search` (matches id, name, email, company, phone,
service), `status`, `service`, `from` / `to` (`YYYY-MM-DD`, inclusive), `sort` (`"newest"` default | `"oldest"`).
Pagination is currently done in the browser (10 per page). If lists get large, add `page`/`limit` and a total count.

Every action that changes a quote should **append an `activity` entry** and update `updatedAt`.

### `getStats()` returns
```js
{
  total: 42, unread: 3, thisMonth: 9,
  byStatus:  { "New": 3, "In Review": 5, "Quote Sent": 4, "Accepted": 20, "Rejected": 6, "Closed": 4 },
  byService: { "ERP Solutions": 10, ... },
  latest: Quote[]            // 5 newest
}
```

### `getClients()` returns
```js
[{
  name, email, phone, company,
  registered: true,          // has an account
  joinedAt: ISOString,
  quoteCount: 2, lastQuoteAt: ISOString | "",
  quotes: [{ id, service, status, createdAt }]
}]
```

---

## Notes for the backend team

- **Security:** every `/admin/*` endpoint must require an authenticated admin. Clients may only read
  their own quotes and must never receive `notes`.
- **Live updates:** the UI listens via `subscribeQuotes(callback)` (currently a browser event). You can
  back it with polling, websockets or Supabase realtime, or leave it as a no-op.
- **`getUnreadCount()`** is synchronous because of how the sidebar badge reads it. If it becomes a
  network call, keep a cached number in the module and call `callback()` from `subscribeQuotes`
  when it changes. That is a small, local change in `adminApi.js` / `AdminLayout.jsx`.
- **Emails to send:** new quote → team; new quote → client confirmation; `sendReply` → client.
  The quote form still opens a `mailto:` after submit (`GetQuotePage.jsx`); remove that once the backend emails the team.
- **Hosting:** all `/admin/*` URLs must be served `index.html` (SPA fallback), like the other pages.
- `downloadQuotesCsv(quotes)` is pure frontend and needs no backend.
- Mock-only pieces to delete when going live: `SAMPLE_QUOTES`, `ensureSeeded`, and `DEMO_ADMIN` in `auth.js`.
