from django.shortcuts import render
from django.templatetags.static import static
from .models import Category, Event


def home(request):
    catalog = []
    for event in Event.objects.filter(published=True).select_related("venue"):
        catalog.append({
            # Keep zero-based identifiers used by existing demo carts and links.
            "id": event.pk - 1,
            "titles": event.translations(),
            "venue": event.venue.translations(),
            "category": event.category_id,
            "address": event.venue.address,
            "demo_venue": event.venue_id == 2,
            "date": event.date.isoformat(),
            "time": event.time.strftime("%H:%M") if event.time else "",
            "price": event.price,
            "description": [event.description, event.description_ky or event.description,
                            event.description_en or event.description],
            "poster": event.poster.url if event.poster else static(event.static_poster or "images/39876175.jpg"),
        })
    data = {"items": catalog, "categories": {c.pk: c.translations() for c in Category.objects.all()}}
    return render(request, "index.html", {"catalog": data})
