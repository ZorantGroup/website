"""Careers: published jobs (public), applications with private resumes, and admin management.

Field names match frontend/src/lib/careersApi.js. Jobs and applications are
addressed by public ids ("job_…", "app_…"), never database ids.
"""

import re
from datetime import datetime

from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.db import IntegrityError, transaction
from django.db.models import Count, Q
from django.http import FileResponse, Http404
from django.utils import timezone

from core import audit
from core.http import ApiError, ValidationFailed, api, clean_choice, clean_text, ok, read_json
from core.throttle import DAY, HOUR, client_ip, hit
from notifications.services import queue_email

from . import storage
from .models import Application, ApplicationMessage, Job, new_id

PHONE_RE = re.compile(r"^\+?[\d\s()-]+$")


def _iso(value):
    return value.isoformat() if value else None


# ------------------------------------------------------------------ JSON shapes


def job_json(job, admin=False):
    data = {
        "id": job.public_id,
        "title": job.title,
        "type": job.type,
        "experience": job.experience,
        "location": job.location,
        "salary": job.salary,
        "summary": job.summary,
        "published": job.published,
        "createdAt": _iso(job.created_at),
        "updatedAt": _iso(job.updated_at),
    }
    if admin:
        data["applicantCount"] = getattr(job, "applicant_count", None)
        if data["applicantCount"] is None:
            data["applicantCount"] = job.applications.count()
    return data


def application_json(app, admin=False):
    data = {
        "id": app.public_id,
        "jobId": app.job.public_id,
        "roleId": app.job.public_id,  # older frontend name for jobId
        "roleTitle": app.job.title,
        "name": app.name,
        "phone": app.phone,
        "email": app.email,
        "address": app.address,
        "resumeName": app.resume_name,
        "status": app.status,
        "submittedAt": _iso(app.submitted_at),
        "updatedAt": _iso(app.updated_at),
    }
    if admin:
        data.update(
            {
                "resumeUrl": f"/api/admin/careers/applications/{app.public_id}/resume",
                "resumeSize": app.resume_size,
                "resumeType": app.resume_type,
                "interview": {
                    "date": app.interview_date.isoformat() if app.interview_date else "",
                    "time": app.interview_time.strftime("%H:%M") if app.interview_time else "",
                    "place": app.interview_place,
                    "interviewer": app.interviewer,
                },
                "messages": [
                    {
                        "text": m.text,
                        "by": m.author_name,
                        "at": _iso(m.created_at),
                        "emailStatus": m.email.status if m.email_id else "not sent",
                    }
                    for m in app.messages.all()
                ],
            }
        )
    return data


# ------------------------------------------------------------------ helpers


def _get_job(public_id, published_only=False):
    qs = Job.objects.filter(public_id=public_id)
    if published_only:
        qs = qs.filter(published=True)
    job = qs.first()
    if job is None:
        raise Http404
    return job


def _get_application(public_id):
    app = (
        Application.objects.select_related("job")
        .prefetch_related("messages__email")
        .filter(public_id=public_id)
        .first()
    )
    if app is None:
        raise Http404
    return app


def _admin_jobs():
    return Job.objects.annotate(applicant_count=Count("applications"))


def _validate_job(data):
    errors = {}
    cleaned = {
        "title": clean_text(data, "title", "a role title", required=True, max_length=120, errors=errors),
        "type": clean_text(data, "type", "an employment type", max_length=40, errors=errors),
        "experience": clean_text(data, "experience", "the experience", max_length=60, errors=errors),
        "location": clean_text(data, "location", "a location", max_length=120, errors=errors),
        "salary": clean_text(data, "salary", "the salary", max_length=60, errors=errors),
        "summary": clean_text(data, "summary", "a summary", max_length=4000, errors=errors),
        "published": bool(data.get("published", False)),
    }
    if errors:
        raise ValidationFailed(errors)
    return cleaned


# ------------------------------------------------------------------ public


@api(["GET"])
def public_jobs(request):
    return [job_json(j) for j in Job.objects.filter(published=True)]


@api(["GET"])
def public_job(request, job_id):
    return job_json(_get_job(job_id, published_only=True))


@api(["POST"], auth="user")
def apply(request, job_id):
    """multipart/form-data: name, phone, email, address, resume (PDF/DOC/DOCX, max 5 MB)."""
    job = _get_job(job_id, published_only=True)
    hit("apply-user", request.user.pk, 5, DAY)
    hit("apply-ip", client_ip(request), 20, HOUR)
    data = request.POST
    errors = {}
    name = clean_text(data, "name", "your name", required=True, max_length=120, errors=errors)
    phone = clean_text(data, "phone", "your phone number", required=True, max_length=30, errors=errors)
    email = clean_text(data, "email", "your email address", required=True, max_length=255, errors=errors).lower()
    address = clean_text(data, "address", "your address", required=True, max_length=255, errors=errors)
    if email and "email" not in errors:
        try:
            validate_email(email)
        except ValidationError:
            errors["email"] = "Please enter a valid email address."
    if phone and "phone" not in errors:
        digits = len(re.sub(r"\D", "", phone))
        if not PHONE_RE.match(phone) or not 7 <= digits <= 15:
            errors["phone"] = "Please enter a valid phone number."
    if errors:
        raise ValidationFailed(errors)
    if Application.objects.filter(job=job, user=request.user).exclude(status=Application.Status.REJECTED).exists():
        raise ApiError("You have already applied for this role. We'll be in touch.", 409)
    ext, resume_name = storage.validate(request.FILES.get("resume"))
    rel = storage.save(request.FILES["resume"], ext)
    try:
        with transaction.atomic():
            app = Application.objects.create(
                public_id=new_id("app_"), job=job, user=request.user, name=name, phone=phone, email=email,
                address=address, resume_name=resume_name, resume_path=rel,
                resume_size=request.FILES["resume"].size, resume_type=ext,
            )
            ctx = {"name": name, "job_title": job.title}
            queue_email(email, f"We received your application: {job.title}", "application_received", ctx)
            queue_email(
                settings.CAREERS_NOTIFY_EMAIL,
                f"New application: {job.title} — {name}",
                "application_new_team",
                {**ctx, "email": email, "phone": phone, "address": address, "app_id": app.public_id, "job_id": job.public_id},
            )
            audit.record(request, "application_submit", app)
    except Exception:
        storage.delete(rel)  # don't leave an orphan file behind
        raise
    return ok(application_json(app), status=201)


@api(["GET"], auth="user")
def my_applications(request):
    apps = Application.objects.select_related("job").filter(user=request.user)
    return [application_json(a) for a in apps]


# ------------------------------------------------------------------ admin: jobs


@api(["GET", "POST"], auth="staff")
def admin_jobs(request):
    if request.method == "POST":
        cleaned = _validate_job(read_json(request))
        for _ in range(5):
            try:
                with transaction.atomic():
                    job = Job.objects.create(public_id=new_id("job_"), created_by=request.user, **cleaned)
                    audit.record(request, "job_create", job, changes={"published": job.published})
                break
            except IntegrityError:
                continue
        else:
            raise ApiError("Couldn't create the job. Please try again.", 500)
        return ok(job_json(job, admin=True), status=201)
    return [job_json(j, admin=True) for j in _admin_jobs()]


@api(["GET", "PATCH", "DELETE"], auth="staff")
def admin_job(request, job_id):
    job = _get_job(job_id)
    if request.method == "GET":
        return job_json(job, admin=True)
    if request.method == "DELETE":
        job.deleted_at = timezone.now()
        job.published = False
        job.save(update_fields=["deleted_at", "published", "updated_at"])
        audit.record(request, "job_delete", job)
        return {"ok": True}
    before = job_json(job)
    data = {**before, **{k: v for k, v in read_json(request).items() if k != "id"}}
    for field, value in _validate_job(data).items():
        setattr(job, field, value)
    job.save()
    audit.record(request, "job_update", job, changes={"published": job.published})
    return job_json(job, admin=True)


# ------------------------------------------------------------------ admin: applications


@api(["GET"], auth="staff")
def admin_applications(request, job_id=None):
    qs = Application.objects.select_related("job").prefetch_related("messages__email")
    job_filter = job_id or request.GET.get("job", "").strip()
    if job_filter:
        qs = qs.filter(job__public_id=job_filter)
    status = request.GET.get("status", "").strip()
    if status:
        qs = qs.filter(status=status)
    term = request.GET.get("search", "").strip()
    if term:
        qs = qs.filter(Q(name__icontains=term) | Q(email__icontains=term) | Q(phone__icontains=term))
    return [application_json(a, admin=True) for a in qs[:1000]]


def _parse_interview(data, app, errors):
    interview = data.get("interview")
    if interview is None:
        return
    if not isinstance(interview, dict):
        errors["interview"] = "Interview details are not valid."
        return
    date_s = str(interview.get("date") or "").strip()
    time_s = str(interview.get("time") or "").strip()
    try:
        app.interview_date = datetime.strptime(date_s, "%Y-%m-%d").date() if date_s else None
    except ValueError:
        errors["interview.date"] = "Interview date must look like YYYY-MM-DD."
    try:
        app.interview_time = datetime.strptime(time_s[:5], "%H:%M").time() if time_s else None
    except ValueError:
        errors["interview.time"] = "Interview time must look like HH:MM."
    app.interview_place = clean_text(interview, "place", "a meeting place", max_length=255, errors=errors)
    app.interviewer = clean_text(interview, "interviewer", "an interviewer", max_length=120, errors=errors)


@api(["GET", "PATCH"], auth="staff")
def admin_application(request, app_id):
    """PATCH saves status and interview details only. It never emails the applicant."""
    app = _get_application(app_id)
    if request.method == "GET":
        return application_json(app, admin=True)
    data = read_json(request)
    errors = {}
    if "status" in data:
        app.status = clean_choice(data, "status", "a status", Application.Status.values, errors=errors)
    _parse_interview(data, app, errors)
    if errors:
        raise ValidationFailed(errors)
    app.save()
    audit.record(request, "application_update", app, changes={"status": app.status})
    return application_json(_get_application(app_id), admin=True)


@api(["POST"], auth="staff")
def admin_application_message(request, app_id):
    """Explicit admin action: save the message and email it to the applicant."""
    app = _get_application(app_id)
    data = read_json(request)
    errors = {}
    text = clean_text(data, "text", "a message", required=True, max_length=5000, errors=errors)
    if errors:
        raise ValidationFailed(errors)
    interview = None
    if app.interview_date or app.interview_place:
        interview = {
            "date": app.interview_date.strftime("%d %b %Y") if app.interview_date else "",
            "time": app.interview_time.strftime("%I:%M %p") if app.interview_time else "",
            "place": app.interview_place,
            "interviewer": app.interviewer,
        }
    with transaction.atomic():
        outbox = queue_email(
            app.email,
            f"Update on your application: {app.job.title}",
            "applicant_message",
            {"name": app.name, "job_title": app.job.title, "status": app.status, "message": text, "interview": interview},
        )
        ApplicationMessage.objects.create(
            application=app, author=request.user, author_name=request.user.name, text=text, email=outbox,
        )
        app.save(update_fields=["updated_at"])
        audit.record(request, "application_message", app)
    return ok(application_json(_get_application(app_id), admin=True), status=201)


@api(["GET"], auth="staff")
def admin_application_resume(request, app_id):
    app = _get_application(app_id)
    try:
        fh = storage.open_file(app.resume_path)
    except FileNotFoundError:
        raise ApiError("The resume file is missing on the server.", 404) from None
    audit.record(request, "resume_view", app)
    inline = request.GET.get("inline") == "1" and app.resume_type == "pdf"
    response = FileResponse(
        fh, as_attachment=not inline, filename=app.resume_name,
        content_type=storage.ALLOWED[app.resume_type][0],
    )
    response["X-Content-Type-Options"] = "nosniff"
    response["Cache-Control"] = "private, no-store"
    return response
