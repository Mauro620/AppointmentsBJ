from datetime import timedelta

from django.contrib.auth import get_user_model
from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from apps.appointments.models import Appointment


class AppointmentApiTests(APITestCase):
    def setUp(self) -> None:
        user_model = get_user_model()
        self.user = user_model.objects.create_user(
            email="tester@retail.local",
            password="StrongPass123!",
            full_name="Tester User",
            role="operator",
            is_active=True,
        )

    def test_cannot_create_appointment_in_past(self) -> None:
        self.client.force_authenticate(user=self.user)
        payload = {
            "supplier": "Proveedor A",
            "product_line": "Camisetas",
            "scheduled_at": (timezone.now() - timedelta(hours=2)).isoformat(),
            "status": Appointment.StatusChoices.SCHEDULED,
            "delivered_at": None,
            "observations": "Intento invalido",
        }

        response = self.client.post("/api/v1/appointments/", payload, format="json")

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_cannot_transition_from_delivered_to_scheduled(self) -> None:
        self.client.force_authenticate(user=self.user)
        appointment = Appointment.objects.create(
            supplier="Proveedor B",
            product_line="Pantalones",
            scheduled_at=timezone.now() - timedelta(days=1),
            delivered_at=timezone.now() - timedelta(hours=12),
            status=Appointment.StatusChoices.DELIVERED,
            observations="Ya entregada",
            created_by=self.user,
        )

        response = self.client.patch(
            f"/api/v1/appointments/{appointment.id}/",
            {"status": Appointment.StatusChoices.SCHEDULED},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_unauthenticated_user_gets_401_in_protected_endpoint(self) -> None:
        response = self.client.get("/api/v1/appointments/")

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_performance_report_returns_expected_fields(self) -> None:
        self.client.force_authenticate(user=self.user)
        scheduled_at = timezone.now() - timedelta(hours=3)
        Appointment.objects.create(
            supplier="Proveedor C",
            product_line="Accesorios",
            scheduled_at=scheduled_at,
            delivered_at=scheduled_at + timedelta(hours=1),
            status=Appointment.StatusChoices.DELIVERED,
            observations="Entrega de prueba",
            created_by=self.user,
        )

        date_from = (timezone.now() - timedelta(days=2)).isoformat()
        date_to = (timezone.now() + timedelta(days=1)).isoformat()

        response = self.client.get(
            f"{reverse('appointments-performance-report')}?date_from={date_from}&date_to={date_to}"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIsInstance(response.data, list)
        self.assertGreaterEqual(len(response.data), 1)

        first_row = response.data[0]
        self.assertIn("product_line", first_row)
        self.assertIn("total_deliveries", first_row)
        self.assertIn("average_hours", first_row)
        self.assertIn("average_minutes", first_row)
