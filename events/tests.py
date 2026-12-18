from io import BytesIO
from tempfile import TemporaryDirectory

from PIL import Image
from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.db.models import ProtectedError
from django.test import TestCase
from django.urls import reverse

from .models import Category, Event, Venue


class CatalogTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.editor = get_user_model().objects.create_superuser(username="editor")
        cls.category = Category.objects.create(title="Матчи")
        cls.venue = Venue.objects.create(title="Арена")
        cls.data = dict(title="Финал", category=cls.category.pk, venue=cls.venue.pk,
                        date="2027-01-02", time="19:00", price=950)

    def items(self):
        return self.client.get("/").context["catalog"]["items"]

    def test_access(self):
        url = reverse("admin:events_event_add")
        self.assertEqual(self.client.get(url).status_code, 302)
        self.client.force_login(get_user_model().objects.create_user("staff", is_staff=True))
        self.assertEqual(self.client.post(url, self.data).status_code, 403)
        self.assertFalse(Event.objects.exists())

    def test_editor_workflow(self):
        self.client.force_login(self.editor)
        self.assertEqual(self.client.post(reverse("admin:events_event_add"), self.data).status_code, 302)
        event = Event.objects.get()
        self.assertEqual(self.items(), [])
        for action, count in [("publish", 1), ("withdraw", 0)]:
            self.client.post(reverse("admin:events_event_changelist"),
                             {"action": action, "_selected_action": event.pk})
            self.assertEqual(len(self.items()), count)
            if count:
                self.assertEqual(self.items()[0]["titles"], ["Финал"] * 3)
                self.assertEqual(self.items()[0]["price"], 950)
        with self.assertRaises(ProtectedError):
            self.venue.delete()

    def test_poster_and_translations(self):
        self.client.force_login(self.editor)
        stream = BytesIO()
        Image.new("RGB", (10, 10)).save(stream, "PNG")
        photo = SimpleUploadedFile("test.png", stream.getvalue(), "image/png")
        with TemporaryDirectory() as folder, self.settings(MEDIA_ROOT=folder):
            response = self.client.post(reverse("admin:events_event_add"), dict(
                self.data, poster=photo, published="on", title_en="Final", description="</script><b>"))
            self.assertEqual(response.status_code, 302)
            item = self.items()[0]
            self.assertEqual(item["titles"][2], "Final")
            self.assertTrue(item["poster"].startswith("/media/posters/"))
            self.assertNotContains(self.client.get("/"), "</script><b>")

    def test_negative_price(self):
        self.client.force_login(self.editor)
        self.client.post(reverse("admin:events_event_add"), dict(self.data, price=-1))
        self.assertFalse(Event.objects.exists())
