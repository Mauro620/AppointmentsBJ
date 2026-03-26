import django_filters

from .models import Appointment


class AppointmentFilter(django_filters.FilterSet):
    scheduled_from = django_filters.IsoDateTimeFilter(field_name="scheduled_at", lookup_expr="gte")
    scheduled_to = django_filters.IsoDateTimeFilter(field_name="scheduled_at", lookup_expr="lte")

    class Meta:
        model = Appointment
        fields = ["supplier", "product_line", "status", "scheduled_from", "scheduled_to"]
