from datetime import datetime, time, timedelta

from django.contrib.auth import get_user_model
from django.db.models import Count, Prefetch, Q
from django.http import Http404
from django.utils import timezone

from core.http import STAFF_ROLES, ApiError, api, ok, read_json
from core.throttle import DAY, hit

from careers.models import Application, Job

from . import services
from .models import Quote, QuoteActivity, QuoteNote, QuoteReply
from .serializers import admin_quote_json, client_quote_json, quote_summary_json

User = get_user_model()


def _admin_queryset():
    return Quote.objects.select_related("user").prefetch_related(
        Prefetch("replies", queryset=QuoteReply.objects.order_by("created_at")),
        Prefetch("notes", queryset=QuoteNote.objects.order_by("created_at")),
        Prefetch("activity", queryset=QuoteActivity.objects.order_by("created_at")),
    )


def _get_admin_quote(public_id):
    try:
        return _admin_queryset().get(public_id=public_id)
    except Quote.DoesNotExist:
        raise Http404 from None


def _local_day_start(value):
    """'YYYY-MM-DD' -> aware datetime at local midnight. Avoids __date lookups,
    which need MySQL's time zone tables (often missing on shared hosting)."""
    try:
        day = datetime.strptime(value, "%Y-%m-%d").date()
    except (TypeError, ValueError):
        raise ApiError("Dates must look like YYYY-MM-DD.") from None
    return timezone.make_aware(datetime.combine(day, time.min))


# ------------------------------------------------------------------ client


@api(["POST"], auth="user")
def quotes_collection(request):
    hit("quote-user", request.user.pk, 10, DAY)
    quote = services.create_quote(request.user, read_json(request))
    return ok(client_quote_json(quote), status=201)


@api(["GET"], auth="user")
def my_quotes(request):
    quotes = (
        Quote.objects.filter(user=request.user)
        .prefetch_related(Prefetch("replies", queryset=QuoteReply.objects.order_by("created_at")))
        .order_by("-created_at")
    )
    return [client_quote_json(q) for q in quotes]


# ------------------------------------------------------------------ admin


@api(["GET"], auth="staff")
def admin_quotes(request):
    params = request.GET
    qs = _admin_queryset()
    status = params.get("status", "").strip()
    if status:
        code = Quote.label_to_status().get(status, status)
        qs = qs.filter(status=code)
    service = params.get("service", "").strip()
    if service:
        qs = qs.filter(service=service)
    if params.get("from"):
        qs = qs.filter(created_at__gte=_local_day_start(params["from"]))
    if params.get("to"):
        qs = qs.filter(created_at__lt=_local_day_start(params["to"]) + timedelta(days=1))
    term = params.get("search", "").strip()
    if term:
        qs = qs.filter(
            Q(public_id__icontains=term)
            | Q(name__icontains=term)
            | Q(email__icontains=term)
            | Q(company__icontains=term)
            | Q(phone__icontains=term)
            | Q(service__icontains=term)
        )
    qs = qs.order_by("created_at" if params.get("sort") == "oldest" else "-created_at")
    return [admin_quote_json(q) for q in qs[:1000]]


@api(["GET"], auth="staff")
def unread_count(request):
    return {"unread": Quote.objects.filter(is_read=False).count()}


@api(["GET", "PATCH"], auth="staff")
def admin_quote_detail(request, public_id):
    quote = _get_admin_quote(public_id)
    if request.method == "PATCH":
        data = read_json(request)
        if "read" in data:
            services.mark_read(quote, request.user, bool(data["read"]))
        if "status" in data:
            services.set_status(quote, request.user, data["status"])
        quote = _get_admin_quote(public_id)
    return admin_quote_json(quote)


@api(["POST"], auth="staff")
def admin_quote_notes(request, public_id):
    quote = _get_admin_quote(public_id)
    services.add_note(quote, request.user, read_json(request))
    return ok(admin_quote_json(_get_admin_quote(public_id)), status=201)


@api(["POST"], auth="staff")
def admin_quote_replies(request, public_id):
    quote = _get_admin_quote(public_id)
    services.add_reply(quote, request.user, read_json(request))
    return ok(admin_quote_json(_get_admin_quote(public_id)), status=201)


@api(["GET"], auth="staff")
def stats(request):
    now = timezone.localtime()
    month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    by_status = {label: 0 for _, label in Quote.Status.choices}
    for row in Quote.objects.values("status").annotate(n=Count("id")):
        by_status[Quote.Status(row["status"]).label] = row["n"]
    by_service = {row["service"]: row["n"] for row in Quote.objects.values("service").annotate(n=Count("id")).order_by("service")}
    latest = _admin_queryset().order_by("-created_at")[:5]
    return {
        "total": Quote.objects.count(),
        "unread": Quote.objects.filter(is_read=False).count(),
        "thisMonth": Quote.objects.filter(created_at__gte=month_start).count(),
        "byStatus": by_status,
        "byService": by_service,
        "clients": User.objects.exclude(role__in=STAFF_ROLES).count(),
        "latest": [admin_quote_json(q) for q in latest],
        "publishedCareers": Job.objects.filter(published=True).count(),
        "totalApplicants": Application.objects.count(),
    }


@api(["GET"], auth="staff")
def clients(request):
    """Registered clients merged with everyone who has sent a quote, keyed by email."""
    by_email = {}
    for user in User.objects.exclude(role__in=STAFF_ROLES).order_by("created_at"):
        by_email[user.email] = {
            "name": user.name,
            "email": user.email,
            "phone": user.phone,
            "company": "",
            "registered": True,
            "joinedAt": user.created_at.isoformat(),
            "quotes": [],
        }
    for quote in Quote.objects.select_related("user").order_by("created_at"):
        key = (quote.user.email if quote.user_id else quote.email).lower()
        client = by_email.get(key)
        if client is None:
            client = by_email[key] = {
                "name": quote.name,
                "email": key,
                "phone": "",
                "company": "",
                "registered": False,
                "joinedAt": quote.created_at.isoformat(),
                "quotes": [],
            }
        client["phone"] = client["phone"] or quote.phone
        client["company"] = client["company"] or quote.company
        client["quotes"].append(quote_summary_json(quote))
    result = []
    for client in by_email.values():
        client["quoteCount"] = len(client["quotes"])
        client["lastQuoteAt"] = max((q["createdAt"] for q in client["quotes"]), default="")
        result.append(client)
    result.sort(key=lambda c: c["lastQuoteAt"] or c["joinedAt"], reverse=True)
    return result
