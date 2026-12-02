from django.conf import settings
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.password_validation import validate_password
from django.contrib.auth.tokens import default_token_generator
from django.core.exceptions import ValidationError
from django.core.validators import URLValidator, validate_email
from django.db import IntegrityError, transaction
from django.middleware.csrf import get_token
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_decode, urlsafe_base64_encode
from django.views.decorators.csrf import ensure_csrf_cookie

from core import audit
from core.http import ApiError, ValidationFailed, api, clean_text, ok, read_json
from core.throttle import HOUR, MINUTE, client_ip, hit
from notifications.services import queue_email

from .models import User, user_json
from .otp import check_otp, issue_otp

LOGIN_FAILED = "Incorrect email or password."
DUPLICATE_EMAIL = "An account with this email already exists. Please log in instead."
BAD_CODE = "That code is wrong or has expired. Check the latest email or request a new code."
NOT_VERIFIED = "Please verify your email first. We've sent a 6-digit code to {email}."
BAD_RESET_LINK = "This reset link is invalid or has expired. Please request a new one."


def _email(data, errors, field="email"):
    value = data.get(field, "")
    value = value.strip().lower() if isinstance(value, str) else ""
    if not value:
        errors[field] = "Please enter your email address."
        return value
    if len(value) > 255:
        errors[field] = "Email address is too long."
        return value
    try:
        validate_email(value)
    except ValidationError:
        errors[field] = "Please enter a valid email address."
    return value


def _password(data, errors, user, field="password"):
    value = data.get(field, "")
    if not isinstance(value, str) or not value:
        errors[field] = "Please enter a password."
        return ""
    if len(value) > 128:
        errors[field] = "Password must be at most 128 characters."
        return value
    try:
        validate_password(value, user=user)
    except ValidationError as exc:
        errors[field] = " ".join(exc.messages)
    return value


def _session_payload(request, status=200):
    return ok({"user": user_json(request.user), "csrfToken": get_token(request)}, status=status)


@ensure_csrf_cookie
@api(["GET"])
def me(request):
    return _session_payload(request)


@api(["POST"])
def signup(request):
    """Create the account and email a 6-digit code. The user is NOT logged in
    until they confirm the code at /auth/verify-email."""
    hit("signup-ip", client_ip(request), 5, HOUR)
    data = read_json(request)
    errors = {}
    name = clean_text(data, "name", "your name", required=True, min_length=2, max_length=120, errors=errors)
    email = _email(data, errors)
    password = _password(data, errors, User(name=name, email=email))
    if errors:
        raise ValidationFailed(errors)
    existing = User.objects.filter(email=email).first()
    if existing is not None and existing.email_verified:
        raise ApiError(DUPLICATE_EMAIL, 409, {"email": DUPLICATE_EMAIL})
    try:
        with transaction.atomic():
            if existing is not None:
                # Signed up before but never verified: start again with the new details.
                user = existing
                user.name = name
                user.set_password(password)
                user.save(update_fields=["name", "password", "updated_at"])
            else:
                user = User.objects.create_user(email=email, password=password, name=name)
            hit("otp-send", email, 5, HOUR)
            issue_otp(user)
    except IntegrityError:
        raise ApiError(DUPLICATE_EMAIL, 409, {"email": DUPLICATE_EMAIL}) from None
    audit.record(request, "signup", user, actor=user)
    return ok({"verificationRequired": True, "email": email, "user": None, "csrfToken": get_token(request)}, status=201)


@api(["POST"])
def verify_email(request):
    hit("verify-ip", client_ip(request), 20, HOUR)
    data = read_json(request)
    errors = {}
    email = _email(data, errors)
    if errors:
        raise ValidationFailed(errors)
    user = User.objects.filter(email=email, is_active=True).first()
    if user is not None and user.email_verified:
        raise ApiError("This email is already verified. Please log in.", 400, code="already_verified")
    if user is None or not check_otp(user, data.get("code")):
        raise ApiError(BAD_CODE, 400, {"code": BAD_CODE})
    with transaction.atomic():
        user.email_verified = True
        user.save(update_fields=["email_verified", "updated_at"])
        queue_email(user.email, "Welcome to Zorant", "welcome", {"name": user.name})
    login(request, user, backend="django.contrib.auth.backends.ModelBackend")
    audit.record(request, "email_verified", user)
    return _session_payload(request)


@api(["POST"])
def resend_code(request):
    data = read_json(request)
    errors = {}
    email = _email(data, errors)
    if errors:
        raise ValidationFailed(errors)
    hit("otp-resend-ip", client_ip(request), 20, HOUR)
    hit("otp-send", email, 5, HOUR)
    user = User.objects.filter(email=email, is_active=True, email_verified=False).first()
    if user is not None:
        issue_otp(user)
    # Same answer whether or not the account exists.
    return {"ok": True, "message": "If that account is waiting for verification, a new code has been sent."}


@api(["POST"])
def login_view(request):
    data = read_json(request)
    email = data.get("email", "")
    email = email.strip().lower() if isinstance(email, str) else ""
    password = data.get("password", "")
    if not email or not isinstance(password, str) or not password:
        raise ValidationFailed({"email" if not email else "password": "Please enter your email and password."})
    hit("login-ip", client_ip(request), 5, MINUTE)
    hit("login-email", email, 20, HOUR)
    # ModelBackend hashes the password even for unknown emails, so timing and
    # the message are the same whether or not the account exists.
    user = authenticate(request, username=email, password=password[:128])
    if user is None:
        audit.record(request, "login_failed", object_type="User", object_id=email[:60])
        raise ApiError(LOGIN_FAILED, 401)
    if not user.email_verified:
        # Only reached with the right password, so this reveals nothing to a guesser.
        try:
            hit("otp-send", email, 5, HOUR)
            issue_otp(user)
        except ApiError:
            pass  # too many codes sent recently; the last one still works
        raise ApiError(NOT_VERIFIED.format(email=user.email), 403, code="email_not_verified")
    login(request, user)
    audit.record(request, "login", user)
    return _session_payload(request)


@api(["POST"])
def logout_view(request):
    if request.user.is_authenticated:
        audit.record(request, "logout", request.user)
    logout(request)
    return _session_payload(request)


@api(["POST"])
def password_forgot(request):
    data = read_json(request)
    errors = {}
    email = _email(data, errors)
    if errors:
        raise ValidationFailed(errors)
    hit("forgot-ip", client_ip(request), 10, HOUR)
    hit("forgot-email", email, 3, HOUR)
    user = User.objects.filter(email=email, is_active=True).first()
    if user is not None:
        uid = urlsafe_base64_encode(force_bytes(user.pk))
        token = default_token_generator.make_token(user)
        reset_url = f"{settings.SITE_URL}/reset-password?uid={uid}&token={token}"
        queue_email(user.email, "Reset your Zorant password", "password_reset", {"name": user.name, "reset_url": reset_url})
        audit.record(request, "password_reset_requested", user, actor=user)
    return {"ok": True, "message": "If an account exists for this email, a reset link has been sent."}


@api(["POST"])
def password_reset(request):
    hit("reset-ip", client_ip(request), 10, HOUR)
    data = read_json(request)
    uid, token = data.get("uid"), data.get("token")
    if not isinstance(uid, str) or not isinstance(token, str) or not uid or not token:
        raise ApiError(BAD_RESET_LINK, 400)
    try:
        user = User.objects.get(pk=int(force_str(urlsafe_base64_decode(uid))), is_active=True)
    except (ValueError, TypeError, OverflowError, User.DoesNotExist):
        raise ApiError(BAD_RESET_LINK, 400) from None
    if not default_token_generator.check_token(user, token):
        raise ApiError(BAD_RESET_LINK, 400)
    errors = {}
    password = _password(data, errors, user)
    if errors:
        raise ValidationFailed(errors)
    # Changing the password changes the session hash, which signs out every
    # existing session, and invalidates this token (it is single-use).
    user.set_password(password)
    user.email_verified = True  # they proved they can read this inbox
    user.save(update_fields=["password", "email_verified", "updated_at"])
    audit.record(request, "password_reset", user, actor=user)
    return {"ok": True}


PROFILE_FIELDS = (
    # (json key, model field, label, max length)
    ("name", "name", "your name", 120),
    ("phone", "phone", "your phone number", 30),
    ("company", "company", "your company", 160),
    ("jobTitle", "job_title", "your job title", 120),
    ("website", "website", "your website", 255),
    ("address", "address", "your address", 255),
)


@api(["GET", "PATCH"], auth="user")
def profile(request):
    """GET or PATCH the logged-in user's own profile. Email and role can't be changed here."""
    user = request.user
    if request.method == "GET":
        return {"user": user_json(user)}
    data = read_json(request)
    errors = {}
    changed = []
    for key, field, label, max_length in PROFILE_FIELDS:
        if key not in data:
            continue
        value = clean_text(
            data, key, label, required=(key == "name"), min_length=2 if key == "name" else 0,
            max_length=max_length, errors=errors,
        )
        if key == "website" and value and key not in errors:
            if not value.lower().startswith(("http://", "https://")):
                value = "https://" + value
            try:
                URLValidator()(value)
            except ValidationError:
                errors[key] = "Please enter a valid website address."
        setattr(user, field, value)
        changed.append(field)
    if errors:
        raise ValidationFailed(errors)
    if changed:
        user.save(update_fields=[*changed, "updated_at"])
        audit.record(request, "profile_update", user, changes={"fields": changed})
    return {"user": user_json(user)}
