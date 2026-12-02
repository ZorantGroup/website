"""Fixed-window rate limits stored in Django's cache (the database cache in production)."""

import hashlib
import time

from django.conf import settings
from django.core.cache import cache

from .http import ApiError


def client_ip(request):
    if getattr(settings, "TRUST_X_FORWARDED_FOR", False):
        forwarded = request.META.get("HTTP_X_FORWARDED_FOR", "")
        if forwarded:
            return forwarded.split(",")[0].strip()
    return request.META.get("REMOTE_ADDR", "unknown")


def hit(scope, key, limit, window_seconds):
    """Count one attempt; raise a 429 ApiError once `limit` is passed in the window."""
    window = int(time.time() // window_seconds)
    digest = hashlib.sha256(f"{scope}:{key}".encode()).hexdigest()[:32]
    cache_key = f"rl:{scope}:{digest}:{window}"
    if cache.add(cache_key, 1, timeout=window_seconds + 5):
        count = 1
    else:
        try:
            count = cache.incr(cache_key)
        except ValueError:  # expired between add and incr
            cache.set(cache_key, 1, timeout=window_seconds + 5)
            count = 1
    if count > limit:
        minutes = max(1, window_seconds // 60)
        raise ApiError(
            f"Too many attempts. Please wait {'a minute' if minutes == 1 else f'up to {minutes} minutes'} and try again.",
            status=429,
        )


MINUTE = 60
HOUR = 60 * 60
DAY = 24 * HOUR
