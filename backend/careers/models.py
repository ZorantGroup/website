import secrets
import string

from django.conf import settings
from django.db import models

ID_ALPHABET = string.ascii_lowercase + string.digits


def new_id(prefix):
    return prefix + "".join(secrets.choice(ID_ALPHABET) for _ in range(10))


class ActiveJobManager(models.Manager):
    def get_queryset(self):
        return super().get_queryset().filter(deleted_at__isnull=True)


class Job(models.Model):
    """A career opportunity. Drafts (published=False) never appear on public endpoints."""

    public_id = models.CharField(max_length=20, unique=True, editable=False)
    title = models.CharField(max_length=120)
    type = models.CharField(max_length=40, blank=True)
    experience = models.CharField(max_length=60, blank=True)
    location = models.CharField(max_length=120, blank=True)
    salary = models.CharField(max_length=60, blank=True)
    summary = models.TextField(blank=True)
    published = models.BooleanField(default=False, db_index=True)
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="+")
    deleted_at = models.DateTimeField(null=True, blank=True)  # soft delete keeps applications
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = ActiveJobManager()
    all_objects = models.Manager()

    class Meta:
        db_table = "career_jobs"
        ordering = ["-created_at"]
        base_manager_name = "all_objects"

    def __str__(self):
        return f"{self.title} ({'published' if self.published else 'draft'})"


class Application(models.Model):
    class Status(models.TextChoices):
        NEW = "New", "New"
        SHORTLISTED = "Shortlisted", "Shortlisted"
        INTERVIEW = "Interview scheduled", "Interview scheduled"
        SELECTED = "Selected", "Selected"
        REJECTED = "Rejected", "Rejected"

    public_id = models.CharField(max_length=20, unique=True, editable=False)
    job = models.ForeignKey(Job, on_delete=models.CASCADE, related_name="applications")
    user = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="career_applications")
    name = models.CharField(max_length=120)
    phone = models.CharField(max_length=30)
    email = models.EmailField(max_length=255, db_index=True)
    address = models.CharField(max_length=255)
    resume_name = models.CharField(max_length=255)  # original file name, for display only
    resume_path = models.CharField(max_length=255)  # relative to PRIVATE_UPLOAD_ROOT; never public
    resume_size = models.PositiveIntegerField(default=0)
    resume_type = models.CharField(max_length=10)  # pdf, doc or docx
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.NEW, db_index=True)
    interview_date = models.DateField(null=True, blank=True)
    interview_time = models.TimeField(null=True, blank=True)
    interview_place = models.CharField(max_length=255, blank=True)
    interviewer = models.CharField(max_length=120, blank=True)
    submitted_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "career_applications"
        ordering = ["-submitted_at"]

    def __str__(self):
        return f"{self.name} → {self.job.title}"


class ApplicationMessage(models.Model):
    """An update an admin explicitly sent to the applicant (also emailed)."""

    application = models.ForeignKey(Application, on_delete=models.CASCADE, related_name="messages")
    author = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL, related_name="+")
    author_name = models.CharField(max_length=120)
    text = models.TextField()
    email = models.ForeignKey("notifications.EmailOutbox", null=True, blank=True, on_delete=models.SET_NULL, related_name="+")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "career_application_messages"
        ordering = ["created_at"]
