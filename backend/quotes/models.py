import secrets
import string

from django.conf import settings
from django.db import models

# Must match the service titles in frontend/src/data/content.js.
SERVICES = [
    "ERP Solutions",
    "E-commerce Solutions",
    "School Management Systems",
    "Digital Marketing",
    "Web Design & Development",
    "Hosting Services",
]

# Must match the budget options in frontend/src/components/GetQuotePage.jsx.
BUDGETS = [
    "Not decided yet",
    "Under ₹50,000",
    "₹50,000–₹1,00,000",
    "₹1,00,000–₹3,00,000",
    "Above ₹3,00,000",
]

ID_ALPHABET = string.ascii_uppercase + string.digits


def new_public_id():
    return "ZQ-" + "".join(secrets.choice(ID_ALPHABET) for _ in range(6))


class Quote(models.Model):
    class Status(models.TextChoices):
        # Stored code -> label the frontend shows (STATUSES in adminApi.js).
        NEW = "NEW", "New"
        IN_REVIEW = "IN_REVIEW", "In Review"
        QUOTE_SENT = "QUOTE_SENT", "Quote Sent"
        ACCEPTED = "ACCEPTED", "Accepted"
        REJECTED = "REJECTED", "Rejected"
        CLOSED = "CLOSED", "Closed"

    public_id = models.CharField(max_length=12, unique=True, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="quotes")
    name = models.CharField(max_length=120)
    email = models.EmailField(max_length=255)
    phone = models.CharField(max_length=30)
    company = models.CharField(max_length=160, blank=True)
    service = models.CharField(max_length=60)
    budget = models.CharField(max_length=60, blank=True)
    description = models.TextField()
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.NEW)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "quotes"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["status", "created_at"]),
            models.Index(fields=["user", "created_at"]),
            models.Index(fields=["is_read"]),
        ]

    def __str__(self):
        return f"{self.public_id} {self.service} ({self.name})"

    @classmethod
    def label_to_status(cls):
        return {label: value for value, label in cls.Status.choices}


class QuoteReply(models.Model):
    """Visible to the client on My Quotes."""

    quote = models.ForeignKey(Quote, on_delete=models.CASCADE, related_name="replies")
    author = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL, related_name="+")
    author_name = models.CharField(max_length=120)
    text = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "quote_replies"
        ordering = ["created_at"]


class QuoteNote(models.Model):
    """Internal to staff. Lives in its own table so no client query can reach it."""

    quote = models.ForeignKey(Quote, on_delete=models.CASCADE, related_name="notes")
    author = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL, related_name="+")
    author_name = models.CharField(max_length=120)
    text = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "quote_notes"
        ordering = ["created_at"]


class QuoteActivity(models.Model):
    class Type(models.TextChoices):
        CREATED = "created", "Created"
        STATUS = "status", "Status"
        NOTE = "note", "Note"
        REPLY = "reply", "Reply"

    quote = models.ForeignKey(Quote, on_delete=models.CASCADE, related_name="activity")
    actor = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL, related_name="+")
    actor_name = models.CharField(max_length=120)
    type = models.CharField(max_length=12, choices=Type.choices)
    text = models.CharField(max_length=255)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "quote_activity"
        ordering = ["created_at"]
