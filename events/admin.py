from django.contrib import admin
from django.utils import timezone
from .models import Category, Event, Venue

admin.site.site_header = "ArenaGo KG • Управление"
admin.site.site_title = "ArenaGo KG"
admin.site.index_title = "Управление афишей"


@admin.register(Category, Venue)
class DirectoryAdmin(admin.ModelAdmin):
    search_fields = ("title", "title_ky", "title_en")
    list_display = ("title", "title_ky", "title_en")


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ("title", "date", "time", "venue", "category", "price", "published")
    list_filter = ("published", "category", "venue", "date")
    search_fields = ("title", "title_ky", "title_en", "venue__title")
    date_hierarchy = "date"
    list_select_related = ("category", "venue")
    actions = ("publish", "withdraw")
    fieldsets = (
        ("Событие", {"fields": ("title", "category", "venue", ("date", "time"), "price", "poster", "description")}),
        ("Переводы", {"classes": ("collapse",), "fields": ("title_ky", "description_ky", "title_en", "description_en")}),
        ("Видимость на сайте", {"fields": ("published",), "description": "Снимите флажок, чтобы сохранить черновик."}),
    )

    def change_visibility(self, request, queryset, visible):
        count = queryset.update(published=visible, updated=timezone.now())
        self.message_user(request, f"Обновлено мероприятий: {count}")

    @admin.action(description="Опубликовать на сайте", permissions=["change"])
    def publish(self, request, queryset):
        self.change_visibility(request, queryset, True)

    @admin.action(description="Снять с публикации", permissions=["change"])
    def withdraw(self, request, queryset):
        self.change_visibility(request, queryset, False)
