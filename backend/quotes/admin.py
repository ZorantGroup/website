from django.contrib import admin

from .models import Quote, QuoteActivity, QuoteNote, QuoteReply


class ReplyInline(admin.TabularInline):
    model = QuoteReply
    extra = 0


class NoteInline(admin.TabularInline):
    model = QuoteNote
    extra = 0


class ActivityInline(admin.TabularInline):
    model = QuoteActivity
    extra = 0
    readonly_fields = ("type", "text", "actor_name", "created_at")


@admin.register(Quote)
class QuoteAdmin(admin.ModelAdmin):
    list_display = ("public_id", "created_at", "name", "email", "service", "status", "is_read")
    list_filter = ("status", "service", "is_read")
    search_fields = ("public_id", "name", "email", "company", "phone")
    readonly_fields = ("public_id", "created_at", "updated_at")
    inlines = [ReplyInline, NoteInline, ActivityInline]
