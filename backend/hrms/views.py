"""HRMS endpoints. Every view needs an admin or hr_admin; salary data needs hr_admin.

Field names match frontend/src/lib/hrmsApi.js: an employee's `id` is its ZE code,
records point at `employeeId`, months are "YYYY-MM", empty dates are "".
"""

import re
from datetime import date, datetime
from decimal import Decimal, InvalidOperation

from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.db import IntegrityError, transaction
from django.db.models import Sum
from django.http import Http404
from django.utils import timezone

from core import audit
from core.http import ApiError, ValidationFailed, api, clean_choice, clean_text, is_hr_admin, ok, read_json

from .models import Attendance, Employee, LeaveRequest, SalaryRecord

MAX_AMOUNT = Decimal("9999999999.99")


# ------------------------------------------------------------------ helpers


def _iso_date(value):
    return value.isoformat() if value else ""


def _money(value):
    if value is None:
        return None
    return int(value) if value == value.to_integral_value() else float(value)


def _parse_date(data, name, label, errors, required=True):
    value = data.get(name)
    if value in (None, ""):
        if required:
            errors[name] = f"Please choose {label}."
        return None
    try:
        return datetime.strptime(str(value)[:10], "%Y-%m-%d").date()
    except ValueError:
        errors[name] = f"{label[0].upper()}{label[1:]} must look like YYYY-MM-DD."
        return None


def _parse_month(data, name, errors):
    value = str(data.get(name) or "")
    if not re.fullmatch(r"\d{4}-\d{2}", value):
        errors[name] = "Month must look like YYYY-MM."
        return None
    year, month = (int(x) for x in value.split("-"))
    if not 1 <= month <= 12:
        errors[name] = "Month must look like YYYY-MM."
        return None
    return date(year, month, 1)


def _parse_amount(data, name, label, errors, required=True):
    value = data.get(name)
    if value in (None, ""):
        if required:
            errors[name] = f"Please enter {label}."
        return None
    try:
        amount = Decimal(str(value)).quantize(Decimal("0.01"))
    except (InvalidOperation, ValueError):
        errors[name] = f"{label[0].upper()}{label[1:]} must be a number."
        return None
    if amount < 0 or amount > MAX_AMOUNT:
        errors[name] = f"{label[0].upper()}{label[1:]} is out of range."
        return None
    return amount


def _employee_for(data, errors):
    code = str(data.get("employeeId") or "").strip()
    if not code:
        errors["employeeId"] = "Please choose an employee."
        return None
    employee = Employee.objects.filter(code=code).first()
    if employee is None:
        errors["employeeId"] = "Unknown employee."
    return employee


def _get(model, pk):
    try:
        return model.objects.select_related("employee").get(pk=int(pk), employee__deleted_at__isnull=True)
    except (ValueError, model.DoesNotExist):
        raise Http404 from None


def _merged(instance_json, data):
    """PATCH sends the whole form; fall back to stored values for anything missing."""
    merged = dict(instance_json)
    merged.update({k: v for k, v in data.items() if k != "id"})
    return merged


def _changed_fields(before, after):
    return sorted(k for k in after if before.get(k) != after.get(k))


# ------------------------------------------------------------------ employees


def employee_json(employee, show_salary):
    return {
        "id": employee.code,
        "name": employee.name,
        "email": employee.email,
        "phone": employee.phone,
        "department": employee.department,
        "designation": employee.designation,
        "joiningDate": _iso_date(employee.joining_date),
        "salary": _money(employee.monthly_salary) if show_salary else None,
        "status": employee.status,
    }


def _next_employee_code():
    numbers = [
        int(m.group(1))
        for code in Employee.all_objects.values_list("code", flat=True)
        if (m := re.fullmatch(r"ZE-(\d+)", code))
    ]
    return f"ZE-{max(numbers, default=1000) + 1}"


def _validate_employee(data, *, hr, instance=None):
    errors = {}
    cleaned = {
        "name": clean_text(data, "name", "a name", required=True, max_length=120, errors=errors),
        "phone": clean_text(data, "phone", "a phone number", max_length=30, errors=errors),
        "department": clean_text(data, "department", "a department", max_length=80, errors=errors),
        "designation": clean_text(data, "designation", "a designation", max_length=80, errors=errors),
        "status": clean_choice(data, "status", "a status", Employee.Status.values, required=False, default="Active", errors=errors),
        "joining_date": _parse_date(data, "joiningDate", "a joining date", errors),
    }
    email = clean_text(data, "email", "an email address", required=True, max_length=255, errors=errors).lower()
    if email and "email" not in errors:
        try:
            validate_email(email)
        except ValidationError:
            errors["email"] = "Please enter a valid email address."
        else:
            clash = Employee.objects.filter(email=email)
            if instance is not None:
                clash = clash.exclude(pk=instance.pk)
            if clash.exists():
                errors["email"] = "Another employee already uses this email."
    cleaned["email"] = email
    # Salary is accepted only from hr_admin; anything an admin sends is ignored,
    # so an admin editing an employee can never change or wipe their pay.
    if hr:
        cleaned["monthly_salary"] = _parse_amount(data, "salary", "a monthly salary", errors, required=False)
    if errors:
        raise ValidationFailed(errors)
    return cleaned


@api(["GET", "POST"], auth="staff")
def employees(request):
    hr = is_hr_admin(request.user)
    if request.method == "POST":
        cleaned = _validate_employee(read_json(request), hr=hr)
        for _ in range(5):
            try:
                with transaction.atomic():
                    employee = Employee.objects.create(code=_next_employee_code(), **cleaned)
                    audit.record(request, "employee_create", employee, changes={"fields": sorted(cleaned)})
                break
            except IntegrityError:
                continue
        else:
            raise ApiError("Couldn't create the employee. Please try again.", 500)
        return ok(employee_json(employee, hr), status=201)

    qs = Employee.objects.all()
    status = request.GET.get("status", "").strip()
    if status:
        qs = qs.filter(status=status)
    term = request.GET.get("search", "").strip().lower()
    rows = [employee_json(e, hr) for e in qs]
    if term:
        rows = [
            r for r in rows
            if any(term in str(r[k]).lower() for k in ("id", "name", "email", "phone", "department", "designation"))
        ]
    return rows


@api(["GET", "PATCH", "DELETE"], auth="staff")
def employee_detail(request, code):
    hr = is_hr_admin(request.user)
    employee = Employee.objects.filter(code=code).first()
    if employee is None:
        raise Http404
    if request.method == "GET":
        return employee_json(employee, hr)
    if request.method == "DELETE":
        employee.deleted_at = timezone.now()
        employee.status = Employee.Status.INACTIVE
        employee.save(update_fields=["deleted_at", "status", "updated_at"])
        audit.record(request, "employee_delete", employee)
        return {"ok": True}
    before = employee_json(employee, True)
    data = _merged(before, read_json(request))
    cleaned = _validate_employee(data, hr=hr, instance=employee)
    for field, value in cleaned.items():
        setattr(employee, field, value)
    employee.save()
    audit.record(request, "employee_update", employee, changes={"fields": _changed_fields(before, employee_json(employee, True))})
    return employee_json(employee, hr)


# ------------------------------------------------------------------ attendance


def attendance_json(record):
    return {"id": record.pk, "employeeId": record.employee.code, "date": _iso_date(record.date), "status": record.status}


def _validate_attendance(data):
    errors = {}
    cleaned = {
        "employee": _employee_for(data, errors),
        "date": _parse_date(data, "date", "a date", errors),
        "status": clean_choice(data, "status", "a status", Attendance.Status.values, required=False, default="Present", errors=errors),
    }
    if errors:
        raise ValidationFailed(errors)
    return cleaned


DUPLICATE_ATTENDANCE = "This employee already has an attendance record for that day."


@api(["GET", "POST"], auth="staff")
def attendance(request):
    if request.method == "POST":
        cleaned = _validate_attendance(read_json(request))
        try:
            with transaction.atomic():
                record = Attendance.objects.create(**cleaned)
                audit.record(request, "attendance_create", record)
        except IntegrityError:
            raise ApiError(DUPLICATE_ATTENDANCE, 409, {"date": DUPLICATE_ATTENDANCE}) from None
        return ok(attendance_json(record), status=201)
    qs = Attendance.objects.select_related("employee").filter(employee__deleted_at__isnull=True)
    errors = {}
    if request.GET.get("date"):
        day = _parse_date(request.GET, "date", "a date", errors)
        if errors:
            raise ValidationFailed(errors)
        qs = qs.filter(date=day)
    if request.GET.get("employee"):
        qs = qs.filter(employee__code=request.GET["employee"])
    return [attendance_json(r) for r in qs]


@api(["GET", "PATCH", "DELETE"], auth="staff")
def attendance_detail(request, pk):
    record = _get(Attendance, pk)
    if request.method == "GET":
        return attendance_json(record)
    if request.method == "DELETE":
        audit.record(request, "attendance_delete", record)
        record.delete()
        return {"ok": True}
    cleaned = _validate_attendance(_merged(attendance_json(record), read_json(request)))
    for field, value in cleaned.items():
        setattr(record, field, value)
    try:
        with transaction.atomic():
            record.save()
            audit.record(request, "attendance_update", record)
    except IntegrityError:
        raise ApiError(DUPLICATE_ATTENDANCE, 409, {"date": DUPLICATE_ATTENDANCE}) from None
    return attendance_json(record)


# ------------------------------------------------------------------ leave


def leave_json(record):
    return {
        "id": record.pk,
        "employeeId": record.employee.code,
        "type": record.type,
        "startDate": _iso_date(record.start_date),
        "endDate": _iso_date(record.end_date),
        "reason": record.reason,
        "status": record.status,
    }


def _validate_leave(data):
    errors = {}
    cleaned = {
        "employee": _employee_for(data, errors),
        "type": clean_choice(data, "type", "a leave type", LeaveRequest.Type.values, errors=errors),
        "start_date": _parse_date(data, "startDate", "a start date", errors),
        "end_date": _parse_date(data, "endDate", "an end date", errors),
        "reason": clean_text(data, "reason", "a reason", required=True, max_length=1000, errors=errors),
        "status": clean_choice(data, "status", "a status", LeaveRequest.Status.values, required=False, default="Pending", errors=errors),
    }
    if cleaned["start_date"] and cleaned["end_date"] and cleaned["end_date"] < cleaned["start_date"]:
        errors["endDate"] = "End date can't be before the start date."
    if errors:
        raise ValidationFailed(errors)
    return cleaned


def _apply_decision(record, user, old_status):
    if record.status != old_status:
        if record.status in (LeaveRequest.Status.APPROVED, LeaveRequest.Status.REJECTED):
            record.decided_by = user
            record.decided_at = timezone.now()
        else:
            record.decided_by = None
            record.decided_at = None


@api(["GET", "POST"], auth="staff")
def leaves(request):
    if request.method == "POST":
        record = LeaveRequest(**_validate_leave(read_json(request)))
        _apply_decision(record, request.user, LeaveRequest.Status.PENDING)
        with transaction.atomic():
            record.save()
            audit.record(request, "leave_create", record)
        return ok(leave_json(record), status=201)
    qs = LeaveRequest.objects.select_related("employee").filter(employee__deleted_at__isnull=True)
    errors = {}
    if request.GET.get("date"):
        day = _parse_date(request.GET, "date", "a date", errors)
        if errors:
            raise ValidationFailed(errors)
        qs = qs.filter(start_date__lte=day, end_date__gte=day)
    if request.GET.get("employee"):
        qs = qs.filter(employee__code=request.GET["employee"])
    if request.GET.get("status"):
        qs = qs.filter(status=request.GET["status"])
    return [leave_json(r) for r in qs]


@api(["GET", "PATCH", "DELETE"], auth="staff")
def leave_detail(request, pk):
    record = _get(LeaveRequest, pk)
    if request.method == "GET":
        return leave_json(record)
    if request.method == "DELETE":
        audit.record(request, "leave_delete", record)
        record.delete()
        return {"ok": True}
    old_status = record.status
    for field, value in _validate_leave(_merged(leave_json(record), read_json(request))).items():
        setattr(record, field, value)
    _apply_decision(record, request.user, old_status)
    with transaction.atomic():
        record.save()
        audit.record(request, "leave_update", record, changes={"status": record.status})
    return leave_json(record)


# ------------------------------------------------------------------ salaries (hr_admin only)


def salary_json(record):
    return {
        "id": record.pk,
        "employeeId": record.employee.code,
        "month": record.month.strftime("%Y-%m"),
        "amount": _money(record.amount),
        "status": record.status,
        "paymentDate": _iso_date(record.payment_date),
    }


def _validate_salary(data):
    errors = {}
    cleaned = {
        "employee": _employee_for(data, errors),
        "month": _parse_month(data, "month", errors),
        "amount": _parse_amount(data, "amount", "an amount", errors),
        "status": clean_choice(data, "status", "a status", SalaryRecord.Status.values, required=False, default="Pending", errors=errors),
        "payment_date": _parse_date(data, "paymentDate", "a payment date", errors, required=False),
    }
    if errors:
        raise ValidationFailed(errors)
    return cleaned


DUPLICATE_SALARY = "This employee already has a salary record for that month."


@api(["GET", "POST"], auth="hr")
def salaries(request):
    if request.method == "POST":
        cleaned = _validate_salary(read_json(request))
        try:
            with transaction.atomic():
                record = SalaryRecord.objects.create(**cleaned)
                audit.record(request, "salary_create", record, changes={"month": salary_json(record)["month"]})
        except IntegrityError:
            raise ApiError(DUPLICATE_SALARY, 409, {"month": DUPLICATE_SALARY}) from None
        return ok(salary_json(record), status=201)
    qs = SalaryRecord.objects.select_related("employee").filter(employee__deleted_at__isnull=True)
    if request.GET.get("month"):
        errors = {}
        month = _parse_month(request.GET, "month", errors)
        if errors:
            raise ValidationFailed(errors)
        qs = qs.filter(month=month)
    if request.GET.get("employee"):
        qs = qs.filter(employee__code=request.GET["employee"])
    return [salary_json(r) for r in qs]


@api(["GET", "PATCH", "DELETE"], auth="hr")
def salary_detail(request, pk):
    record = _get(SalaryRecord, pk)
    if request.method == "GET":
        return salary_json(record)
    if request.method == "DELETE":
        audit.record(request, "salary_delete", record, changes={"month": salary_json(record)["month"]})
        record.delete()
        return {"ok": True}
    before = salary_json(record)
    for field, value in _validate_salary(_merged(before, read_json(request))).items():
        setattr(record, field, value)
    try:
        with transaction.atomic():
            record.save()
            audit.record(request, "salary_update", record, changes={"fields": _changed_fields(before, salary_json(record))})
    except IntegrityError:
        raise ApiError(DUPLICATE_SALARY, 409, {"month": DUPLICATE_SALARY}) from None
    return salary_json(record)


# ------------------------------------------------------------------ overview


@api(["GET"], auth="staff")
def overview(request):
    hr = is_hr_admin(request.user)
    today = timezone.localdate()
    active = list(Employee.objects.filter(status=Employee.Status.ACTIVE))
    todays = list(Attendance.objects.select_related("employee").filter(date=today, employee__deleted_at__isnull=True))
    on_leave = (
        LeaveRequest.objects.filter(
            status=LeaveRequest.Status.APPROVED,
            start_date__lte=today,
            end_date__gte=today,
            employee__deleted_at__isnull=True,
        )
        .values("employee")
        .distinct()
        .count()
    )
    recent = LeaveRequest.objects.select_related("employee").filter(employee__deleted_at__isnull=True)[:4]
    monthly = None
    if hr:
        total = SalaryRecord.objects.filter(month=today.replace(day=1), employee__deleted_at__isnull=True).aggregate(
            total=Sum("amount")
        )["total"]
        monthly = _money(total or Decimal("0"))
    return {
        "totalEmployees": len(active),
        "attendanceCount": sum(1 for a in todays if a.status in (Attendance.Status.PRESENT, Attendance.Status.HALF_DAY)),
        "onLeave": on_leave,
        "monthlySalary": monthly,
        "recentLeaves": [leave_json(r) for r in recent],
        "active": [employee_json(e, hr) for e in active],
        "attendance": [attendance_json(a) for a in todays],
    }
