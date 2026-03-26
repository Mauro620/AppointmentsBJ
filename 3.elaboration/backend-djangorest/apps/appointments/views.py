from datetime import datetime

from django.utils.dateparse import parse_datetime
from drf_spectacular.utils import extend_schema, extend_schema_view
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.request import Request
from rest_framework.response import Response

from .models import Appointment
from .filters import AppointmentFilter
from .serializers import (
    AppointmentReadSerializer,
    AppointmentWriteSerializer,
    PerformanceReportRowSerializer,
)
from .services import AppointmentService


@extend_schema_view(
    list=extend_schema(tags=["Appointments"], responses={200: AppointmentReadSerializer(many=True)}),
    retrieve=extend_schema(tags=["Appointments"], responses={200: AppointmentReadSerializer}),
    create=extend_schema(tags=["Appointments"], request=AppointmentWriteSerializer, responses={201: AppointmentReadSerializer}),
    partial_update=extend_schema(tags=["Appointments"], request=AppointmentWriteSerializer, responses={200: AppointmentReadSerializer}),
    update=extend_schema(tags=["Appointments"], request=AppointmentWriteSerializer, responses={200: AppointmentReadSerializer}),
)
class AppointmentViewSet(viewsets.ModelViewSet):
    queryset = Appointment.objects.select_related("created_by").all().order_by("scheduled_at")
    permission_classes = [permissions.IsAuthenticated]
    filterset_class = AppointmentFilter
    ordering_fields = ["scheduled_at", "created_at"]

    def get_serializer_class(self) -> type[AppointmentWriteSerializer] | type[AppointmentReadSerializer]:
        if self.action in {"list", "retrieve", "performance_report"}:
            return AppointmentReadSerializer
        return AppointmentWriteSerializer

    def create(self, request: Request, *args: object, **kwargs: object) -> Response:
        serializer = AppointmentWriteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        appointment = AppointmentService.create_appointment(serializer.validated_data, request.user)
        return Response(AppointmentReadSerializer(appointment).data, status=status.HTTP_201_CREATED)

    def update(self, request: Request, *args: object, **kwargs: object) -> Response:
        partial = kwargs.pop("partial", False)
        instance = self.get_object()
        serializer = AppointmentWriteSerializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        appointment = AppointmentService.update_appointment(instance, serializer.validated_data)
        return Response(AppointmentReadSerializer(appointment).data, status=status.HTTP_200_OK)

    def destroy(self, request: Request, *args: object, **kwargs: object) -> Response:
        appointment = self.get_object()
        cancelled = AppointmentService.cancel_appointment(appointment)
        return Response(AppointmentReadSerializer(cancelled).data, status=status.HTTP_200_OK)

    @extend_schema(
        tags=["Appointments"],
        parameters=[],
        responses={200: PerformanceReportRowSerializer(many=True)},
        description=(
            "Returns average delivery times grouped by product line using native SQL. "
            "Optional query params: date_from and date_to as ISO-8601 datetimes."
        ),
    )
    @action(detail=False, methods=["get"], url_path="performance-report")
    def performance_report(self, request: Request) -> Response:
        raw_from = request.query_params.get("date_from")
        raw_to = request.query_params.get("date_to")

        date_from: datetime | None = parse_datetime(raw_from) if raw_from else None
        date_to: datetime | None = parse_datetime(raw_to) if raw_to else None

        report = AppointmentService.get_performance_report(date_from=date_from, date_to=date_to)
        return Response(report, status=status.HTTP_200_OK)

    @extend_schema(
        tags=["Appointments"],
        parameters=[],
        responses={200: dict},
        description="Returns distinct suppliers and product lines for autocomplete inputs.",
    )
    @action(detail=False, methods=["get"], url_path="options")
    def options(self, request: Request) -> Response:
        return Response(AppointmentService.get_filter_options(), status=status.HTTP_200_OK)
