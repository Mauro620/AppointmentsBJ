from datetime import datetime, time
from typing import Any

from django.db import connection, transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from .models import Appointment


class AppointmentService:
    ALLOWED_TRANSITIONS: dict[str, set[str]] = {
        Appointment.StatusChoices.SCHEDULED: {
            Appointment.StatusChoices.IN_PROGRESS,
            Appointment.StatusChoices.DELIVERED,
            Appointment.StatusChoices.CANCELLED,
        },
        Appointment.StatusChoices.IN_PROGRESS: {
            Appointment.StatusChoices.DELIVERED,
            Appointment.StatusChoices.CANCELLED,
        },
        Appointment.StatusChoices.DELIVERED: set(),
        Appointment.StatusChoices.CANCELLED: set(),
    }

    @staticmethod
    def validate_scheduled_at(scheduled_at: datetime) -> None:
        if timezone.is_naive(scheduled_at):
            raise ValidationError("scheduled_at must be timezone-aware")
        if scheduled_at < timezone.now():
            raise ValidationError("Cannot schedule appointments in the past")

    @classmethod
    def validate_status_transition(cls, current_status: str, next_status: str) -> None:
        if current_status == next_status:
            return
        allowed = cls.ALLOWED_TRANSITIONS.get(current_status, set())
        if next_status not in allowed:
            raise ValidationError(f"Invalid status transition from {current_status} to {next_status}")

    @classmethod
    @transaction.atomic
    def create_appointment(cls, payload: dict[str, Any], user: Any) -> Appointment:
        scheduled_at = payload["scheduled_at"]
        cls.validate_scheduled_at(scheduled_at)
        return Appointment.objects.create(created_by=user, **payload)

    @classmethod
    @transaction.atomic
    def update_appointment(cls, appointment: Appointment, payload: dict[str, Any]) -> Appointment:
        next_status = payload.get("status", appointment.status)
        cls.validate_status_transition(appointment.status, next_status)

        if "scheduled_at" in payload:
            cls.validate_scheduled_at(payload["scheduled_at"])

        for field, value in payload.items():
            setattr(appointment, field, value)

        if next_status == Appointment.StatusChoices.DELIVERED:
            delivered_at = payload.get("delivered_at") or appointment.delivered_at or timezone.now()
            if delivered_at < appointment.scheduled_at:
                raise ValidationError("delivered_at cannot be earlier than scheduled_at")
            appointment.delivered_at = delivered_at
        if next_status in {Appointment.StatusChoices.CANCELLED, Appointment.StatusChoices.IN_PROGRESS}:
            appointment.delivered_at = None

        appointment.save()
        return appointment

    @staticmethod
    @transaction.atomic
    def cancel_appointment(appointment: Appointment) -> Appointment:
        if appointment.status not in {
            Appointment.StatusChoices.SCHEDULED,
            Appointment.StatusChoices.IN_PROGRESS,
        }:
            raise ValidationError("Only scheduled or in-progress appointments can be cancelled")
        appointment.status = Appointment.StatusChoices.CANCELLED
        appointment.delivered_at = None
        appointment.save(update_fields=["status", "delivered_at", "updated_at"])
        return appointment

    @staticmethod
    def _parse_report_bounds(
        date_from: datetime | None,
        date_to: datetime | None,
    ) -> tuple[datetime | None, datetime | None]:
        if date_from is not None and timezone.is_naive(date_from):
            date_from = timezone.make_aware(date_from, timezone.get_current_timezone())
        if date_to is not None and timezone.is_naive(date_to):
            date_to = timezone.make_aware(date_to, timezone.get_current_timezone())

        if date_from is not None and date_to is not None and date_from > date_to:
            raise ValidationError("date_from cannot be greater than date_to")

        if date_from is not None:
            date_from = datetime.combine(date_from.date(), time.min, tzinfo=date_from.tzinfo)
        if date_to is not None:
            date_to = datetime.combine(date_to.date(), time.max, tzinfo=date_to.tzinfo)
        return date_from, date_to

    @staticmethod
    def get_performance_report(
        date_from: datetime | None,
        date_to: datetime | None,
    ) -> list[dict[str, Any]]:
        date_from, date_to = AppointmentService._parse_report_bounds(date_from, date_to)

        sql = """
            SELECT
                product_line,
                COUNT(*) AS total_deliveries,
                ROUND((AVG(EXTRACT(EPOCH FROM (delivered_at - scheduled_at))) / 3600.0)::numeric, 2) AS average_hours,
                ROUND((AVG(EXTRACT(EPOCH FROM (delivered_at - scheduled_at))) / 60.0)::numeric, 2) AS average_minutes
            FROM appointments_appointment
            WHERE status = %s
              AND delivered_at IS NOT NULL
                            AND delivered_at >= scheduled_at
              AND (%s IS NULL OR scheduled_at >= %s)
              AND (%s IS NULL OR scheduled_at <= %s)
            GROUP BY product_line
            ORDER BY product_line ASC;
        """
        params = [
            Appointment.StatusChoices.DELIVERED,
            date_from,
            date_from,
            date_to,
            date_to,
        ]

        with connection.cursor() as cursor:
            cursor.execute(sql, params)
            rows = cursor.fetchall()

        return [
            {
                "product_line": row[0],
                "total_deliveries": row[1],
                "average_hours": float(row[2]),
                "average_minutes": float(row[3]),
            }
            for row in rows
        ]

    @staticmethod
    def get_filter_options() -> dict[str, list[str]]:
        suppliers = [choice[0] for choice in Appointment.SupplierChoices.choices]
        product_lines = [choice[0] for choice in Appointment.ProductLineChoices.choices]
        return {
            "suppliers": suppliers,
            "product_lines": product_lines,
        }
