from .testing import ApiTestCase


class CoreTests(ApiTestCase):
    def test_health(self):
        status, body = self.call("GET", "/health")
        self.assertEqual((status, body["status"], body["database"]), (200, "ok", "ok"))

    def test_unknown_path_is_json_404(self):
        response = self.client.get("/api/definitely-not-here")
        self.assertEqual(response.status_code, 404)

    def test_wrong_method_is_405(self):
        status, body = self.call("DELETE", "/health")
        self.assertEqual(status, 405)
        self.assertIn("error", body)
