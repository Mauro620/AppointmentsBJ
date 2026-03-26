from django.conf import settings
from django.db import models

from apps.common.models import BaseModel


class Appointment(BaseModel):
    class SupplierChoices(models.TextChoices):
        A = "A", "Proveedor A"
        B = "B", "Proveedor B"
        C = "C", "Proveedor C"

    class ProductLineChoices(models.TextChoices):
        T_SHIRTS = "Camisetas", "Camisetas"
        PANTS = "Pantalones", "Pantalones"
        SHOES = "Zapatos", "Zapatos"
        ACCESSORIES = "Accesorios", "Accesorios"

    class StatusChoices(models.TextChoices):
        SCHEDULED = "scheduled", "Programada"
        IN_PROGRESS = "in_progress", "En proceso"
        DELIVERED = "delivered", "Entregada"
        CANCELLED = "cancelled", "Cancelada"

    supplier = models.CharField(max_length=120, choices=SupplierChoices.choices)
    product_line = models.CharField(max_length=20, choices=ProductLineChoices.choices)
    scheduled_at = models.DateTimeField()
    delivered_at = models.DateTimeField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=StatusChoices.choices, default=StatusChoices.SCHEDULED)
    observations = models.TextField(null=True, blank=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="appointments",
    )

    class Meta:
        ordering = ("scheduled_at",)
        indexes = [
            models.Index(fields=["scheduled_at"]),
            models.Index(fields=["status"]),
        ]

    def __str__(self) -> str:
        return f"{self.supplier} - {self.product_line} ({self.status})"
