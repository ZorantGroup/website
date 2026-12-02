from django.conf import settings
from django.contrib import admin
from django.urls import include, path

from accounts.views import profile
from core.views import health

api_patterns = [
    path("health", health, name="health"),
    path("auth/", include("accounts.urls")),
    path("profile", profile, name="profile"),
    path("", include("careers.urls")),
    path("", include("quotes.urls")),
    path("admin/hrms/", include("hrms.urls")),
    path("django-admin/", admin.site.urls),
]

urlpatterns = [path(settings.API_PREFIX, include(api_patterns))]

handler404 = "core.views.not_found"
handler500 = "core.views.server_error"

admin.site.site_header = "Zorant data admin"
admin.site.site_title = "Zorant admin"
