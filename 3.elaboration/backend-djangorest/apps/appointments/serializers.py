from rest_framework import serializers

from .models import Appointment


class AppointmentWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Appointment
        fields = (
            "supplier",
            "product_line",
            "scheduled_at",
            "delivered_at",
            "status",
            "observations",
        )


class AppointmentReadSerializer(serializers.ModelSerializer):
    created_by = serializers.UUIDField(read_only=True)

    class Meta:
        model = Appointment
        fields = (
            "id",
            "supplier",
            "product_line",
            "scheduled_at",
            "delivered_at",
            "status",
            "observations",
            "created_by",
            "created_at",
            "updated_at",
        )


class PerformanceReportQuerySerializer(serializers.Serializer):
    date_from = serializers.DateTimeField(required=False)
    date_to = serializers.DateTimeField(required=False)


class PerformanceReportRowSerializer(serializers.Serializer):
    product_line = serializers.CharField()
    total_deliveries = serializers.IntegerField()
    average_hours = serializers.FloatField()
    average_minutes = serializers.FloatField()
