"""Business rules for quotes. Every change appends an activity row and updates `updated_at`."""

import re

from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.db import IntegrityError, transaction

from core.http import ApiError, ValidationFailed, clean_choice, clean_text
from notifications.services import queue_email

from .models import BUDGETS, SERVICES, Quote, QuoteActivity, QuoteNote, QuoteReply, new_public_id

PHONE_RE = re.compile(r"^\+?[\d\s()-]+$")
# Status changes worth an email to the client.
NOTIFY_STATUSES = {Quote.Status.QUOTE_SENT, Quote.Status.ACCEPTED, Quote.Status.REJECTED, Quote.Status.CLOSED}
MAX_TEXT = 5000


def validate_quote_input(data):
    errors = {}
    cleaned = {
        "name": clean_text(data, "name", "your name", required=True, max_length=120, errors=errors),
        "phone": clean_text(data, "phone", "your phone number", required=True, max_length=30, errors=errors),
        "company": clean_text(data, "company", "your company", max_length=160, errors=errors),
        "description": clean_text(
            data, "description", "a short project description", required=True, max_length=MAX_TEXT, errors=errors
        ),
        "service": clean_choice(data, "service", "a service", SERVICES, errors=errors),
        "budget": clean_choice(data, "budget", "budget", BUDGETS, required=False, errors=errors),
    }
    email = clean_text(data, "email", "your email address", required=True, max_length=255, errors=errors).lower()
    if email and "email" not in errors:
        try:
            validate_email(email)
        except ValidationError:
            errors["email"] = "Please enter a valid email address."
    cleaned["email"] = email
    phone = cleaned["phone"]
    if phone and "phone" not in errors:
        digits = len(re.sub(r"\D", "", phone))
        if not PHONE_RE.match(phone) or not 7 <= digits <= 15:
            errors["phone"] = "Please enter a valid phone number."
    if errors:
        raise ValidationFailed(errors)
    return cleaned


def _log(quote, actor, type_, text):
    QuoteActivity.objects.create(
        quote=quote, actor=actor, actor_name=getattr(actor, "name", "") or "System", type=type_, text=text[:255]
    )


def _touch(quote):
    # Bumps updated_at (auto_now) without rewriting other columns.
    quote.save(update_fields=["updated_at"])


def _email_context(quote, **extra):
    return {"name": quote.name, "quote_id": quote.public_id, "service": quote.service, **extra}


def create_quote(user, data):
    cleaned = validate_quote_input(data)
    for _ in range(5):
        try:
            with transaction.atomic():
                quote = Quote(user=user, public_id=new_public_id(), **cleaned)
                quote.save()
                _log(quote, user, QuoteActivity.Type.CREATED, "Quote request submitted")
                queue_email(
                    settings.QUOTE_NOTIFY_EMAIL,
                    f"New quote request {quote.public_id}: {quote.service}",
                    "quote_new_team",
                    _email_context(
                        quote,
                        email=quote.email,
                        phone=quote.phone,
                        company=quote.company,
                        budget=quote.budget,
                        description=quote.description,
                    ),
                )
                queue_email(
                    quote.email,
                    f"We received your quote request {quote.public_id}",
                    "quote_received",
                    _email_context(quote),
                )
            return quote
        except IntegrityError:
            continue  # public_id collision; try another
    raise ApiError("Couldn't save your request. Please try again.", 500)


def mark_read(quote, actor, read=True):
    if quote.is_read != read:
        quote.is_read = read
        quote.save(update_fields=["is_read"])  # reading is not an "update" for the client
    return quote


def set_status(quote, actor, label):
    code = Quote.label_to_status().get(label) or (label if label in Quote.Status.values else None)
    if code is None:
        raise ValidationFailed({"status": "Unknown status."})
    if quote.status == code:
        return quote
    with transaction.atomic():
        quote.status = code
        quote.save(update_fields=["status", "updated_at"])
        _log(quote, actor, QuoteActivity.Type.STATUS, f"Status changed to {quote.get_status_display()}")
        if code in NOTIFY_STATUSES:
            queue_email(
                quote.email,
                f"Your quote request {quote.public_id} is now {quote.get_status_display()}",
                "quote_status",
                _email_context(quote, status=quote.get_status_display()),
            )
    return quote


def _clean_body(data, label):
    errors = {}
    text = clean_text(data, "text", label, required=True, max_length=MAX_TEXT, errors=errors)
    if errors:
        raise ValidationFailed(errors)
    return text


def add_note(quote, actor, data):
    text = _clean_body(data, "a note")
    with transaction.atomic():
        QuoteNote.objects.create(quote=quote, author=actor, author_name=actor.name, text=text)
        _log(quote, actor, QuoteActivity.Type.NOTE, "Added an internal note")
        _touch(quote)
    return quote


def add_reply(quote, actor, data):
    text = _clean_body(data, "a reply")
    with transaction.atomic():
        QuoteReply.objects.create(quote=quote, author=actor, author_name=actor.name, text=text)
        _log(quote, actor, QuoteActivity.Type.REPLY, "Replied to the client")
        _touch(quote)
        queue_email(
            quote.email,
            f"Reply to your quote request {quote.public_id}",
            "quote_reply",
            _email_context(quote, reply_text=text),
        )
    return quote
