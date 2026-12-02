from django.urls import path

from . import views

urlpatterns = [
    # public
    path("careers", views.public_jobs, name="careers"),
    path("careers/<str:job_id>", views.public_job, name="career"),
    path("careers/<str:job_id>/applications", views.apply, name="career-apply"),
    path("applications/mine", views.my_applications, name="applications-mine"),
    # admin ("applications" routes come before "<job_id>")
    path("admin/careers", views.admin_jobs, name="admin-careers"),
    path("admin/careers/applications", views.admin_applications, name="admin-applications"),
    path("admin/careers/applications/<str:app_id>", views.admin_application, name="admin-application"),
    path("admin/careers/applications/<str:app_id>/messages", views.admin_application_message, name="admin-application-message"),
    path("admin/careers/applications/<str:app_id>/resume", views.admin_application_resume, name="admin-application-resume"),
    path("admin/careers/<str:job_id>", views.admin_job, name="admin-career"),
    path("admin/careers/<str:job_id>/applications", views.admin_applications, name="admin-career-applications"),
]
