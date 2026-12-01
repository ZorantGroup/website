import re

from django.core import mail
from django.test import Client

from core.testing import ApiTestCase
from notifications.models import EmailOutbox

from .models import User


class SessionTests(ApiTestCase):
    def test_me_when_logged_out(self):
        status, body = self.call("GET", "/auth/me")
        self.assertEqual(status, 200)
        self.assertIsNone(body["user"])
        self.assertTrue(body["csrfToken"])

    def _code_from_last_email(self):
        return re.search(r"\b(\d{6})\b", mail.outbox[-1].subject).group(1)

    def test_signup_needs_email_code_before_login(self):
        with self.captureOnCommitCallbacks(execute=True):
            status, body = self.call(
                "POST", "/auth/signup", {"name": "Asha Roy", "email": " Asha@Example.com ", "password": self.password}
            )
        self.assertEqual(status, 201, body)
        self.assertEqual((body["verificationRequired"], body["email"], body["user"]), (True, "asha@example.com", None))
        self.assertIsNone(self.call("GET", "/auth/me")[1]["user"])  # not logged in yet
        code = self._code_from_last_email()
        self.assertIn(code, mail.outbox[-1].body)

        # Logging in before verifying is refused (and sends a fresh code).
        with self.captureOnCommitCallbacks(execute=True):
            status, body = self.call("POST", "/auth/login", {"email": "asha@example.com", "password": self.password})
        self.assertEqual((status, body["error"]["code"]), (403, "email_not_verified"))
        new_code = self._code_from_last_email()

        wrong = "000000" if new_code != "000000" else "111111"
        self.assertEqual(self.call("POST", "/auth/verify-email", {"email": "asha@example.com", "code": wrong})[0], 400)
        if new_code != code:  # the earlier code was cancelled by the new one
            self.assertEqual(self.call("POST", "/auth/verify-email", {"email": "asha@example.com", "code": code})[0], 400)
        with self.captureOnCommitCallbacks(execute=True):
            status, body = self.call("POST", "/auth/verify-email", {"email": "asha@example.com", "code": new_code})
        self.assertEqual(status, 200, body)
        self.assertEqual(body["user"]["email"], "asha@example.com")
        self.assertEqual(self.call("GET", "/auth/me")[1]["user"]["email"], "asha@example.com")
        self.assertEqual(mail.outbox[-1].subject, "Welcome to Zorant")
        self.assertTrue(User.objects.get(email="asha@example.com").email_verified)
        # Code is single-use.
        self.assertEqual(self.call("POST", "/auth/verify-email", {"email": "asha@example.com", "code": new_code})[0], 400)

    def test_code_locks_after_five_wrong_guesses(self):
        with self.captureOnCommitCallbacks(execute=True):
            self.call("POST", "/auth/signup", {"name": "Bo Sen", "email": "bo@example.com", "password": self.password})
        code = self._code_from_last_email()
        wrong = "000000" if code != "000000" else "111111"
        for _ in range(5):
            self.call("POST", "/auth/verify-email", {"email": "bo@example.com", "code": wrong})
        self.assertEqual(self.call("POST", "/auth/verify-email", {"email": "bo@example.com", "code": code})[0], 400)
        with self.captureOnCommitCallbacks(execute=True):
            self.assertEqual(self.call("POST", "/auth/resend-code", {"email": "bo@example.com"})[0], 200)
        status, _ = self.call("POST", "/auth/verify-email", {"email": "bo@example.com", "code": self._code_from_last_email()})
        self.assertEqual(status, 200)

    def test_resend_looks_the_same_for_unknown_email(self):
        self.assertEqual(self.call("POST", "/auth/resend-code", {"email": "nobody@example.com"})[0], 200)

    def test_unverified_signup_can_start_again(self):
        self.call("POST", "/auth/signup", {"name": "First Try", "email": "again@example.com", "password": self.password})
        status, _ = self.call("POST", "/auth/signup", {"name": "Second Try", "email": "again@example.com", "password": self.password})
        self.assertEqual(status, 201)
        self.assertEqual(User.objects.get(email="again@example.com").name, "Second Try")

    def test_signup_duplicate_email(self):
        self.make_user("taken@example.com")  # verified
        status, body = self.call("POST", "/auth/signup", {"name": "X Y", "email": "TAKEN@example.com", "password": self.password})
        self.assertEqual(status, 409)
        self.assertIn("already exists", body["error"]["message"])

    def test_signup_weak_password(self):
        status, body = self.call("POST", "/auth/signup", {"name": "X Y", "email": "a@example.com", "password": "12345678"})
        self.assertEqual(status, 400)
        self.assertIn("password", body["error"]["fields"])

    def test_login_failures_look_the_same(self):
        self.make_user("real@example.com")
        self.make_user("off@example.com", is_active=False)
        wrong = self.call("POST", "/auth/login", {"email": "real@example.com", "password": "nope-nope"})
        unknown = self.call("POST", "/auth/login", {"email": "ghost@example.com", "password": "nope-nope"})
        inactive = self.call("POST", "/auth/login", {"email": "off@example.com", "password": self.password})
        self.assertEqual(wrong, unknown)
        self.assertEqual(wrong, inactive)
        self.assertEqual(wrong[0], 401)

    def test_login_and_logout(self):
        self.make_user("real@example.com")
        status, body = self.call("POST", "/auth/login", {"email": "REAL@example.com", "password": self.password})
        self.assertEqual(status, 200)
        self.assertEqual(body["user"]["email"], "real@example.com")
        self.call("POST", "/auth/logout")
        self.assertIsNone(self.call("GET", "/auth/me")[1]["user"])

    def test_login_rate_limit(self):
        for _ in range(5):
            self.call("POST", "/auth/login", {"email": "x@example.com", "password": "bad-bad-bad"})
        status, body = self.call("POST", "/auth/login", {"email": "x@example.com", "password": "bad-bad-bad"})
        self.assertEqual(status, 429)
        self.assertIn("Too many attempts", body["error"]["message"])

    def test_csrf_is_enforced(self):
        client = Client(enforce_csrf_checks=True)
        self.make_user("real@example.com")
        status, body = self.call("POST", "/auth/login", {"email": "real@example.com", "password": self.password}, client=client)
        self.assertEqual(status, 403)
        self.assertIn("security token", body["error"]["message"])
        token = self.call("GET", "/auth/me", client=client)[1]["csrfToken"]
        response = client.post(
            "/api/auth/login",
            data={"email": "real@example.com", "password": self.password},
            content_type="application/json",
            HTTP_X_CSRFTOKEN=token,
        )
        self.assertEqual(response.status_code, 200)

    def test_profile_requires_login(self):
        self.assertEqual(self.call("PATCH", "/auth/profile", {"name": "New Name"})[0], 401)


class PasswordResetTests(ApiTestCase):
    def test_full_reset_flow(self):
        user = self.make_user("reset@example.com", email_verified=False)
        self.client.force_login(user)
        other = Client()
        other.force_login(user)

        status, body = self.call("POST", "/auth/password/forgot", {"email": "reset@example.com"})
        self.assertEqual(status, 200)
        unknown = self.call("POST", "/auth/password/forgot", {"email": "nobody@example.com"})
        self.assertEqual(unknown, (status, body))

        link = EmailOutbox.objects.get(template="password_reset").context["reset_url"]
        uid, token = re.search(r"uid=([^&]+)&token=(.+)$", link).groups()
        new_password = "An0ther-Good-Passphrase"
        status, _ = self.call("POST", "/auth/password/reset", {"uid": uid, "token": token, "password": new_password})
        self.assertEqual(status, 200)

        # Old sessions are signed out; the token can't be used twice.
        self.assertIsNone(self.call("GET", "/auth/me", client=other)[1]["user"])
        again = self.call("POST", "/auth/password/reset", {"uid": uid, "token": token, "password": "Yet-An0ther-Phrase"})
        self.assertEqual(again[0], 400)
        user.refresh_from_db()
        self.assertTrue(user.check_password(new_password))
        self.assertTrue(user.email_verified)

    def test_bad_token(self):
        status, body = self.call("POST", "/auth/password/reset", {"uid": "MQ", "token": "nope", "password": "Whatever-123-x"})
        self.assertEqual(status, 400)
        self.assertIn("invalid or has expired", body["error"]["message"])


class RoleTests(ApiTestCase):
    def test_roles_are_not_settable_through_profile(self):
        user = self.make_user()
        self.client.force_login(user)
        self.call("PATCH", "/auth/profile", {"name": "Still Client", "role": "hr_admin"})
        user.refresh_from_db()
        self.assertEqual(user.role, User.Role.CLIENT)
        self.assertEqual(user.name, "Still Client")
