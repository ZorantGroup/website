from django.urls import path

from . import views

urlpatterns = [
    path("me", views.me, name="auth-me"),
    path("signup", views.signup, name="auth-signup"),
    path("verify-email", views.verify_email, name="auth-verify-email"),
    path("resend-code", views.resend_code, name="auth-resend-code"),
    path("login", views.login_view, name="auth-login"),
    path("logout", views.logout_view, name="auth-logout"),
    path("password/forgot", views.password_forgot, name="auth-password-forgot"),
    path("password/reset", views.password_reset, name="auth-password-reset"),
    path("profile", views.profile, name="auth-profile"),
]
