"""Entry point for cPanel's "Setup Python App" (Phusion Passenger).

cPanel settings: Application root = zorant_api, Application URL = /api,
Application startup file = passenger_wsgi.py, Application Entry point = application.
"""

import os
import sys

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "zorant.settings")
os.environ.setdefault("APP_ENV", "production")

from zorant.wsgi import application  # noqa: E402,F401
