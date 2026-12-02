from django.core import mail

from accounts.models import User
from core.testing import ApiTestCase

from .models import Quote

FORM = {
    "name": "Rohit Agarwal",
    "email": "rohit@example.com",
    "phone": "+91 90070 45566",
    "company": "Agarwal Textiles",
    "service": "E-commerce Solutions",
    "budget": "₹50,000–₹1,00,000",
    "description": "Online store for our saree collection.",
}


class QuoteTests(ApiTestCase):
    def setUp(self):
        super().setUp()
        self.client_user = self.make_user("rohit@example.com", name="Rohit Agarwal")
        self.other = self.make_user("other@example.com", name="Other Client")
        self.admin = self.make_user("admin@example.com", role=User.Role.ADMIN, name="Zorant Admin")

    def submit(self, user=None, **overrides):
        self.client.force_login(user or self.client_user)
        with self.captureOnCommitCallbacks(execute=True):
            return self.call("POST", "/quotes", {**FORM, **overrides})

    def test_login_required(self):
        self.assertEqual(self.call("POST", "/quotes", FORM)[0], 401)

    def test_submit_quote_and_emails(self):
        status, body = self.submit()
        self.assertEqual(status, 201, body)
        self.assertRegex(body["id"], r"^ZQ-[A-Z0-9]{6}$")
        self.assertEqual(body["status"], "New")
        self.assertNotIn("notes", body)
        self.assertEqual(len(mail.outbox), 2)  # team + client confirmation

    def test_validation(self):
        status, body = self.submit(service="Rocket Science", phone="abc", email="nope")
        self.assertEqual(status, 400)
        self.assertEqual(set(body["error"]["fields"]), {"service", "phone", "email"})

    def test_clients_see_only_their_own_quotes_and_never_notes(self):
        quote_id = self.submit()[1]["id"]
        self.submit(user=self.other)

        self.client.force_login(self.admin)
        self.call("POST", f"/admin/quotes/{quote_id}/notes", {"text": "Budget looks tight"})
        self.call("POST", f"/admin/quotes/{quote_id}/replies", {"text": "We'll send a proposal Monday."})

        self.client.force_login(self.client_user)
        status, quotes = self.call("GET", "/quotes/mine")
        self.assertEqual(status, 200)
        self.assertEqual([q["id"] for q in quotes], [quote_id])
        self.assertEqual(quotes[0]["replies"][0]["text"], "We'll send a proposal Monday.")
        for key in ("notes", "activity", "read", "userEmail"):
            self.assertNotIn(key, quotes[0])

    def test_clients_cannot_use_admin_endpoints(self):
        quote_id = self.submit()[1]["id"]
        for method, path in [
            ("GET", "/admin/quotes"),
            ("GET", f"/admin/quotes/{quote_id}"),
            ("PATCH", f"/admin/quotes/{quote_id}"),
            ("GET", "/admin/quotes/unread-count"),
            ("GET", "/admin/stats"),
            ("GET", "/admin/clients"),
        ]:
            self.assertEqual(self.call(method, path, {} if method == "PATCH" else None)[0], 403, path)

    def test_admin_workflow(self):
        quote_id = self.submit()[1]["id"]
        self.client.force_login(self.admin)
        self.assertEqual(self.call("GET", "/admin/quotes/unread-count")[1], {"unread": 1})

        status, quote = self.call("PATCH", f"/admin/quotes/{quote_id}", {"read": True})
        self.assertTrue(quote["read"])
        with self.captureOnCommitCallbacks(execute=True):
            status, quote = self.call("PATCH", f"/admin/quotes/{quote_id}", {"status": "Quote Sent"})
        self.assertEqual(quote["status"], "Quote Sent")
        self.assertEqual(quote["activity"][-1]["text"], "Status changed to Quote Sent")
        self.assertEqual(quote["userEmail"], "rohit@example.com")

        self.assertEqual(self.call("PATCH", f"/admin/quotes/{quote_id}", {"status": "Maybe"})[0], 400)
        self.assertEqual([q["id"] for q in self.call("GET", "/admin/quotes?status=Quote+Sent")[1]], [quote_id])
        self.assertEqual(self.call("GET", "/admin/quotes?status=New")[1], [])
        self.assertEqual(len(self.call("GET", "/admin/quotes?search=agarwal")[1]), 1)
        self.assertEqual(self.call("GET", "/admin/quotes/ZQ-NOPE00")[0], 404)

    def test_stats_and_clients(self):
        self.submit()
        Quote.objects.create(public_id="ZQ-GUEST1", name="Walk In", email="walkin@example.com", phone="9999999", service="Hosting Services", description="x")
        self.client.force_login(self.admin)
        stats = self.call("GET", "/admin/stats")[1]
        self.assertEqual(stats["total"], 2)
        self.assertEqual(stats["byStatus"]["New"], 2)
        self.assertEqual(set(stats["byStatus"]), {"New", "In Review", "Quote Sent", "Accepted", "Rejected", "Closed"})
        clients = {c["email"]: c for c in self.call("GET", "/admin/clients")[1]}
        self.assertTrue(clients["rohit@example.com"]["registered"])
        self.assertEqual(clients["rohit@example.com"]["quoteCount"], 1)
        self.assertFalse(clients["walkin@example.com"]["registered"])
        self.assertEqual(clients["other@example.com"]["quoteCount"], 0)
        self.assertNotIn("admin@example.com", clients)
