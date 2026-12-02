from accounts.models import User
from core.testing import ApiTestCase

EMPLOYEE = {
    "name": "Rahul Sen",
    "email": "rahul.sen@zorant.com",
    "phone": "+91 98301 41001",
    "department": "Engineering",
    "designation": "Senior Developer",
    "joiningDate": "2022-04-11",
    "salary": 78000,
    "status": "Active",
}


class HrmsTests(ApiTestCase):
    def setUp(self):
        super().setUp()
        self.admin = self.make_user("admin@example.com", role=User.Role.ADMIN, name="Admin")
        self.hr = self.make_user("hr@example.com", role=User.Role.HR_ADMIN, name="HR")
        self.client_user = self.make_user("client@example.com")

    def as_(self, user):
        self.client.force_login(user)

    def test_clients_get_403_everywhere(self):
        self.as_(self.client_user)
        for path in ["/admin/hrms/overview", "/admin/hrms/employees", "/admin/hrms/attendance", "/admin/hrms/leaves", "/admin/hrms/salaries"]:
            self.assertEqual(self.call("GET", path)[0], 403, path)

    def test_admin_never_sees_or_sets_salary(self):
        self.as_(self.admin)
        status, emp = self.call("POST", "/admin/hrms/employees", EMPLOYEE)
        self.assertEqual(status, 201, emp)
        self.assertEqual(emp["id"], "ZE-1001")
        self.assertIsNone(emp["salary"])

        self.as_(self.hr)
        self.assertIsNone(self.call("GET", "/admin/hrms/employees/ZE-1001")[1]["salary"])  # admin's value ignored
        self.call("PATCH", "/admin/hrms/employees/ZE-1001", {"salary": 80000})
        self.assertEqual(self.call("GET", "/admin/hrms/employees/ZE-1001")[1]["salary"], 80000)

        # An admin edit (the form sends a salary too) must not wipe HR's figure.
        self.as_(self.admin)
        status, emp = self.call("PATCH", "/admin/hrms/employees/ZE-1001", {**EMPLOYEE, "salary": 0, "designation": "Lead"})
        self.assertEqual(emp["designation"], "Lead")
        self.assertIsNone(emp["salary"])
        self.as_(self.hr)
        self.assertEqual(self.call("GET", "/admin/hrms/employees/ZE-1001")[1]["salary"], 80000)

    def test_salary_endpoints_are_hr_only(self):
        self.as_(self.hr)
        self.call("POST", "/admin/hrms/employees", EMPLOYEE)
        status, record = self.call("POST", "/admin/hrms/salaries", {"employeeId": "ZE-1001", "month": "2026-11", "amount": 78000, "status": "Paid", "paymentDate": "2026-11-05"})
        self.assertEqual(status, 201, record)
        self.assertEqual(record["month"], "2026-11")
        dup = self.call("POST", "/admin/hrms/salaries", {"employeeId": "ZE-1001", "month": "2026-11", "amount": 1})
        self.assertEqual(dup[0], 409)

        self.as_(self.admin)
        self.assertEqual(self.call("GET", "/admin/hrms/salaries")[0], 403)
        self.assertEqual(self.call("PATCH", f"/admin/hrms/salaries/{record['id']}", {"amount": 1})[0], 403)
        self.assertEqual(self.call("DELETE", f"/admin/hrms/salaries/{record['id']}")[0], 403)

    def test_overview_hides_salary_total_from_admin(self):
        self.as_(self.hr)
        self.call("POST", "/admin/hrms/employees", EMPLOYEE)
        self.assertIsNotNone(self.call("GET", "/admin/hrms/overview")[1]["monthlySalary"])
        self.as_(self.admin)
        overview = self.call("GET", "/admin/hrms/overview")[1]
        self.assertIsNone(overview["monthlySalary"])
        self.assertEqual(overview["totalEmployees"], 1)
        self.assertIsNone(overview["active"][0]["salary"])

    def test_attendance_and_leave_rules(self):
        self.as_(self.admin)
        self.call("POST", "/admin/hrms/employees", EMPLOYEE)
        ok = self.call("POST", "/admin/hrms/attendance", {"employeeId": "ZE-1001", "date": "2026-11-30", "status": "Present"})
        self.assertEqual(ok[0], 201)
        dup = self.call("POST", "/admin/hrms/attendance", {"employeeId": "ZE-1001", "date": "2026-11-30", "status": "Absent"})
        self.assertEqual(dup[0], 409)
        bad = self.call("POST", "/admin/hrms/leaves", {"employeeId": "ZE-1001", "type": "Sick Leave", "startDate": "2026-12-05", "endDate": "2026-12-01", "reason": "Flu"})
        self.assertEqual(bad[0], 400)
        self.assertIn("endDate", bad[1]["error"]["fields"])
        status, leave = self.call("POST", "/admin/hrms/leaves", {"employeeId": "ZE-1001", "type": "Sick Leave", "startDate": "2026-12-01", "endDate": "2026-12-02", "reason": "Flu", "status": "Approved"})
        self.assertEqual(status, 201)
        self.assertEqual(len(self.call("GET", "/admin/hrms/leaves?date=2026-12-02")[1]), 1)
        self.assertEqual(self.call("GET", "/admin/hrms/leaves?date=2026-12-03")[1], [])

    def test_soft_delete_hides_employee_and_records(self):
        self.as_(self.admin)
        self.call("POST", "/admin/hrms/employees", EMPLOYEE)
        self.call("POST", "/admin/hrms/attendance", {"employeeId": "ZE-1001", "date": "2026-11-30"})
        self.assertEqual(self.call("DELETE", "/admin/hrms/employees/ZE-1001")[0], 200)
        self.assertEqual(self.call("GET", "/admin/hrms/employees")[1], [])
        self.assertEqual(self.call("GET", "/admin/hrms/attendance")[1], [])
        # Codes are never reused, and the email can be used again.
        status, emp = self.call("POST", "/admin/hrms/employees", EMPLOYEE)
        self.assertEqual((status, emp["id"]), (201, "ZE-1002"))
