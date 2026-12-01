# Zorant backend (Django + MySQL)

The API for the React app in `../frontend`: accounts, quotes, the admin portal and HRMS.
Design: "Zorant Backend Architecture (Django + MySQL)" — https://claude.ai/artifact/KbfaSjW6nmsZRErQzvmU9K

- Django 5.2, plain JSON views (no Django REST Framework), PyMySQL, python-dotenv. Nothing needs a compiler, so it installs on cPanel.
- Logins use Django sessions (`zorant_session` cookie) and CSRF (`X-CSRFToken`, token from `GET /api/auth/me`).
- Roles: `client`, `admin`, `hr_admin`. Only `hr_admin` can see or change salaries.

## Run it locally

```bash
cd backend
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env               # defaults: SQLite, console email

# First time only: generate the initial migrations, then commit them.
python manage.py makemigrations core accounts notifications quotes hrms

python manage.py migrate
python manage.py createcachetable
ADMIN_PASSWORD='choose-a-strong-one' python manage.py create_admin --email you@example.com --role hr_admin --superuser
python manage.py runserver 8000
```

Then in another terminal run the frontend (`cd frontend && npm run dev`). Vite forwards `/api` to `127.0.0.1:8000`.

Run the tests:

```bash
python manage.py test
```

## API

All paths are under `/api`. Errors are `{"error": {"message", "fields"}}`.

| Method + path | Who |
| --- | --- |
| `GET /health` | anyone |
| `GET /auth/me` → `{user, csrfToken}` | anyone |
| `POST /auth/signup`, `/auth/login`, `/auth/logout` | anyone |
| `POST /auth/password/forgot`, `/auth/password/reset` | anyone |
| `PATCH /auth/profile` | logged in |
| `POST /quotes`, `GET /quotes/mine` | logged in |
| `GET /admin/quotes?search=&status=&service=&from=&to=&sort=` | admin, hr_admin |
| `GET /admin/quotes/unread-count` | admin, hr_admin |
| `GET, PATCH /admin/quotes/{ZQ-id}` (`{read}` or `{status}`) | admin, hr_admin |
| `POST /admin/quotes/{ZQ-id}/notes`, `/replies` (`{text}`) | admin, hr_admin |
| `GET /admin/stats`, `GET /admin/clients` | admin, hr_admin |
| `GET /admin/hrms/overview` | admin, hr_admin (`monthlySalary` is null for admin) |
| `GET, POST /admin/hrms/employees`; `GET, PATCH, DELETE /admin/hrms/employees/{ZE-code}` | admin, hr_admin (`salary` null and ignored for admin) |
| `GET, POST /admin/hrms/attendance`; `PATCH, DELETE /admin/hrms/attendance/{id}` | admin, hr_admin |
| `GET, POST /admin/hrms/leaves`; `PATCH, DELETE /admin/hrms/leaves/{id}` | admin, hr_admin |
| `GET, POST /admin/hrms/salaries`; `PATCH, DELETE /admin/hrms/salaries/{id}` | hr_admin only |
| `/django-admin/` | Django superusers (data fixes) |

## Management commands

| Command | What it does |
| --- | --- |
| `create_admin --email E --role admin\|hr_admin [--superuser]` | Create or update a staff account; password from `ADMIN_PASSWORD` |
| `set_role EMAIL client\|admin\|hr_admin` | Change a role (audit-logged) |
| `send_pending_emails` | Send queued emails and retry failed ones (cron) |

## Deploy on cPanel

1. **Database**: MySQL Databases → create `zoranttechnology_zorant_v2` and a user with all privileges on it.
2. **Upload** this folder to `~/zorant_api_v2` (keep the current `~/zorant_api` until cutover).
3. **Setup Python App**: Python 3.11, application root `zorant_api_v2`, URL `/api`, startup file `passenger_wsgi.py`, entry point `application`. (At cutover, point the `/api` app at this folder, or swap the folder names.)
4. **`.env`** in the app root (`chmod 600 .env`):
   ```
   APP_ENV=production
   SECRET_KEY=<64 random characters>
   SITE_URL=https://zoranttechnology.com
   API_PREFIX=
   DB_ENGINE=mysql
   DB_NAME=zoranttechnology_zorant_v2
   DB_USER=...
   DB_PASSWORD=...
   EMAIL_HOST=mail.zoranttechnology.com
   EMAIL_PORT=465
   EMAIL_HOST_USER=info@zoranttechnology.com
   EMAIL_HOST_PASSWORD=...
   ADMIN_EMAIL=info@zoranttechnology.com
   ADMIN_PASSWORD=...
   ```
5. In the app's virtualenv (cPanel shows the `source …/activate` line):
   ```bash
   pip install -r requirements.txt
   python manage.py migrate
   python manage.py createcachetable
   python manage.py collectstatic --noinput   # then copy staticfiles/ to ~/public_html/api-static/
   python manage.py create_admin --role hr_admin --superuser
   python manage.py check --deploy
   ```
   Restart the app.
6. **Cron jobs** (cPanel → Cron Jobs; use the virtualenv's python path):
   ```
   */5 * * * *  cd ~/zorant_api_v2 && <venv>/bin/python manage.py send_pending_emails
   17 3 * * *   cd ~/zorant_api_v2 && <venv>/bin/python manage.py clearsessions
   41 2 * * *   mysqldump --single-transaction zoranttechnology_zorant_v2 | gzip > ~/backups/zorant_$(date +\%F).sql.gz && find ~/backups -name 'zorant_*.sql.gz' -mtime +14 -delete
   ```
7. **Frontend**: `npm run build` in `frontend/`, upload `dist/` into `public_html`. Keep the existing `.htaccess`: `/api` goes to Python, other app routes (`/admin/*`, `/login`, `/reset-password`, …) to `index.html`.
8. **Smoke test**: `/api/health`; sign up; log in; submit a quote; admin reply shows on My Quotes; an `admin` gets 403 on `/api/admin/hrms/salaries`; a password reset email arrives.

## Not built yet

- `import_legacy`: copying users and quotes from the current live database (`zoranttechnology_zorant_django`). It needs that database's table layout first.
- Contact form (`contact_submissions`): the site has no contact form yet.
- Server-side pagination: lists are capped at 1,000 rows.
