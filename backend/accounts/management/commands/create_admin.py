import os

from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.core.management.base import BaseCommand, CommandError
from django.core.validators import validate_email

from accounts.models import User
from core.models import AuditLog


class Command(BaseCommand):
    help = (
        "Create or update a staff account. The password is read from the ADMIN_PASSWORD "
        "environment variable (or .env), never from the command line."
    )

    def add_arguments(self, parser):
        parser.add_argument("--email", default=os.environ.get("ADMIN_EMAIL"))
        parser.add_argument("--name", default=os.environ.get("ADMIN_NAME", "Zorant Admin"))
        parser.add_argument("--role", choices=[User.Role.ADMIN, User.Role.HR_ADMIN], default=User.Role.HR_ADMIN)
        parser.add_argument("--superuser", action="store_true", help="Also allow /django-admin/ access.")

    def handle(self, *args, **options):
        email = (options["email"] or "").strip().lower()
        try:
            validate_email(email)
        except ValidationError:
            raise CommandError(f"Invalid email {email!r}. Pass --email or fix ADMIN_EMAIL.") from None
        password = os.environ.get("ADMIN_PASSWORD", "")
        if not password:
            raise CommandError("Set ADMIN_PASSWORD in the environment or .env first.")

        user = User.objects.filter(email=email).first() or User(email=email)
        user.name = user.name or options["name"]
        try:
            validate_password(password, user=user)
        except ValidationError as exc:
            raise CommandError(" ".join(exc.messages)) from None
        created = user.pk is None
        user.role = options["role"]
        user.is_active = True
        user.email_verified = True
        if options["superuser"]:
            user.is_staff = True
            user.is_superuser = True
        user.set_password(password)
        user.save()
        AuditLog.objects.create(action="create_admin", object_type="User", object_id=str(user.pk), changes={"role": user.role})
        self.stdout.write(self.style.SUCCESS(f"{'Created' if created else 'Updated'} {user.email} as {user.role}."))
