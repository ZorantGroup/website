"""Email outbox: queue inside the request's transaction, send after commit, retry by cron.

A slow or broken mail server never fails a signup or quote submission;
anything not sent stays in `email_outbox` for `send_pending_emails`.
"""

import logging
import smtplib
import time

from django.conf import settings
from django.core.mail import EmailMultiAlternatives
from django.db import transaction
from django.db.models import Q
from django.template.loader import render_to_string
from django.utils import timezone

from .models import EmailOutbox

logger = logging.getLogger("zorant")


def base_context():
    return {
        "site_url": settings.SITE_URL,
        "support_email": settings.SUPPORT_EMAIL,
        "support_phone": settings.SUPPORT_PHONE,
    }


def queue_email(to, subject, template, context=None, *, send_now=True):
    """Store an email and try to send it once the surrounding transaction commits."""
    if not to:
        return None
    message = EmailOutbox.objects.create(
        to=to, subject=subject[:200], template=template, context={**base_context(), **(context or {})}
    )
    if send_now:
        transaction.on_commit(lambda: send_one(message.pk))
    return message


def send_one(message_id):
    """Send one outbox row. Returns True when sent. Never raises."""
    try:
        message = EmailOutbox.objects.get(pk=message_id)
    except EmailOutbox.DoesNotExist:
        return False
    if message.status == EmailOutbox.Status.SENT:
        return True
    try:
        text = render_to_string(f"emails/{message.template}.txt", message.context)
        html = render_to_string(f"emails/{message.template}.html", message.context)
        email = EmailMultiAlternatives(message.subject, text, settings.DEFAULT_FROM_EMAIL, [message.to])
        email.attach_alternative(html, "text/html")
        try:
            email.send(fail_silently=False)
        except (smtplib.SMTPConnectError, smtplib.SMTPServerDisconnected, ConnectionError):
            # Shared-hosting mail servers sometimes refuse a second connection
            # made a moment after the first ("421 too many concurrent connections").
            time.sleep(3)
            email.send(fail_silently=False)
    except Exception as exc:  # noqa: BLE001 - any SMTP/template error is recorded and retried
        message.attempts += 1
        message.status = EmailOutbox.Status.FAILED
        message.last_error = f"{exc.__class__.__name__}: {exc}"[:2000]
        message.save(update_fields=["attempts", "status", "last_error", "updated_at"])
        logger.warning("Email %s to %s failed (attempt %s): %s", message.template, message.to, message.attempts, exc)
        return False
    message.attempts += 1
    message.status = EmailOutbox.Status.SENT
    message.sent_at = timezone.now()
    message.last_error = ""
    message.save(update_fields=["attempts", "status", "sent_at", "last_error", "updated_at"])
    return True


def send_pending(limit=50):
    """Used by the cron command: retry pending and failed emails under the attempt limit."""
    rows = (
        EmailOutbox.objects.filter(
            Q(status=EmailOutbox.Status.PENDING)
            | Q(status=EmailOutbox.Status.FAILED, attempts__lt=settings.EMAIL_MAX_ATTEMPTS)
        )
        .order_by("created_at")
        .values_list("pk", flat=True)[:limit]
    )
    sent = failed = 0
    for pk in list(rows):
        if send_one(pk):
            sent += 1
        else:
            failed += 1
    return sent, failed
