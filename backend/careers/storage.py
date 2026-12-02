"""Private resume storage.

Files are written under settings.PRIVATE_UPLOAD_ROOT (inside the app folder,
never inside public_html), with random names, and are only ever served
through the admin-only resume endpoint.
"""

import os
import secrets
from pathlib import Path

from django.conf import settings
from django.utils import timezone

from core.http import ApiError

MAX_RESUME_BYTES = 5 * 1024 * 1024
ALLOWED = {
    # extension: (content type, check on the first bytes)
    "pdf": ("application/pdf", lambda head: head.startswith(b"%PDF")),
    "doc": ("application/msword", lambda head: head.startswith(b"\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1")),
    "docx": (
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        lambda head: head.startswith(b"PK\x03\x04"),
    ),
}
BAD_FILE = "Please upload your resume as a PDF, DOC or DOCX file (5 MB or smaller)."


def root():
    path = Path(settings.PRIVATE_UPLOAD_ROOT)
    path.mkdir(parents=True, exist_ok=True)
    return path


def validate(upload):
    """Return (extension, safe display name) or raise ApiError."""
    if upload is None:
        raise ApiError("Please attach your resume.", 400, {"resume": "Please attach your resume."})
    original = os.path.basename(upload.name or "")[:200] or "resume"
    ext = original.rsplit(".", 1)[-1].lower() if "." in original else ""
    if ext not in ALLOWED or upload.size == 0:
        raise ApiError(BAD_FILE, 400, {"resume": BAD_FILE})
    if upload.size > MAX_RESUME_BYTES:
        raise ApiError("Your resume must be 5 MB or smaller.", 413, {"resume": "Your resume must be 5 MB or smaller."})
    head = upload.read(8)
    upload.seek(0)
    if not ALLOWED[ext][1](head):
        # The extension says one thing but the file content says another.
        raise ApiError(BAD_FILE, 400, {"resume": BAD_FILE})
    safe_name = "".join(ch if ch.isalnum() or ch in "._- " else "_" for ch in original).strip() or f"resume.{ext}"
    return ext, safe_name


def save(upload, ext):
    """Write the upload to a random private path; returns the path relative to the storage root."""
    now = timezone.now()
    rel = Path("resumes") / f"{now:%Y}" / f"{now:%m}" / f"{secrets.token_hex(16)}.{ext}"
    target = root() / rel
    target.parent.mkdir(parents=True, exist_ok=True)
    with open(target, "wb") as fh:
        for chunk in upload.chunks():
            fh.write(chunk)
    os.chmod(target, 0o600)
    return str(rel).replace(os.sep, "/")


def open_file(rel_path):
    base = root().resolve()
    target = (base / rel_path).resolve()
    if base not in target.parents or not target.is_file():
        raise FileNotFoundError(rel_path)
    return open(target, "rb")


def delete(rel_path):
    try:
        base = root().resolve()
        target = (base / rel_path).resolve()
        if base in target.parents:
            target.unlink(missing_ok=True)
    except OSError:
        pass
