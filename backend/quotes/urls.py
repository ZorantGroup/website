from django.urls import path

from . import views

urlpatterns = [
    # client
    path("quotes", views.quotes_collection, name="quotes"),
    path("quotes/mine", views.my_quotes, name="quotes-mine"),
    # admin ("unread-count" must come before the <public_id> route)
    path("admin/quotes", views.admin_quotes, name="admin-quotes"),
    path("admin/quotes/unread-count", views.unread_count, name="admin-quotes-unread"),
    path("admin/quotes/<str:public_id>", views.admin_quote_detail, name="admin-quote"),
    path("admin/quotes/<str:public_id>/notes", views.admin_quote_notes, name="admin-quote-notes"),
    path("admin/quotes/<str:public_id>/replies", views.admin_quote_replies, name="admin-quote-replies"),
    path("admin/stats", views.stats, name="admin-stats"),
    path("admin/clients", views.clients, name="admin-clients"),
]
