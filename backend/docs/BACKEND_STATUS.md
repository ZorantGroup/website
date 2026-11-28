# Zorant Backend Status and Agent Handoff

Last updated: 2026-11-28

## Purpose

This file is the continuation guide for the backend. A future developer or coding agent should read this file and `BACKEND_PRD.md` before creating backend code.

The goal is to build a small, clear FastAPI backend that gradually replaces the frontend demo storage without changing the existing UI unnecessarily.

## Current Backend State

Phase 1 foundation verification is complete. Phase 2 user model and authentication is now implemented and runtime-verified.

Currently present:

- `backend/README.md`
- `backend/docs/BACKEND_PRD.md`
- This handoff document
- `backend/requirements.txt`
- `backend/.env.example`
- `backend/.gitignore`
- `backend/app/` with configuration, database setup, and FastAPI entry point
- `backend/alembic.ini`
- `backend/migrations/` with Alembic environment scaffolding
- `backend/app/models/user.py`
- `backend/app/schemas/auth.py`
- `backend/app/auth/security.py`
- `backend/app/auth/dependencies.py`
- `backend/app/routers/auth.py`
- `backend/migrations/versions/640a37b00d97_create_users_table.py`

Implemented in Phase 1:

- FastAPI application metadata and CORS configuration
- `GET /health` endpoint
- Environment-based settings with SQLite as the default database
- SQLAlchemy engine, declarative base, and session dependency
- Alembic configuration connected to the configured database URL

Runtime verification completed:

- Python 3.13.17 is installed and accessible through the Python install manager.
- `.venv` was created successfully with Python 3.13.17.
- Dependencies from `requirements.txt` installed successfully.
- `.env` was created from `.env.example` only because no existing `.env` was present.
- SQLAlchemy SQLite connectivity was verified with `SELECT 1`, returning `1`.
- `alembic upgrade head` completed successfully using SQLite.
- `backend/zorant.db` was created successfully.
- FastAPI started successfully with Uvicorn on `127.0.0.1:8000`.
- `GET /health` returned HTTP 200 with `status: ok` and `environment: development`.
- `GET /docs` returned HTTP 200.
- `GET /openapi.json` returned HTTP 200 and included the `/health` route.
- The development server was stopped after verification.

Phase 2 implementation and verification:

- Added the `users` SQLAlchemy model with name, unique email, password hash, role, phone, active state, and timestamps.
- Added public/client roles: `client` and `admin`.
- Added registration, login, and authenticated profile schemas.
- Added Argon2 password hashing through `pwdlib`.
- Added JWT access-token creation and validation with configurable secret and expiration.
- Added reusable current-user and role-based authorization dependencies.
- Public registration always creates a `client` and does not accept a role field.
- Added `POST /api/auth/register`.
- Added `POST /api/auth/login`.
- Added `GET /api/auth/me`.
- Added and applied the users Alembic migration.
- No password hash is included in registration, login, or profile responses.

Phase 2 API tests completed against the running local server:

- New registration returned HTTP 201 and a bearer token.
- New registrations received the `client` role.
- Response inspection confirmed `password_hash` is not exposed.
- Valid login returned HTTP 200 and a bearer token.
- Authenticated `/api/auth/me` returned HTTP 200 with the correct user.
- Duplicate registration returned HTTP 409.
- Invalid credentials returned HTTP 401.
- Missing token returned HTTP 401.
- Invalid token returned HTTP 401.
- Expired token returned HTTP 401.
- Existing `/health` returned `ok` during auth testing.
- The server was stopped after testing.

Health-check follow-up:

- Added `/api/health` as an alias for the existing `/health` endpoint so the health check follows the backend's `/api` convention.
- Verified both `/health` and `/api/health` return `{"status":"ok","environment":"development"}`.

Known Phase 2 scope notes:

- `refresh` and `logout` endpoints listed in the broader PRD are deferred; this task requested registration, login, and profile only.
- The reusable admin role dependency is implemented, but no admin route exists yet to exercise it. It will be used when Phase 3+ admin APIs are added.
- Email delivery is intentionally not part of this phase.

## Agreed Technical Decisions

| Concern | Decision |
|---|---|
| Backend language | Python |
| API framework | FastAPI |
| ORM | SQLAlchemy 2 |
| Validation | Pydantic v2 |
| Local database | SQLite |
| Production database | MySQL through cPanel |
| Migrations | Alembic |
| Authentication | JWT-based authentication with hashed passwords |
| Email | User-owned cPanel email through SMTP |
| Frontend | Existing React/Vite application in `frontend/` |

## Why SQLite First

The owner does not currently have database access. Development must therefore begin with SQLite.

SQLite requires no database account, server, or password. The application should create a local file such as:

```text
backend/zorant.db
```

The database URL must be configurable so production can later switch to MySQL by changing environment variables only. Do not create separate database logic for SQLite and MySQL.

## Frontend Reality to Preserve

The frontend currently uses browser storage as a demo backend. Do not delete or rewrite the frontend storage layer until equivalent API endpoints exist and have been tested.

Current frontend data behavior:

- `src/lib/auth.js` stores demo users and sessions in `localStorage`.
- `src/lib/adminApi.js` stores quotes and seeded admin data in `localStorage`.
- `src/lib/hrmsApi.js` stores HRMS data in `localStorage`.
- `GetQuotePage.jsx` temporarily stores an incomplete quote form in `sessionStorage` under `zorant_quote_draft`.
- The frontend has client login, signup, quote, admin, and HRMS screens already built.

The backend should match these existing workflows instead of inventing a different product flow.

## Existing Frontend Workflows to Support

### Authentication

- Signup: name, email, password
- Login: email and password
- Current user lookup
- Logout
- Client and admin roles
- Redirect back to the requested page after login

### Quotes

- Guest or authenticated quote submission, according to the PRD
- Client quote history
- Quote detail page
- Admin quote list and filtering
- Admin quote status updates
- Admin replies and internal notes
- Quote activity history

### HRMS

- Admin dashboard
- Employees
- Attendance
- Leave
- Salaries

### Email

- Welcome email after signup
- New quote notification to the admin
- Quote confirmation or reply notification to the client
- Status-change notification when appropriate

The SMTP provider is expected to be cPanel email, but exact host and port are not available yet. Email configuration must remain optional in local development and must not prevent the API from starting.

## Required First Implementation

The first coding session should implement only the foundation:

1. Create `backend/app/`.
2. Add a minimal FastAPI application.
3. Add configuration loading from `.env`.
4. Add SQLite as the default database.
5. Add SQLAlchemy session management.
6. Add a `/health` endpoint.
7. Add Alembic configuration and an initial migration.
8. Add `requirements.txt`.
9. Add `.env.example`.
10. Add a short backend setup section to `backend/README.md`.

Do not implement every business module in the first session. Verify the foundation first.

## Suggested Implementation Order

### Step 1: Foundation

```text
app/main.py
app/config.py
app/database.py
app/models/base.py
requirements.txt
.env.example
```

Success criteria:

- `uvicorn app.main:app --reload` starts successfully.
- `GET /health` returns a successful response.
- The SQLite database can be opened or migrated.
- Swagger is available at `/docs`.

### Step 2: Users and authentication

Create the user model, password hashing, JWT handling, registration, login, current-user, and role dependencies.

Only after these endpoints work should the frontend auth functions be migrated from localStorage to API calls.

### Step 3: Quotes

Create quote, message, and activity models. Implement client and admin quote endpoints. Preserve the status names already used in the PRD and frontend.

### Step 4: Email service

Create an isolated email service. In local development, log emails instead of requiring SMTP credentials. In production, use the cPanel SMTP values from environment variables.

### Step 5: Contact and dashboard

Add contact submissions and dashboard aggregation endpoints.

### Step 6: HRMS

Add employees, attendance, leave, and salary modules only after authentication and quote flows are stable.

## Files Future Agents Should Read First

```text
backend/docs/BACKEND_PRD.md
backend/docs/BACKEND_STATUS.md
frontend/src/lib/auth.js
frontend/src/lib/adminApi.js
frontend/src/lib/hrmsApi.js
frontend/src/components/GetQuotePage.jsx
frontend/src/components/auth/LoginPage.jsx
frontend/src/components/auth/SignupPage.jsx
frontend/src/components/admin/
```

## Rules for Future Backend Work

- Do not create a second backend framework or duplicate API structure.
- Do not hard-code database credentials or SMTP passwords.
- Do not commit `.env`, SQLite production data, passwords, JWT secrets, or private keys.
- Do not expose admin data through client endpoints.
- Do not expose internal quote notes or salary records to clients.
- Do not remove frontend localStorage behavior until the replacement API is tested.
- Keep business logic in services rather than putting all logic inside route functions.
- Use migrations for schema changes.
- Use the existing PRD as the source of truth when naming tables, statuses, and routes.
- Keep each implementation phase small and testable.

## Local Setup Target

The intended local setup is:

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload
```

The backend should work without MySQL access. MySQL will be configured later through a production `.env` file after cPanel database access is available.

## Definition of a Safe Handoff

Before pausing backend work, update this file with:

- Current implementation phase
- Files created or changed
- Endpoints completed
- Database migrations completed
- Tests run and their results
- Known issues
- The single next recommended task

The next recommended task is: **Phase 3 — implement quote models and quote APIs**. Do not begin email services or HRMS until quote workflows are complete and verified.
