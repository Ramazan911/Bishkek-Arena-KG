from django.core.validators import FileExtensionValidator
from django.db import models


class Named(models.Model):
    title = models.CharField("Название", max_length=200)
    title_ky = models.CharField("Название (Кыргызча)", max_length=200, blank=True)
    title_en = models.CharField("Название (English)", max_length=200, blank=True)

    class Meta:
        abstract = True

    def __str__(self):
        return self.title

    def translations(self):
        return [self.title, self.title_ky or self.title, self.title_en or self.title]


class Category(Named):
    class Meta:
        verbose_name = "категория"
        verbose_name_plural = "Категории"
        ordering = ["pk"]
        constraints = [models.UniqueConstraint(fields=["title"], name="unique_category")]


class Venue(Named):
    address = models.CharField("Адрес", max_length=300, blank=True)

    class Meta:
        verbose_name = "площадка"
        verbose_name_plural = "Площадки"
        ordering = ["title"]


class Event(Named):
    category = models.ForeignKey(Category, models.PROTECT, verbose_name="Категория")
    venue = models.ForeignKey(Venue, models.PROTECT, verbose_name="Площадка")
    date = models.DateField("Дата")
    time = models.TimeField("Начало", blank=True, null=True)
    price = models.PositiveIntegerField("Базовая цена, сом")
    description = models.TextField("Описание", blank=True)
    description_ky = models.TextField("Описание (Кыргызча)", blank=True)
    description_en = models.TextField("Описание (English)", blank=True)
    poster = models.ImageField("Афиша", upload_to="posters/%Y/%m/", blank=True,
                               validators=[FileExtensionValidator(["png","jpg","jpeg","webp"])])
    static_poster = models.CharField(max_length=150, blank=True, editable=False)
    published = models.BooleanField("Опубликовано", default=False)
    updated = models.DateTimeField("Изменено", auto_now=True)

    class Meta:
        verbose_name = "мероприятие"
        verbose_name_plural = "Мероприятия"
        ordering = ["date", "time", "pk"]
        indexes = [models.Index(fields=["published", "date"])]
