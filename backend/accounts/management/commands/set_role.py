from django.core.management.base import BaseCommand, CommandError

from accounts.models import User
from core.models import AuditLog


class Command(BaseCommand):
    help = "Change a user's role: set_role EMAIL client|admin|hr_admin"

    def add_arguments(self, parser):
        parser.add_argument("email")
        parser.add_argument("role", choices=[r.value for r in User.Role])

    def handle(self, *args, **options):
        email = options["email"].strip().lower()
        user = User.objects.filter(email=email).first()
        if user is None:
            raise CommandError(f"No user with email {email}.")
        old = user.role
        user.role = options["role"]
        user.save(update_fields=["role", "updated_at"])
        AuditLog.objects.create(
            action="role_change", object_type="User", object_id=str(user.pk), changes={"from": old, "to": user.role}
        )
        self.stdout.write(self.style.SUCCESS(f"{user.email}: {old} → {user.role}"))
