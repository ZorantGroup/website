from unittest import mock

from django.core import mail

from core.testing import ApiTestCase

from .models import EmailOutbox
from .services import queue_email, send_pending


class OutboxTests(ApiTestCase):
    def test_failed_send_is_retried_by_cron(self):
        with mock.patch("django.core.mail.EmailMultiAlternatives.send", side_effect=OSError("SMTP down")):
            with self.captureOnCommitCallbacks(execute=True):
                queue_email("a@example.com", "Hello", "welcome", {"name": "A"})
        row = EmailOutbox.objects.get()
        self.assertEqual((row.status, row.attempts), (EmailOutbox.Status.FAILED, 1))
        self.assertIn("SMTP down", row.last_error)

        self.assertEqual(send_pending(), (1, 0))
        row.refresh_from_db()
        self.assertEqual(row.status, EmailOutbox.Status.SENT)
        self.assertEqual(len(mail.outbox), 1)

    def test_gives_up_after_max_attempts(self):
        EmailOutbox.objects.create(to="a@example.com", subject="x", template="welcome", status="failed", attempts=5)
        self.assertEqual(send_pending(), (0, 0))
