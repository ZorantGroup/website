from django.urls import path

from . import views

urlpatterns = [
    path("overview", views.overview, name="hrms-overview"),
    path("employees", views.employees, name="hrms-employees"),
    path("employees/<str:code>", views.employee_detail, name="hrms-employee"),
    path("attendance", views.attendance, name="hrms-attendance"),
    path("attendance/<str:pk>", views.attendance_detail, name="hrms-attendance-detail"),
    path("leaves", views.leaves, name="hrms-leaves"),
    path("leaves/<str:pk>", views.leave_detail, name="hrms-leave"),
    path("salaries", views.salaries, name="hrms-salaries"),
    path("salaries/<str:pk>", views.salary_detail, name="hrms-salary"),
]
