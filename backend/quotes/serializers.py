"""JSON shapes for quotes. Client and admin shapes are separate functions so
internal notes and activity can never reach a client by accident."""


def _iso(value):
    return value.isoformat() if value else None


def _entry(item, name_attr="author_name"):
    return {"text": item.text, "by": getattr(item, name_attr), "at": _iso(item.created_at)}


def _base(quote):
    return {
        "id": quote.public_id,
        "name": quote.name,
        "email": quote.email,
        "phone": quote.phone,
        "company": quote.company,
        "service": quote.service,
        "budget": quote.budget,
        "description": quote.description,
        "status": quote.get_status_display(),
        "createdAt": _iso(quote.created_at),
        "updatedAt": _iso(quote.updated_at),
    }


def client_quote_json(quote):
    data = _base(quote)
    data["replies"] = [_entry(r) for r in quote.replies.all()]
    return data


def admin_quote_json(quote):
    data = _base(quote)
    data.update(
        {
            "userEmail": quote.user.email if quote.user_id else quote.email,
            "read": quote.is_read,
            "replies": [_entry(r) for r in quote.replies.all()],
            "notes": [_entry(n) for n in quote.notes.all()],
            "activity": [
                {"type": a.type, "text": a.text, "by": a.actor_name, "at": _iso(a.created_at)} for a in quote.activity.all()
            ],
        }
    )
    return data


def quote_summary_json(quote):
    return {
        "id": quote.public_id,
        "service": quote.service,
        "status": quote.get_status_display(),
        "createdAt": _iso(quote.created_at),
    }
