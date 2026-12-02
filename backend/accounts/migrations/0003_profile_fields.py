from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("accounts", "0002_email_verification"),
    ]

    operations = [
        migrations.AddField(model_name="user", name="company", field=models.CharField(blank=True, max_length=160)),
        migrations.AddField(model_name="user", name="job_title", field=models.CharField(blank=True, max_length=120)),
        migrations.AddField(model_name="user", name="website", field=models.CharField(blank=True, max_length=255)),
        migrations.AddField(model_name="user", name="address", field=models.CharField(blank=True, max_length=255)),
    ]
