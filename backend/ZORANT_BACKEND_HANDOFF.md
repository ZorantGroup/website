# Zorant Technology Backend Handoff

## Purpose

This document explains the current frontend architecture and the backend work required to make the Zorant Technology website production-ready.

The frontend currently supports demonstration behavior through browser localStorage and mock API functions. The backend team must replace those data sources with secure, persistent APIs without changing the existing user experience unless agreed with the frontend team.

## 1. Frontend architecture

### Technology

- React 19
- Vite
- Tailwind CSS
- Browser-side route selection in `frontend/src/App.jsx`
- Demo authentication in `frontend/src/lib/auth.js`
- API wrapper in `frontend/src/lib/api.js`
- Admin quote API adapter in `frontend/src/lib/adminApi.js`
- HRMS API adapter in `frontend/src/lib/hrmsApi.js`
- Career data and application demo adapter in `frontend/src/lib/careersApi.js`
- Shared authentication hook in `frontend/src/lib/useAuth.js`

### Route groups

Public routes:

```text
/
/about
/contact
/careers
/hosting-services
/get-a-quote
```

Authentication routes:

```text
/login
/signup
/forgot-password
/reset-password
```

Client portal routes:

```text
/client
/my-quotes
/get-a-quote
/profile
/help-support
```

Admin routes:

```text
/admin
/admin/quotes
/admin/quotes/:quoteId
/admin/clients
/admin/careers
/admin/careers/:jobId/applicants
/admin/hrms
/admin/hrms/employees
/admin/hrms/salaries
```

Attendance and Leave are intentionally not part of the current HRMS frontend navigation.

## 2. Required backend foundation

The backend should provide:

- REST API under `/api`.
- HTTPS in production.
- Secure HTTP-only session cookies or short-lived signed access tokens.
- Refresh-token rotation if token authentication is used.
- CSRF protection for cookie-based write requests.
- CORS restricted to approved frontend origins.
- Central request validation.
- Central error handling.
- Structured logging.
- Rate limiting.
- Database migrations.
- Automated API tests.
- File storage outside the public web root.
- Email provider integration.

Recommended response error shape:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Please correct the highlighted fields.",
    "fields": {
      "email": "Enter a valid email address."
    },
    "requestId": "req_123"
  }
}
```

Use suitable status codes: `400`, `401`, `403`, `404`, `409`, `413`, `422`, `429`, and `500`.

## 3. Authentication and authorization

### Roles

Minimum roles:

```text
client
admin
hr_admin
super_admin
```

Suggested permissions:

| Permission | Client | Admin | HR admin | Super admin |
|---|---:|---:|---:|---:|
| Read own profile | Yes | No | No | No |
| Create own quote | Yes | No | No | No |
| Read own quotes | Yes | No | No | No |
| Read all quotes | No | Yes | Optional | Yes |
| Manage careers | No | Yes | Yes | Yes |
| Read applicants | No | Yes | Yes | Yes |
| Manage employees | No | No | Yes | Yes |
| Manage salaries | No | No | Yes | Yes |
| Manage admin users | No | No | No | Yes |

### Endpoints

```text
POST /api/auth/signup
POST /api/auth/login
POST /api/auth/logout
GET  /api/auth/me
POST /api/auth/forgot-password
POST /api/auth/reset-password
POST /api/auth/refresh       # only if token authentication is used
```

Signup request:

```json
{
  "name": "Ayush Kumar",
  "email": "ayush@example.com",
  "password": "strong-password"
}
```

Login request:

```json
{
  "email": "ayush@example.com",
  "password": "strong-password"
}
```

Current user response:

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
  }
}
```

Rules:

- Normalize emails to lowercase.
- Enforce unique email addresses.
- Hash passwords with Argon2id or bcrypt.
- Never return password hashes to the frontend.
- Do not trust role values sent by the browser.
- Invalidate sessions on logout.
- Add account lockout or rate limiting after repeated failed logins.
- Reset-password tokens must expire and be single-use.

## 4. Client profile APIs

```text
GET   /api/profile
PATCH /api/profile
```

PATCH request:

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

The email is read-only in the current frontend. The backend must authorize updates against the authenticated user, not a user ID supplied by the browser.

## 5. Quote request system

### Client endpoints

```text
POST /api/quotes
GET  /api/quotes/mine
GET  /api/quotes/:quoteId
POST /api/quotes/:quoteId/replies
```

Create quote request:

```json
{
  "name": "Ayush Kumar",
  "email": "ayush@example.com",
  "phone": "+91 98765 43210",
  "company": "Example Pvt Ltd",
  "service": "Web Design & Development",
  "budget": "₹50,000–₹1,00,000",
  "description": "We need a responsive company website."
}
```

The backend owns and generates:

- Quote ID
- User ID
- Status
- Read/unread state
- Created timestamp
- Updated timestamp
- Activity history
- Reply IDs

Initial status should be `New`.

Suggested client-safe statuses:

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

Client responses must never include admin-only notes.

### Admin quote endpoints

```text
GET   /api/admin/quotes
GET   /api/admin/quotes/:quoteId
PATCH /api/admin/quotes/:quoteId
POST  /api/admin/quotes/:quoteId/replies
POST  /api/admin/quotes/:quoteId/notes
```

Supported list filters:

```text
search
status
service
from
to
sort
page
pageSize
```

Pagination response:

```json
{
  "items": [],
  "page": 1,
  "pageSize": 20,
  "total": 0,
  "totalPages": 0
}
```

## 6. Careers and job opportunities

### Public endpoints

```text
GET /api/careers
GET /api/careers/:jobId
```

Public responses must contain published jobs only.

### Admin endpoints

```text
GET    /api/admin/careers
POST   /api/admin/careers
GET    /api/admin/careers/:jobId
PATCH  /api/admin/careers/:jobId
DELETE /api/admin/careers/:jobId
```

Job model:

```json
{
  "id": "job_123",
  "title": "Frontend Developer",
  "type": "Full time",
  "experience": "0–1 years",
  "location": "Kolkata / Hybrid",
  "salary": "₹4–6 LPA",
  "summary": "Build responsive interfaces and practical business tools.",
  "published": true,
  "createdBy": "usr_admin",
  "createdAt": "2026-12-01T10:00:00.000Z",
  "updatedAt": "2026-12-01T10:00:00.000Z"
}
```

Rules:

- Draft jobs must never appear on public routes.
- Deleting a job should preserve application records or use a soft delete.
- Salary must be stored as a display string or as structured min/max currency fields by agreement.
- Sanitize summary text.
- Validate maximum lengths for all fields.

## 7. Career applications and resume uploads

### Endpoints

```text
POST /api/careers/:jobId/applications
GET  /api/applications/mine
GET  /api/admin/careers/:jobId/applications
GET  /api/admin/careers/applications/:applicationId
PATCH /api/admin/careers/applications/:applicationId
POST /api/admin/careers/applications/:applicationId/messages
GET  /api/admin/careers/applications/:applicationId/resume
```

Application submission must use `multipart/form-data`:

```text
name
phone
email
address
resume
```

Application response:

```json
{
  "id": "app_123",
  "jobId": "job_123",
  "name": "Priya Das",
  "phone": "+91 98765 43210",
  "email": "priya@example.com",
  "address": "Kolkata, West Bengal",
  "resumeName": "priya-das-resume.pdf",
  "status": "New",
  "submittedAt": "2026-12-01T10:00:00.000Z"
}
```

Applicant statuses:

```text
New
Shortlisted
Interview scheduled
Selected
Rejected
```

Interview object:

```json
{
  "date": "2026-12-12",
  "time": "14:30",
  "place": "Google Meet link or office address",
  "interviewer": "Recruiter name"
}
```

### Resume security

- Store files in private object storage or outside the public web root.
- Never expose a permanent public file URL.
- Require admin authorization for resume access.
- Verify ownership and job permissions.
- Validate MIME type and extension server-side.
- Enforce a maximum file size, recommended 5 MB.
- Scan uploads for malware.
- Generate safe storage names; never use the original filename as the storage path.
- Set `Content-Disposition` correctly.
- Support inline PDF viewing only after authorization.
- Log resume access for audit purposes.

### Applicant update behavior

Changing status or interview details should save data only. Sending an applicant update must be an explicit admin action.

The message endpoint should:

1. Validate the message.
2. Save it in the application activity history.
3. Queue an email.
4. Return a delivery state.
5. Record failure details without exposing sensitive provider data.

Suggested email states:

```text
queued
sent
failed
```

## 8. Admin client and dashboard APIs

```text
GET /api/admin/dashboard
GET /api/admin/clients
GET /api/admin/clients/:clientId
```

Dashboard should return counts for:

- Total quotes
- Unread quotes
- Open quotes
- Quotes this month
- Published careers
- Total applicants

Admin clients must never expose password hashes, reset tokens, or private security fields.

## 9. HRMS APIs

The current frontend HRMS includes Employees and Salary only.

### Overview

```text
GET /api/admin/hrms/overview
```

### Employees

```text
GET    /api/admin/hrms/employees
POST   /api/admin/hrms/employees
PATCH  /api/admin/hrms/employees/:employeeId
DELETE /api/admin/hrms/employees/:employeeId
```

Employee fields:

```json
{
  "id": "ZE-1007",
  "name": "Employee Name",
  "email": "employee@example.com",
  "phone": "+91 90000 00000",
  "department": "Engineering",
  "designation": "Frontend Developer",
  "joiningDate": "2026-12-01",
  "salary": 50000,
  "status": "Active"
}
```

### Salaries

```text
GET    /api/admin/hrms/salaries
POST   /api/admin/hrms/salaries
PATCH  /api/admin/hrms/salaries/:salaryId
DELETE /api/admin/hrms/salaries/:salaryId
```

Salary fields:

```json
{
  "employeeId": "ZE-1007",
  "month": "2026-12",
  "amount": 50000,
  "status": "Pending",
  "paymentDate": null
}
```

Attendance and Leave endpoints are not required for the current frontend. Do not expose or advertise them unless the product scope changes.

## 10. Email and notifications

Required email events:

- Welcome email after signup, if desired.
- Password reset email.
- New quote notification to the Zorant team.
- Admin reply to client quote.
- Career application acknowledgement.
- Explicit applicant update email.
- Interview scheduled email.
- Selected/rejected email, if approved by HR.

Use a queue for email delivery. Do not block the main request waiting for the provider. Store delivery status and retry failures safely.

## 11. Database entities

Minimum entities:

```text
users
sessions
password_reset_tokens
quotes
quote_replies
quote_notes
quote_activity
career_jobs
career_applications
career_application_activity
career_application_messages
employees
salary_records
audit_logs
```

Important relationships:

```text
users 1---many quotes
users 1---many career_applications
career_jobs 1---many career_applications
quotes 1---many quote_replies
quotes 1---many quote_notes
career_applications 1---many career_application_activity
employees 1---many salary_records
```

Add indexes for:

- normalized user email
- quote status and created date
- quote user ID
- career job published state
- application job ID and status
- application email
- employee ID
- salary month

## 12. Frontend integration rules

The backend should preserve the current frontend behavior:

- Return predictable JSON shapes.
- Return `401` for expired sessions.
- Return `403` for insufficient permissions.
- Return `404` for missing resources.
- Return field-level validation errors.
- Use ISO 8601 timestamps.
- Return pagination metadata.
- Never return admin-only data to clients.
- Never require the frontend to calculate ownership.
- Do not make the frontend depend on database-specific fields.

When backend integration begins, update these frontend adapters first:

```text
frontend/src/lib/auth.js
frontend/src/lib/api.js
frontend/src/lib/adminApi.js
frontend/src/lib/careersApi.js
frontend/src/lib/hrmsApi.js
```

The page components should remain mostly unchanged.

## 13. Security checklist

- HTTPS enabled.
- Secure, HTTP-only, SameSite cookies.
- CSRF protection.
- CORS allowlist.
- Password hashing.
- Login rate limiting.
- Password reset token expiry.
- Role and permission checks on every private endpoint.
- Object-level ownership checks.
- Input validation and sanitization.
- SQL/NoSQL injection protection.
- XSS protection.
- File upload validation and malware scanning.
- Private resume storage.
- Audit logs for admin actions.
- No secrets in frontend code.
- No sensitive values in logs.
- Backups and restore testing.
- Error responses that do not leak internal details.

## 14. Deployment requirements

Configure separate environments:

```text
development
staging
production
```

Required environment variables should include:

```text
DATABASE_URL
SESSION_SECRET or JWT_SECRET
FRONTEND_ORIGIN
EMAIL_PROVIDER_KEY
EMAIL_FROM
FILE_STORAGE_BUCKET
FILE_STORAGE_REGION
FILE_STORAGE_ACCESS_KEY
FILE_STORAGE_SECRET_KEY
```

The backend team should provide:

- Staging API base URL.
- OpenAPI/Swagger specification.
- Database migration instructions.
- Seed admin account instructions.
- Email provider setup instructions.
- File storage setup instructions.
- Deployment and rollback instructions.
- Health check endpoint: `GET /api/health`.

## 15. Testing requirements

### Backend unit tests

- Validation rules.
- Status transitions.
- Permission checks.
- Ownership checks.
- File validation.
- Password reset expiry.
- Email queue behavior.

### Backend integration tests

- Client signup/login/logout.
- Admin login.
- Client cannot access admin routes.
- Admin cannot access another restricted resource without permission.
- Quote creation and retrieval.
- Career publishing.
- Application submission.
- Resume authorization.
- Applicant status update.
- Applicant message delivery.
- Employee and salary permissions.

### Frontend integration acceptance tests

- Public careers list shows only published jobs.
- Homepage career role opens the correct details popup.
- Applicant can submit a valid application.
- Invalid resume is rejected.
- Admin can see the submitted application.
- Admin can update status and interview details.
- Applicant update email is sent only after explicit action.
- Client sees only their own quotes.
- Admin sees permitted quotes and applicants.
- Refreshing the browser preserves authenticated session.

## 16. Definition of complete

The website is backend-complete when:

- Authentication uses secure server sessions.
- Password reset email works.
- Client profiles persist.
- Quote requests persist.
- Client quote conversations persist.
- Admin quote management persists.
- Career opportunities persist.
- Draft and published visibility is enforced server-side.
- Applications persist.
- Resume files upload securely.
- Admins can preview/download authorized resumes.
- Applicant status and interview data persist.
- Applicant messages can be intentionally emailed.
- Employees and salaries persist.
- All private routes enforce backend permissions.
- API errors display correctly in the frontend.
- Automated backend tests pass.
- Staging deployment is verified.
- Production environment variables and backups are configured.

## 17. Recommended implementation order

1. Set up database, migrations, environment configuration, and health check.
2. Implement authentication and authorization.
3. Implement client profile and quote APIs.
4. Implement admin quote APIs.
5. Implement career job APIs.
6. Implement career applications and secure resume storage.
7. Implement applicant status, interview, activity, and messaging APIs.
8. Implement email queue and notification templates.
9. Implement HRMS employee and salary APIs.
10. Replace frontend demo adapters with real API calls.
11. Run integration and security testing.
12. Deploy to staging and complete acceptance testing.

## 18. Backend team deliverables

Please return:

- Backend repository or backend branch.
- OpenAPI specification.
- Database schema and migrations.
- Environment variable template.
- API authentication instructions.
- Seed data/admin account instructions.
- Email template list.
- File storage configuration.
- Automated test report.
- Staging URL.
- Known limitations.
- Production deployment instructions.
