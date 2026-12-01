"""One-time codes for confirming an email address.

A 6-digit code, valid for 10 minutes, at most 5 guesses. Issuing a new code
cancels the previous one. Only a keyed hash of the code is stored.
"""

import secrets
from datetime import timedelta

from django.utils import timezone
from django.utils.crypto import constant_time_compare, salted_hmac

from notifications.services import queue_email

from .models import EmailOTP

OTP_TTL = timedelta(minutes=10)
OTP_MAX_ATTEMPTS = 5


def _hash(user, code):
    return salted_hmac("zorant.email-otp", f"{user.pk}:{code}").hexdigest()


def issue_otp(user):
    now = timezone.now()
    EmailOTP.objects.filter(user=user, used_at__isnull=True).update(used_at=now)
    code = f"{secrets.randbelow(1_000_000):06d}"
    EmailOTP.objects.create(user=user, code_hash=_hash(user, code), expires_at=now + OTP_TTL)
    queue_email(
        user.email,
        f"{code} is your Zorant verification code",
        "email_otp",
        {"name": user.name, "code": code, "minutes": int(OTP_TTL.total_seconds() // 60)},
    )
    return code


def check_otp(user, code):
    """True if `code` matches the user's current code. Every guess counts toward the limit."""
    code = "".join(ch for ch in str(code or "") if ch.isdigit())
    otp = (
        EmailOTP.objects.filter(user=user, used_at__isnull=True, expires_at__gt=timezone.now())
        .order_by("-created_at")
        .first()
    )
    if otp is None or otp.attempts >= OTP_MAX_ATTEMPTS or len(code) != 6:
        if otp is not None and len(code) == 6:
            otp.attempts += 1
            otp.save(update_fields=["attempts"])
        return False
    otp.attempts += 1
    if constant_time_compare(otp.code_hash, _hash(user, code)):
        otp.used_at = timezone.now()
        otp.save(update_fields=["attempts", "used_at"])
        return True
    otp.save(update_fields=["attempts"])
    return False
