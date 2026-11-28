# Zorant Technology Backend Handoff Report

## Purpose

This report is the stable handoff for future backend developers and AI agents. Read it together with `BACKEND_PRD.md` and `BACKEND_STATUS.md` before making changes.

## Project

- Repository: `ZorantGroup/website`
- Backend path: `backend/`
- Frontend path: `frontend/`
- Current branch: `dev`

## Approved Architecture

- Python 3.13.17 currently installed
- FastAPI
- SQLAlchemy 2
- Pydantic v2
- Alembic
- SQLite for local development
- MySQL through cPanel for production later
- JWT access tokens
- Argon2 password hashing through `pwdlib`
- React/Vite frontend remains separate until API integration is approved

## Completed Phases

### Phase 1 — Foundation

Completed and runtime-verified:

- Python virtual environment at `backend/.venv`
- Dependencies installed from `requirements.txt`
- `.env` created from `.env.example`
- SQLite database at `backend/zorant.db`
- SQLAlchemy engine and session dependency
- Alembic configuration and migrations
- FastAPI application
- CORS configuration
- Health routes:

```text
GET /health
GET /api/health
```

Both return HTTP 200 with:

```json
{"status": "ok", "environment": "development"}
```

### Phase 2 — User Model and Authentication

Completed and runtime-verified:

- SQLAlchemy `users` model
- Unique email protection
- `client` and `admin` roles
- Public registration always creates a `client`
- Argon2 password hashing
- JWT token generation and validation
- Configurable JWT secret and expiration
- Authenticated-user dependency
- Reusable role-based authorization dependency
- Password hashes excluded from responses
- Alembic users migration applied

Authentication routes:

```text
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me
```

## User Model

The current `users` table contains:

```text
id
name
email
password_hash
role
phone
is_active
created_at
updated_at
```

Migration revision:

```text
640a37b00d97_create_users_table.py
```

## Authentication Test Results

Actual requests were executed against the local Uvicorn server:

| Test | Result |
|---|---|
| New registration | HTTP 201 |
| Registration role | `client` |
| Password hash exposure | Not exposed |
| Valid login | HTTP 200 |
| Authenticated profile | HTTP 200 |
| Duplicate email | HTTP 409 |
| Invalid credentials | HTTP 401 |
| Missing token | HTTP 401 |
| Invalid token | HTTP 401 |
| Expired token | HTTP 401 |
| Health check | HTTP 200 |
| Alembic migration | Passed |
| SQLite query `SELECT 1` | Returned `1` |

## Local Development

From PowerShell:

```powershell
cd "C:\Users\mohit\OneDrive\Desktop\zorantWebsite\backend"
.\.venv\Scripts\Activate.ps1
python -m uvicorn app.main:app --reload
```

Useful URLs:

```text
http://127.0.0.1:8000/api/health
http://127.0.0.1:8000/docs
http://127.0.0.1:8000/openapi.json
```

If the environment must be recreated:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
python -m alembic upgrade head
```

Do not overwrite an existing `.env` without checking it first.

## Current Backend Files

```text
backend/app/main.py
backend/app/config.py
backend/app/database.py
backend/app/models/user.py
backend/app/schemas/auth.py
backend/app/auth/security.py
backend/app/auth/dependencies.py
backend/app/routers/auth.py
backend/migrations/env.py
backend/migrations/versions/640a37b00d97_create_users_table.py
backend/requirements.txt
backend/.env.example
backend/alembic.ini
```

## Intentionally Not Started

- Quote models and quote APIs
- Contact form API
- Email service and welcome emails
- Refresh-token and logout endpoints
- HRMS
- MySQL configuration
- Frontend API integration
- Deployment automation

## Rules for Future Work

- Read `BACKEND_PRD.md` and `BACKEND_STATUS.md` first.
- Implement one phase at a time.
- Do not modify frontend files during backend phases unless explicitly requested.
- Do not remove frontend localStorage behavior until replacement APIs are tested.
- Do not add MySQL configuration before production database access is available.
- Do not commit `.env`, `zorant.db`, passwords, JWT secrets, private keys, or SMTP credentials.
- Use Alembic for every database schema change.
- Keep API route logic small and place business logic in services when needed.
- Do not create duplicate models, routers, migrations, or documentation.
- Report actual test results; never claim verification without running it.

## Next Approved Task

Phase 3: implement quote models and quote APIs.

Before starting Phase 3, verify the current migration and authentication behavior remains green. Do not begin email services or HRMS in the same phase.
