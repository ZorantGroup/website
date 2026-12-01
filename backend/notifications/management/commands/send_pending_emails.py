from django.core.management.base import BaseCommand

from notifications.services import send_pending


class Command(BaseCommand):
    help = "Send queued emails and retry failed ones (run by cron every 5 minutes)."

    def add_arguments(self, parser):
        parser.add_argument("--limit", type=int, default=50)

    def handle(self, *args, **options):
        sent, failed = send_pending(options["limit"])
        if sent or failed:
            self.stdout.write(f"Sent {sent}, failed {failed}.")
