"""Shared helpers for the test suites."""

import json

from django.core.cache import cache
from django.test import TestCase

from accounts.models import User


class ApiTestCase(TestCase):
    password = "Corr3ct-Horse-Battery"

    def setUp(self):
        cache.clear()

    def make_user(self, email="client@example.com", role=User.Role.CLIENT, name="Test Client", **extra):
        extra.setdefault("email_verified", True)
        return User.objects.create_user(email=email, password=self.password, name=name, role=role, **extra)

    def call(self, method, path, data=None, client=None):
        client = client or self.client
        kwargs = {}
        if data is not None:
            kwargs = {"data": json.dumps(data), "content_type": "application/json"}
        response = getattr(client, method.lower())(f"/api{path}", **kwargs)
        try:
            body = response.json()
        except ValueError:
            body = None
        return response.status_code, body
