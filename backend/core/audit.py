from .models import AuditLog
from .throttle import client_ip


def record(request, action, obj=None, *, object_type="", object_id="", changes=None, actor=None):
    """Write one audit row. Never stores passwords or tokens: callers pass only safe fields."""
    if obj is not None:
        object_type = object_type or obj.__class__.__name__
        object_id = object_id or str(getattr(obj, "code", None) or getattr(obj, "public_id", None) or obj.pk)
    user = actor if actor is not None else getattr(request, "user", None)
    AuditLog.objects.create(
        actor=user if user is not None and getattr(user, "is_authenticated", False) else None,
        action=action,
        object_type=object_type,
        object_id=str(object_id),
        changes=changes or {},
        ip=client_ip(request) if request is not None else "",
    )
