"""Small helpers that give every endpoint the same JSON shape.

Success: the resource itself (an object or a list).
Failure: {"error": {"message": "...", "fields": {...}}} with a matching status.
The frontend turns `error.message` into the text it shows.
"""

import functools
import json
import logging

from django.http import Http404, JsonResponse

logger = logging.getLogger("zorant")

ROLE_CLIENT = "client"
ROLE_ADMIN = "admin"
ROLE_HR_ADMIN = "hr_admin"
STAFF_ROLES = {ROLE_ADMIN, ROLE_HR_ADMIN}


class ApiError(Exception):
    def __init__(self, message, status=400, fields=None, code=None):
        super().__init__(message)
        self.message = message
        self.status = status
        self.fields = fields or {}
        self.code = code


class ValidationFailed(ApiError):
    def __init__(self, fields, message="Please check the highlighted fields."):
        # Show the first field problem as the main message, so pages that only
        # display `error.message` still tell the user what to fix.
        if fields:
            message = next(iter(fields.values()))
        super().__init__(message, status=400, fields=fields)


def error_response(message, status=400, fields=None, code=None):
    error = {"message": message, "fields": fields or {}}
    if code:
        error["code"] = code  # machine-readable, e.g. "email_not_verified"
    return JsonResponse({"error": error}, status=status)


def ok(data, status=200):
    return JsonResponse(data, status=status, safe=False)


def read_json(request):
    if not request.body:
        return {}
    try:
        data = json.loads(request.body.decode("utf-8"))
    except (ValueError, UnicodeDecodeError):
        raise ApiError("The request body must be valid JSON.") from None
    if not isinstance(data, dict):
        raise ApiError("The request body must be a JSON object.")
    return data


def is_staff_role(user):
    return bool(user and user.is_authenticated and user.is_active and user.role in STAFF_ROLES)


def is_hr_admin(user):
    return bool(user and user.is_authenticated and user.is_active and user.role == ROLE_HR_ADMIN)


def api(methods, auth=None):
    """Decorator for JSON endpoints.

    methods: allowed HTTP methods, e.g. ("GET", "POST").
    auth: None (anyone), "user" (logged in), "staff" (admin or hr_admin), "hr" (hr_admin).
    The view may return a dict/list (sent as 200 JSON) or an HttpResponse.
    """

    allowed = {m.upper() for m in methods}

    def decorator(view):
        @functools.wraps(view)
        def wrapper(request, *args, **kwargs):
            if request.method not in allowed:
                response = error_response("Method not allowed.", 405)
                response["Allow"] = ", ".join(sorted(allowed))
                return response
            user = request.user
            if auth and not user.is_authenticated:
                return error_response("Please log in to continue.", 401)
            if auth == "staff" and not is_staff_role(user):
                return error_response("You do not have permission to do this.", 403)
            if auth == "hr" and not is_hr_admin(user):
                return error_response("Only HR administrators can access salary records.", 403)
            try:
                result = view(request, *args, **kwargs)
            except ApiError as exc:
                return error_response(exc.message, exc.status, exc.fields, exc.code)
            except Http404:
                return error_response("Not found.", 404)
            except Exception:  # noqa: BLE001 - last line of defence, logged below
                logger.exception("Unhandled error in %s %s", request.method, request.path)
                return error_response("Something went wrong on our side. Please try again.", 500)
            if isinstance(result, (dict, list)):
                return ok(result)
            return result

        return wrapper

    return decorator


# ------------------------------------------------------------------ validation


def clean_text(data, name, label, *, required=False, max_length=255, min_length=0, errors):
    value = data.get(name, "")
    if value is None:
        value = ""
    if not isinstance(value, str):
        value = str(value)
    value = value.strip()
    if required and not value:
        errors[name] = f"Please enter {label}."
    elif value and len(value) < min_length:
        errors[name] = f"{label[0].upper()}{label[1:]} must be at least {min_length} characters."
    elif len(value) > max_length:
        errors[name] = f"{label[0].upper()}{label[1:]} must be at most {max_length} characters."
    return value


def clean_choice(data, name, label, choices, *, required=True, default="", errors):
    value = data.get(name, default)
    value = value.strip() if isinstance(value, str) else value
    if value in (None, ""):
        if required:
            errors[name] = f"Please choose {label}."
        return default
    if value not in choices:
        errors[name] = f"Unknown {label}."
    return value
