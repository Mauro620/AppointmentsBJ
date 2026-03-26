import random
from datetime import timedelta

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from apps.appointments.models import Appointment


class Command(BaseCommand):
    help = "Seed users and appointments data"

    @transaction.atomic
    def handle(self, *args: object, **options: object) -> None:
        user_model = get_user_model()

        users_payload = [
            {
                "email": "admin@retail.local",
                "full_name": "Retail Admin",
                "role": "admin",
                "password": "Admin123!",
                "is_staff": True,
                "is_superuser": True,
                "is_active": True,
            },
            {
                "email": "operator1@retail.local",
                "full_name": "Operator One",
                "role": "operator",
                "password": "Operator123!",
                "is_active": True,
            },
            {
                "email": "analyst1@retail.local",
                "full_name": "Analyst One",
                "role": "analyst",
                "password": "Analyst123!",
                "is_active": True,
            },
        ]

        users = []
        for payload in users_payload:
            email = payload["email"]
            defaults = {k: v for k, v in payload.items() if k not in {"email", "password"}}
            user, created = user_model.objects.get_or_create(email=email, defaults=defaults)
            if created:
                user.set_password(payload["password"])
                user.save(update_fields=["password", "updated_at"])
            users.append(user)

        suppliers = [choice[0] for choice in Appointment.SupplierChoices.choices]
        product_lines = [choice[0] for choice in Appointment.ProductLineChoices.choices]

        existing_count = Appointment.objects.count()
        to_create = max(0, 20 - existing_count)
        now = timezone.now()

        for _ in range(to_create):
            scheduled_at = now + timedelta(hours=random.randint(1, 120))
            status = random.choice(
                [
                    Appointment.StatusChoices.SCHEDULED,
                    Appointment.StatusChoices.IN_PROGRESS,
                    Appointment.StatusChoices.DELIVERED,
                    Appointment.StatusChoices.CANCELLED,
                ]
            )
            delivered_at = None
            if status == Appointment.StatusChoices.DELIVERED:
                delivered_at = scheduled_at + timedelta(minutes=random.randint(10, 300))

            Appointment.objects.create(
                supplier=random.choice(suppliers),
                product_line=random.choice(product_lines),
                scheduled_at=scheduled_at,
                delivered_at=delivered_at,
                status=status,
                observations="Seed data generated for technical test",
                created_by=random.choice(users),
            )

        self.stdout.write(self.style.SUCCESS("Seed completed successfully"))
