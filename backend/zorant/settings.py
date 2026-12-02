"""Django settings for the Zorant backend.

Configuration comes from environment variables. `.env` holds secrets and
`.env.local` holds non-secret overrides; `.env.local` wins.
"""

import os
import secrets
from pathlib import Path

from django.core.exceptions import ImproperlyConfigured

try:
    from dotenv import load_dotenv
except ImportError:  # pragma: no cover
    load_dotenv = None

BASE_DIR = Path(__file__).resolve().parent.parent

if load_dotenv:
    load_dotenv(BASE_DIR / ".env")
    load_dotenv(BASE_DIR / ".env.local", override=True)


def env(name, default=None, *aliases):
    """Read a variable, also accepting older names used by the previous backend."""
    for key in (name, *aliases):
        value = os.environ.get(key)
        if value not in (None, ""):
            return value
    return default


def env_bool(name, default=False):
    value = env(name)
    if value is None:
        return default
    return value.strip().lower() in {"1", "true", "yes", "on"}


def env_list(name, default=""):
    return [item.strip() for item in env(name, default).split(",") if item.strip()]


APP_ENV = env("APP_ENV", "development").lower()
IS_PRODUCTION = APP_ENV == "production"
DEBUG = env_bool("DEBUG", not IS_PRODUCTION)
TESTING = env_bool("TESTING", False)

if IS_PRODUCTION and DEBUG:
    raise ImproperlyConfigured("DEBUG must be False when APP_ENV=production.")

# ---------------------------------------------------------------- secret key
MIN_SECRET_KEY_LENGTH = 32
SECRET_KEY = env("SECRET_KEY")
if not SECRET_KEY:
    key_file = BASE_DIR / ".secret_key"
    if key_file.exists():
        SECRET_KEY = key_file.read_text().strip()
    else:
        SECRET_KEY = secrets.token_urlsafe(64)
        key_file.write_text(SECRET_KEY)
        os.chmod(key_file, 0o600)
if IS_PRODUCTION and (
    len(SECRET_KEY) < MIN_SECRET_KEY_LENGTH
    or any(marker in SECRET_KEY.lower() for marker in ("change-me", "change-this", "changeme", "dev-only"))
):
    raise ImproperlyConfigured("SECRET_KEY is missing, too short or a placeholder.")

# ---------------------------------------------------------------- hosts / urls
SITE_URL = env("SITE_URL", "http://localhost:5173").rstrip("/")
ALLOWED_HOSTS = env_list(
    "ALLOWED_HOSTS", "zoranttechnology.com,www.zoranttechnology.com,localhost,127.0.0.1,testserver"
)
CSRF_TRUSTED_ORIGINS = env_list(
    "CSRF_TRUSTED_ORIGINS",
    "https://zoranttechnology.com,https://www.zoranttechnology.com,http://localhost:5173,http://127.0.0.1:5173",
)
# "" on cPanel (Passenger already strips /api); "api/" when running locally.
API_PREFIX = env("API_PREFIX", "" if IS_PRODUCTION else "api/")
if API_PREFIX and not API_PREFIX.endswith("/"):
    API_PREFIX += "/"

# ---------------------------------------------------------------- apps
INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "core",
    "accounts",
    "notifications",
    "quotes",
    "hrms",
    "careers",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
    "core.nocache.NoStoreMiddleware",
]

ROOT_URLCONF = "zorant.urls"
WSGI_APPLICATION = "zorant.wsgi.application"
AUTH_USER_MODEL = "accounts.User"
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"
APPEND_SLASH = False

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [BASE_DIR / "templates"],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

# ---------------------------------------------------------------- database
DB_ENGINE = env("DB_ENGINE", "mysql" if IS_PRODUCTION else "sqlite").lower()
if DB_ENGINE == "mysql":
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.mysql",
            "NAME": env("DB_NAME", None, "DATABASE_NAME", "MYSQL_DATABASE"),
            "USER": env("DB_USER", None, "DATABASE_USER", "MYSQL_USER"),
            "PASSWORD": env("DB_PASSWORD", "", "DATABASE_PASSWORD", "MYSQL_PASSWORD"),
            "HOST": env("DB_HOST", "localhost", "DATABASE_HOST", "MYSQL_HOST"),
            "PORT": env("DB_PORT", "3306", "DATABASE_PORT", "MYSQL_PORT"),
            "CONN_MAX_AGE": 60,
            "OPTIONS": {
                "charset": "utf8mb4",
                "init_command": "SET sql_mode='STRICT_TRANS_TABLES'",
            },
        }
    }
else:
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.sqlite3",
            "NAME": BASE_DIR / env("SQLITE_NAME", "zorant.sqlite3"),
        }
    }

# Rate-limit counters live in the database (no Redis on shared hosting).
CACHES = {
    "default": {
        "BACKEND": "django.core.cache.backends.db.DatabaseCache",
        "LOCATION": "zorant_cache",
    }
}
if TESTING:
    CACHES = {"default": {"BACKEND": "django.core.cache.backends.locmem.LocMemCache"}}

# ---------------------------------------------------------------- auth
AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator", "OPTIONS": {"min_length": 8}},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]
PASSWORD_RESET_TIMEOUT = 60 * 60  # 1 hour

SESSION_COOKIE_NAME = "zorant_session"
SESSION_COOKIE_AGE = 60 * 60 * 24 * 30
SESSION_SAVE_EVERY_REQUEST = True
SESSION_COOKIE_HTTPONLY = True
SESSION_COOKIE_SAMESITE = "Lax"
CSRF_COOKIE_SAMESITE = "Lax"
CSRF_FAILURE_VIEW = "core.views.csrf_failure"

# ---------------------------------------------------------------- security
SECURE_CONTENT_TYPE_NOSNIFF = True
X_FRAME_OPTIONS = "DENY"
if not DEBUG:
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True
    SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
    SECURE_SSL_REDIRECT = env_bool("SECURE_SSL_REDIRECT", True)
    SECURE_HSTS_SECONDS = int(env("SECURE_HSTS_SECONDS", "31536000"))
    SECURE_REFERRER_POLICY = "same-origin"

# Only trust X-Forwarded-For when a proxy you control sets it.
TRUST_X_FORWARDED_FOR = env_bool("TRUST_X_FORWARDED_FOR", False)

# ---------------------------------------------------------------- email
EMAIL_HOST = env("EMAIL_HOST", None, "SMTP_HOST")
EMAIL_PORT = int(env("EMAIL_PORT", "465", "SMTP_PORT"))
EMAIL_HOST_USER = env("EMAIL_HOST_USER", "", "SMTP_USER", "SMTP_USERNAME")
EMAIL_HOST_PASSWORD = env("EMAIL_HOST_PASSWORD", "", "SMTP_PASSWORD", "SMTP_PASS")
EMAIL_USE_SSL = env_bool("EMAIL_USE_SSL", EMAIL_PORT == 465)
EMAIL_USE_TLS = env_bool("EMAIL_USE_TLS", EMAIL_PORT == 587)
EMAIL_TIMEOUT = 10
DEFAULT_FROM_EMAIL = env("DEFAULT_FROM_EMAIL", EMAIL_HOST_USER or "info@zoranttechnology.com", "SMTP_FROM", "MAIL_FROM")
QUOTE_NOTIFY_EMAIL = env("QUOTE_NOTIFY_EMAIL", "info@zoranttechnology.com", "ADMIN_NOTIFY_EMAIL")
CAREERS_NOTIFY_EMAIL = env("CAREERS_NOTIFY_EMAIL", QUOTE_NOTIFY_EMAIL)
SUPPORT_EMAIL = env("SUPPORT_EMAIL", "info@zoranttechnology.com")
SUPPORT_PHONE = env("SUPPORT_PHONE", "+91 9007003794")
if TESTING:
    EMAIL_BACKEND = "django.core.mail.backends.locmem.EmailBackend"
elif EMAIL_HOST:
    EMAIL_BACKEND = "django.core.mail.backends.smtp.EmailBackend"
else:
    EMAIL_BACKEND = "django.core.mail.backends.console.EmailBackend"
EMAIL_MAX_ATTEMPTS = 5

# ---------------------------------------------------------------- i18n / static
LANGUAGE_CODE = "en-in"
TIME_ZONE = "Asia/Kolkata"
USE_I18N = True
USE_TZ = True

STATIC_URL = env("STATIC_URL", "/api-static/")
STATIC_ROOT = env("STATIC_ROOT", str(BASE_DIR / "staticfiles"))

# ---------------------------------------------------------------- uploads
# Resumes live here: inside the app folder, never inside public_html.
PRIVATE_UPLOAD_ROOT = env("PRIVATE_UPLOAD_ROOT", str(BASE_DIR / "private_uploads"))
FILE_UPLOAD_PERMISSIONS = 0o600
DATA_UPLOAD_MAX_MEMORY_SIZE = 6 * 1024 * 1024

# ---------------------------------------------------------------- logging
LOG_DIR = Path(env("LOG_DIR", str(BASE_DIR / "logs")))
LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "formatters": {"plain": {"format": "%(asctime)s %(levelname)s %(name)s: %(message)s"}},
    "handlers": {"console": {"class": "logging.StreamHandler", "formatter": "plain"}},
    "root": {"handlers": ["console"], "level": "WARNING"},
    "loggers": {"zorant": {"handlers": ["console"], "level": "INFO", "propagate": False}},
}
if not DEBUG and not TESTING:
    try:
        LOG_DIR.mkdir(parents=True, exist_ok=True)
        LOGGING["handlers"]["file"] = {
            "class": "logging.handlers.RotatingFileHandler",
            "filename": str(LOG_DIR / "error.log"),
            "maxBytes": 5 * 1024 * 1024,
            "backupCount": 5,
            "formatter": "plain",
        }
        LOGGING["root"]["handlers"].append("file")
        LOGGING["loggers"]["zorant"]["handlers"].append("file")
    except OSError:
        pass
