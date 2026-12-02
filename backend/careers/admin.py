from django.contrib import admin

from .models import Application, ApplicationMessage, Job


@admin.register(Job)
class JobAdmin(admin.ModelAdmin):
    list_display = ("title", "public_id", "published", "location", "created_at", "deleted_at")
    list_filter = ("published",)
    search_fields = ("title", "public_id")
    readonly_fields = ("public_id", "created_at", "updated_at")

    def get_queryset(self, request):
        return Job.all_objects.all()


class MessageInline(admin.TabularInline):
    model = ApplicationMessage
    extra = 0
    readonly_fields = ("author_name", "text", "email", "created_at")


@admin.register(Application)
class ApplicationAdmin(admin.ModelAdmin):
    list_display = ("name", "email", "job", "status", "submitted_at")
    list_filter = ("status",)
    search_fields = ("name", "email", "phone", "public_id")
    readonly_fields = ("public_id", "resume_name", "resume_path", "resume_size", "resume_type", "submitted_at", "updated_at")
    inlines = [MessageInline]
