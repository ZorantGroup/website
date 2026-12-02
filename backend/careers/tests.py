import shutil
import tempfile

from django.core import mail
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings

from accounts.models import User
from core.testing import ApiTestCase

from .models import Application

PDF = b"%PDF-1.4\n% test resume\n"
JOB = {"title": "Frontend Developer", "type": "Full time", "experience": "0-1 years",
       "location": "Kolkata / Hybrid", "salary": "4-6 LPA", "summary": "Build interfaces.", "published": True}


class CareersTests(ApiTestCase):
    def setUp(self):
        super().setUp()
        self.tmp = tempfile.mkdtemp()
        self.override = override_settings(PRIVATE_UPLOAD_ROOT=self.tmp)
        self.override.enable()
        self.admin = self.make_user("admin@example.com", role=User.Role.ADMIN, name="Admin")
        self.client_user = self.make_user("priya@example.com", name="Priya Das")

    def tearDown(self):
        self.override.disable()
        shutil.rmtree(self.tmp, ignore_errors=True)

    def create_job(self, **overrides):
        self.client.force_login(self.admin)
        status, job = self.call("POST", "/admin/careers", {**JOB, **overrides})
        self.assertEqual(status, 201, job)
        return job

    def apply(self, job_id, content=PDF, filename="priya.pdf", user=None):
        self.client.force_login(user or self.client_user)
        resume = SimpleUploadedFile(filename, content, content_type="application/pdf")
        with self.captureOnCommitCallbacks(execute=True):
            response = self.client.post(
                f"/api/careers/{job_id}/applications",
                {"name": "Priya Das", "phone": "+91 98765 43210", "email": "priya@example.com",
                 "address": "Kolkata", "resume": resume},
            )
        return response.status_code, response.json()

    def test_drafts_are_never_public(self):
        draft = self.create_job(title="Secret role", published=False)
        live = self.create_job()
        self.client.logout()
        jobs = self.call("GET", "/careers")[1]
        self.assertEqual([j["id"] for j in jobs], [live["id"]])
        self.assertEqual(self.call("GET", f"/careers/{draft['id']}")[0], 404)
        self.assertEqual(self.apply(draft["id"])[0], 404)

    def test_only_staff_manage_jobs(self):
        self.client.force_login(self.client_user)
        self.assertEqual(self.call("POST", "/admin/careers", JOB)[0], 403)
        self.assertEqual(self.call("GET", "/admin/careers/applications")[0], 403)

    def test_apply_store_privately_and_notify(self):
        job = self.create_job()
        status, app = self.apply(job["id"])
        self.assertEqual(status, 201, app)
        self.assertEqual((app["status"], app["roleTitle"], app["resumeName"]), ("New", "Frontend Developer", "priya.pdf"))
        self.assertNotIn("resumeUrl", app)
        self.assertEqual(len(mail.outbox), 2)  # applicant + team
        stored = Application.objects.get()
        self.assertTrue(stored.resume_path.startswith("resumes/"))
        self.assertNotIn("priya", stored.resume_path)

        # Applicants can't download resumes; admins can.
        self.assertEqual(self.client.get(f"/api/admin/careers/applications/{app['id']}/resume").status_code, 403)
        self.client.force_login(self.admin)
        response = self.client.get(f"/api/admin/careers/applications/{app['id']}/resume")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(b"".join(response.streaming_content), PDF)
        self.assertIn("attachment", response["Content-Disposition"])

        # Same person can't apply twice for the same role.
        self.assertEqual(self.apply(job["id"])[0], 409)

    def test_bad_resumes_are_rejected(self):
        job = self.create_job()
        self.assertEqual(self.apply(job["id"], content=b"MZ\x90\x00 not a pdf", filename="cv.pdf")[0], 400)
        self.assertEqual(self.apply(job["id"], filename="cv.exe")[0], 400)
        self.assertEqual(self.apply(job["id"], content=b"%PDF" + b"0" * (5 * 1024 * 1024))[0], 413)
        self.assertEqual(Application.objects.count(), 0)

    def test_status_interview_and_explicit_message(self):
        job = self.create_job()
        app = self.apply(job["id"])[1]
        self.client.force_login(self.admin)
        mail.outbox.clear()
        status, updated = self.call(
            "PATCH", f"/admin/careers/applications/{app['id']}",
            {"status": "Interview scheduled",
             "interview": {"date": "2026-12-12", "time": "14:30", "place": "Google Meet", "interviewer": "Asha"}},
        )
        self.assertEqual(status, 200, updated)
        self.assertEqual(updated["interview"], {"date": "2026-12-12", "time": "14:30", "place": "Google Meet", "interviewer": "Asha"})
        self.assertEqual(len(mail.outbox), 0)  # saving never emails

        with self.captureOnCommitCallbacks(execute=True):
            status, updated = self.call("POST", f"/admin/careers/applications/{app['id']}/messages", {"text": "See you then!"})
        self.assertEqual(status, 201)
        self.assertEqual(updated["messages"][0]["text"], "See you then!")
        self.assertIn("Google Meet", mail.outbox[0].body)
        again = self.call("GET", f"/admin/careers/applications/{app['id']}")[1]
        self.assertEqual(again["messages"][0]["emailStatus"], "sent")

        listed = self.call("GET", f"/admin/careers/{job['id']}/applications")[1]
        self.assertEqual([a["id"] for a in listed], [app["id"]])
        self.assertEqual(self.call("GET", "/admin/careers")[1][0]["applicantCount"], 1)

    def test_deleting_a_job_keeps_applications(self):
        job = self.create_job()
        self.apply(job["id"])
        self.client.force_login(self.admin)
        self.assertEqual(self.call("DELETE", f"/admin/careers/{job['id']}")[0], 200)
        self.assertEqual(self.call("GET", "/careers")[1], [])
        self.assertEqual(Application.objects.count(), 1)


class ProfileTests(ApiTestCase):
    def test_profile_get_and_patch(self):
        user = self.make_user()
        self.client.force_login(user)
        status, body = self.call("PATCH", "/profile", {"company": "Example Pvt Ltd", "jobTitle": "Founder",
                                                      "website": "example.com", "address": "Kolkata", "role": "admin"})
        self.assertEqual(status, 200, body)
        self.assertEqual(body["user"]["website"], "https://example.com")
        self.assertEqual(body["user"]["role"], "client")
        self.assertEqual(self.call("GET", "/profile")[1]["user"]["company"], "Example Pvt Ltd")
        self.assertEqual(self.call("PATCH", "/profile", {"website": "not a url"})[0], 400)
