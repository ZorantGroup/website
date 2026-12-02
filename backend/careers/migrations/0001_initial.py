import django.db.models.deletion
import django.db.models.manager
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):

    initial = True

    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
        ("notifications", "0001_initial"),
    ]

    operations = [
        migrations.CreateModel(
            name="Job",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("public_id", models.CharField(editable=False, max_length=20, unique=True)),
                ("title", models.CharField(max_length=120)),
                ("type", models.CharField(blank=True, max_length=40)),
                ("experience", models.CharField(blank=True, max_length=60)),
                ("location", models.CharField(blank=True, max_length=120)),
                ("salary", models.CharField(blank=True, max_length=60)),
                ("summary", models.TextField(blank=True)),
                ("published", models.BooleanField(db_index=True, default=False)),
                ("deleted_at", models.DateTimeField(blank=True, null=True)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                (
                    "created_by",
                    models.ForeignKey(
                        blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL,
                        related_name="+", to=settings.AUTH_USER_MODEL,
                    ),
                ),
            ],
            options={
                "db_table": "career_jobs",
                "ordering": ["-created_at"],
                "base_manager_name": "all_objects",
            },
            managers=[
                ("objects", django.db.models.manager.Manager()),
                ("all_objects", django.db.models.manager.Manager()),
            ],
        ),
        migrations.CreateModel(
            name="Application",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("public_id", models.CharField(editable=False, max_length=20, unique=True)),
                ("name", models.CharField(max_length=120)),
                ("phone", models.CharField(max_length=30)),
                ("email", models.EmailField(db_index=True, max_length=255)),
                ("address", models.CharField(max_length=255)),
                ("resume_name", models.CharField(max_length=255)),
                ("resume_path", models.CharField(max_length=255)),
                ("resume_size", models.PositiveIntegerField(default=0)),
                ("resume_type", models.CharField(max_length=10)),
                (
                    "status",
                    models.CharField(
                        choices=[
                            ("New", "New"),
                            ("Shortlisted", "Shortlisted"),
                            ("Interview scheduled", "Interview scheduled"),
                            ("Selected", "Selected"),
                            ("Rejected", "Rejected"),
                        ],
                        db_index=True, default="New", max_length=20,
                    ),
                ),
                ("interview_date", models.DateField(blank=True, null=True)),
                ("interview_time", models.TimeField(blank=True, null=True)),
                ("interview_place", models.CharField(blank=True, max_length=255)),
                ("interviewer", models.CharField(blank=True, max_length=120)),
                ("submitted_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                (
                    "job",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE, related_name="applications", to="careers.job",
                    ),
                ),
                (
                    "user",
                    models.ForeignKey(
                        blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL,
                        related_name="career_applications", to=settings.AUTH_USER_MODEL,
                    ),
                ),
            ],
            options={
                "db_table": "career_applications",
                "ordering": ["-submitted_at"],
            },
        ),
        migrations.CreateModel(
            name="ApplicationMessage",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("author_name", models.CharField(max_length=120)),
                ("text", models.TextField()),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                (
                    "application",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE, related_name="messages", to="careers.application",
                    ),
                ),
                (
                    "author",
                    models.ForeignKey(
                        null=True, on_delete=django.db.models.deletion.SET_NULL,
                        related_name="+", to=settings.AUTH_USER_MODEL,
                    ),
                ),
                (
                    "email",
                    models.ForeignKey(
                        blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL,
                        related_name="+", to="notifications.emailoutbox",
                    ),
                ),
            ],
            options={
                "db_table": "career_application_messages",
                "ordering": ["created_at"],
            },
        ),
    ]
