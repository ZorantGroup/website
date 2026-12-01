# Zorant Client Portal Backend Contract

This document defines the backend contract required by the Zorant client portal.

The current frontend has a browser-only demo data layer so the portal can be demonstrated locally. The production backend should implement the API below and replace the demo functions without changing the portal UI.

## Base URL and authentication

Frontend API calls use the `/api` prefix:

```text
/api/auth/...
/api/quotes/...
/api/profile
```

Use a secure, HTTP-only session cookie. The frontend sends credentials with every request. Write requests should be protected with the existing CSRF approach, or an equivalent same-site protection strategy.

Unauthenticated requests to private endpoints should return `401`:

```json
{
  "error": {
    "code": "AUTH_REQUIRED",
    "message": "Please log in to continue."
  }
}
```

## Authentication endpoints

### `GET /api/auth/me`

Returns the current session user.

Response when authenticated:

```json
{
  "user": {
    "id": "usr_123",
    "name": "Ayush Kumar",
    "email": "ayush@example.com",
    "role": "client",
    "phone": "+91 98765 43210",
    "company": "Example Pvt Ltd",
    "jobTitle": "Founder",
    "website": "https://example.com",
    "address": "Kolkata, West Bengal",
    "createdAt": "2026-12-01T10:00:00.000Z"
  },
  "csrfToken": "optional-token"
}
```

Response when there is no session:

```json
{ "user": null }
```

### `POST /api/auth/signup`

Request:

```json
{
  "name": "Ayush Kumar",
  "email": "ayush@example.com",
  "password": "example-password"
}
```

Creates a client account and starts a session. Email addresses must be normalized to lowercase and unique.

### `POST /api/auth/login`

Request:

```json
{
  "email": "ayush@example.com",
  "password": "example-password"
}
```

Starts a session and returns the public user object.

Invalid credentials should return `401`, not `404`.

### `POST /api/auth/logout`

Clears the current session. Return `204` or `{ "ok": true }`.

## Client profile

### `PATCH /api/profile`

Updates the authenticated client profile. The email address is read-only in the current UI.

Request:

```json
{
  "name": "Ayush Kumar",
  "phone": "+91 98765 43210",
  "company": "Example Pvt Ltd",
  "jobTitle": "Founder",
  "website": "https://example.com",
  "address": "Kolkata, West Bengal"
}
```

Response:

```json
{
  "user": {
    "id": "usr_123",
    "name": "Ayush Kumar",
    "email": "ayush@example.com",
    "role": "client",
    "phone": "+91 98765 43210",
    "company": "Example Pvt Ltd",
    "jobTitle": "Founder",
    "website": "https://example.com",
    "address": "Kolkata, West Bengal"
  }
}
```

The backend must validate and sanitize all fields. Profile updates belong only to the authenticated user.

## Quote requests

### `POST /api/quotes`

Creates a quote request for the authenticated client.

Request:

```json
{
  "name": "Ayush Kumar",
  "email": "ayush@example.com",
  "phone": "+91 98765 43210",
  "company": "Example Pvt Ltd",
  "service": "Web Design & Development",
  "budget": "₹50,000–₹1,00,000",
  "description": "We need a responsive company website with a contact form."
}
```

The backend owns the following fields and must not trust client values for them:

- `id`
- `userId`
- `status`
- `createdAt`
- `updatedAt`
- `read`

New requests should start with status `New`.

### `GET /api/quotes/mine`

Returns only quote requests belonging to the authenticated user. Never accept a user ID from the browser for this endpoint.

Response:

```json
{
  "quotes": [
    {
      "id": "ZQ-1048",
      "service": "Web Design & Development",
      "budget": "₹50,000–₹1,00,000",
      "description": "We need a responsive company website.",
      "status": "In Review",
      "read": false,
      "createdAt": "2026-12-01T10:00:00.000Z",
      "updatedAt": "2026-12-01T12:00:00.000Z",
      "replies": [
        {
          "id": "rep_1",
          "text": "Our team is reviewing your requirements.",
          "by": "Zorant Team",
          "at": "2026-12-01T12:00:00.000Z"
        }
      ]
    }
  ]
}
```

### `GET /api/quotes/:id`

Returns a quote only when the authenticated client owns it, or when the requester is an authorized admin.

The response should include the full quote detail, replies, visible activity, and any client-downloadable documents.

### `POST /api/quotes/:id/replies`

Allows the owning client to reply to a quote conversation.

Request:

```json
{ "text": "Thank you. Please include hosting in the proposal." }
```

The reply must be visible to the client and the Zorant team. Reject empty or excessively long messages.

## Quote statuses

Use these client-safe statuses consistently:

```text
New
In Review
Need More Information
Quote Sent
Client Reviewing
Accepted
In Progress
Completed
Rejected
Closed
```

The client UI should be able to understand what action is expected from the current status. Admin-only notes must never be returned in client responses.

## Admin integration

The existing admin portal needs to be able to:

- List and filter quotes
- Open quote details
- Mark quotes as read
- Change quote status
- Add internal notes
- Send client-visible replies
- View clients and quote counts

Suggested endpoints:

```text
GET   /api/admin/quotes
GET   /api/admin/quotes/:id
PATCH /api/admin/quotes/:id
POST  /api/admin/quotes/:id/notes
POST  /api/admin/quotes/:id/replies
GET   /api/admin/clients
GET   /api/admin/stats
GET   /api/admin/quotes/unread-count
```

Admin authorization must be enforced server-side. A client must never be able to call admin endpoints successfully by changing the browser URL or request body.

## Error format

Use one predictable format for validation and server errors:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Please correct the highlighted fields.",
    "fields": {
      "phone": "Please enter a valid phone number."
    }
  }
}
```

Recommended status codes:

- `400` invalid request
- `401` unauthenticated
- `403` authenticated but not authorized
- `404` resource does not exist or is not owned by the requester
- `409` duplicate account or conflicting update
- `422` validation failure, if the API uses this convention
- `500` unexpected server error

## Frontend route mapping

```text
/client       Client overview dashboard
/my-quotes    Client quote list and replies
/get-a-quote  Authenticated quote request form
/profile      Client profile and company details
```

The frontend currently redirects unauthenticated users to `/login?next=...`. The backend should return `401` for private API calls so the frontend can preserve this behavior.

## Production requirements

- Store passwords using a modern password hashing algorithm such as Argon2id or bcrypt.
- Use secure, HTTP-only, same-site session cookies.
- Add rate limiting to login, signup, password reset, and reply endpoints.
- Validate ownership on every client quote read/write operation.
- Do not expose internal notes to clients.
- Escape or sanitize user-provided quote descriptions and replies when rendered.
- Add database indexes for `userId`, `status`, `createdAt`, and quote search fields.
- Record status changes and replies in an audit/activity log.

## Careers management

The public `/careers` page must show only published opportunities. HR/admin users manage opportunities from `/admin/careers`.

Suggested endpoints:

```text
GET    /api/careers/jobs              Public: published jobs only
GET    /api/admin/careers/jobs        HR/admin: all jobs including drafts
POST   /api/admin/careers/jobs        HR/admin: create a job
PATCH  /api/admin/careers/jobs/:id    HR/admin: edit or publish/unpublish
DELETE /api/admin/careers/jobs/:id    HR/admin: remove a job
POST   /api/careers/applications      Public/client: submit an application
```

Suggested job shape:

```json
{
  "id": "job_123",
  "title": "Frontend Developer",
  "type": "Full time",
  "experience": "1–3 years",
  "location": "Kolkata / Hybrid",
  "summary": "Build thoughtful, responsive interfaces for practical business products.",
  "published": true,
  "createdAt": "2026-12-01T10:00:00.000Z",
  "updatedAt": "2026-12-01T10:00:00.000Z"
}
```

The current frontend uses browser-local demo storage for careers until these endpoints are available. Do not expose draft jobs on the public page, and enforce HR/admin authorization server-side.
