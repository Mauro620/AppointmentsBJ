from django.contrib import admin

from .models import Appointment


@admin.register(Appointment)
class AppointmentAdmin(admin.ModelAdmin):
    list_display = ("supplier", "product_line", "scheduled_at", "delivered_at", "status", "created_by")
    list_filter = ("supplier", "product_line", "status")
    search_fields = ("supplier", "product_line", "created_by__email")
