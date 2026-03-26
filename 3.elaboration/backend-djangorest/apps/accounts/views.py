from datetime import timedelta

from django.conf import settings
from django.utils import timezone
from drf_spectacular.utils import OpenApiResponse, extend_schema
from rest_framework import permissions, status
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import (
    LoginResponseSerializer,
    LoginSerializer,
    MessageSerializer,
    OTPVerifySerializer,
    PasswordResetConfirmSerializer,
    PasswordResetRequestSerializer,
    RefreshResponseSerializer,
    RegisterSerializer,
    UserReadSerializer,
)
from .services import AccountService


def set_auth_cookies(response: Response, access_token: str, refresh_token: str) -> None:
    secure = settings.SIMPLE_JWT["AUTH_COOKIE_SECURE"]
    samesite = settings.SIMPLE_JWT["AUTH_COOKIE_SAMESITE"]
    response.set_cookie(
        key=settings.SIMPLE_JWT["AUTH_COOKIE"],
        value=access_token,
        httponly=True,
        secure=secure,
        samesite=samesite,
        max_age=int(timedelta(minutes=settings.JWT_ACCESS_MINUTES).total_seconds()),
    )
    response.set_cookie(
        key=settings.SIMPLE_JWT["AUTH_COOKIE_REFRESH"],
        value=refresh_token,
        httponly=True,
        secure=secure,
        samesite=samesite,
        max_age=int(timedelta(days=settings.JWT_REFRESH_DAYS).total_seconds()),
    )


def clear_auth_cookies(response: Response) -> None:
    response.delete_cookie(settings.SIMPLE_JWT["AUTH_COOKIE"])
    response.delete_cookie(settings.SIMPLE_JWT["AUTH_COOKIE_REFRESH"])


class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    @extend_schema(
        tags=["Auth"],
        auth=[],
        request=RegisterSerializer,
        responses={201: UserReadSerializer, 400: OpenApiResponse(description="Validation error")},
    )
    def post(self, request: Request) -> Response:
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = AccountService.register_user(**serializer.validated_data)
        return Response(UserReadSerializer(user).data, status=status.HTTP_201_CREATED)


class VerifyOTPView(APIView):
    permission_classes = [permissions.AllowAny]

    @extend_schema(tags=["Auth"], auth=[], request=OTPVerifySerializer, responses={200: UserReadSerializer})
    def post(self, request: Request) -> Response:
        serializer = OTPVerifySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = AccountService.verify_otp(**serializer.validated_data)
        return Response(UserReadSerializer(user).data, status=status.HTTP_200_OK)


class LoginView(APIView):
    permission_classes = [permissions.AllowAny]

    @extend_schema(tags=["Auth"], auth=[], request=LoginSerializer, responses={200: LoginResponseSerializer})
    def post(self, request: Request) -> Response:
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user, tokens = AccountService.login_user(**serializer.validated_data)

        payload = {
            "user": UserReadSerializer(user).data,
            "tokens": {
                "access_token": tokens.access_token,
                "refresh_token": tokens.refresh_token,
                "token_type": "Bearer",
            },
            "last_login_at": timezone.now().isoformat(),
        }
        response = Response(payload, status=status.HTTP_200_OK)
        set_auth_cookies(response, tokens.access_token, tokens.refresh_token)
        return response


class RefreshTokenView(APIView):
    permission_classes = [permissions.AllowAny]

    @extend_schema(tags=["Auth"], auth=[], request=None, responses={200: RefreshResponseSerializer})
    def post(self, request: Request) -> Response:
        refresh_token = request.COOKIES.get(settings.SIMPLE_JWT["AUTH_COOKIE_REFRESH"])
        access_token = AccountService.rotate_access_token(refresh_token or "")

        response = Response(
            {
                "detail": "Token refreshed",
                "access_token": access_token,
                "token_type": "Bearer",
            },
            status=status.HTTP_200_OK,
        )
        response.set_cookie(
            key=settings.SIMPLE_JWT["AUTH_COOKIE"],
            value=access_token,
            httponly=True,
            secure=settings.SIMPLE_JWT["AUTH_COOKIE_SECURE"],
            samesite=settings.SIMPLE_JWT["AUTH_COOKIE_SAMESITE"],
            max_age=int(timedelta(minutes=settings.JWT_ACCESS_MINUTES).total_seconds()),
        )
        return response


class LogoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @extend_schema(tags=["Auth"], request=None, responses={200: MessageSerializer})
    def post(self, request: Request) -> Response:
        refresh_token = request.COOKIES.get(settings.SIMPLE_JWT["AUTH_COOKIE_REFRESH"])
        AccountService.logout(refresh_token)

        response = Response({"detail": "Session closed"}, status=status.HTTP_200_OK)
        clear_auth_cookies(response)
        return response


class PasswordResetRequestView(APIView):
    permission_classes = [permissions.AllowAny]

    @extend_schema(tags=["Auth"], auth=[], request=PasswordResetRequestSerializer, responses={200: MessageSerializer})
    def post(self, request: Request) -> Response:
        serializer = PasswordResetRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        AccountService.request_password_reset(**serializer.validated_data)
        return Response(
            {"detail": "If the account exists, a reset link was sent"},
            status=status.HTTP_200_OK,
        )


class PasswordResetConfirmView(APIView):
    permission_classes = [permissions.AllowAny]

    @extend_schema(tags=["Auth"], auth=[], request=PasswordResetConfirmSerializer, responses={200: MessageSerializer})
    def post(self, request: Request) -> Response:
        serializer = PasswordResetConfirmSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        AccountService.confirm_password_reset(**serializer.validated_data)
        return Response({"detail": "Password updated"}, status=status.HTTP_200_OK)
