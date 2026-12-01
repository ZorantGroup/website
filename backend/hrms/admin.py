from django.contrib import admin

from .models import Attendance, Employee, LeaveRequest, SalaryRecord


@admin.register(Employee)
class EmployeeAdmin(admin.ModelAdmin):
    list_display = ("code", "name", "email", "department", "designation", "status")
    list_filter = ("status", "department")
    search_fields = ("code", "name", "email")

    def get_queryset(self, request):
        return Employee.all_objects.all()


@admin.register(Attendance)
class AttendanceAdmin(admin.ModelAdmin):
    list_display = ("date", "employee", "status")
    list_filter = ("status", "date")


@admin.register(LeaveRequest)
class LeaveAdmin(admin.ModelAdmin):
    list_display = ("employee", "type", "start_date", "end_date", "status")
    list_filter = ("status", "type")


@admin.register(SalaryRecord)
class SalaryAdmin(admin.ModelAdmin):
    list_display = ("month", "employee", "amount", "status", "payment_date")
    list_filter = ("status", "month")
