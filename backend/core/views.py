from django.db import connection

from .http import api, error_response


@api(["GET"])
def health(request):
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
        database = "ok"
    except Exception:  # noqa: BLE001
        database = "error"
    return {"status": "ok" if database == "ok" else "degraded", "database": database}


def csrf_failure(request, reason=""):
    return error_response("Your session security token is missing or out of date. Please refresh the page and try again.", 403)


def not_found(request, exception=None):
    return error_response("Not found.", 404)


def server_error(request):
    return error_response("Something went wrong on our side. Please try again.", 500)
