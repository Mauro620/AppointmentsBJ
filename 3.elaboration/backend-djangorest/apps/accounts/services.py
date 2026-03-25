import re
from dataclasses import dataclass

from django.conf import settings
from django.contrib.auth import authenticate, get_user_model
from django.core.mail import send_mail
from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import AuthenticationFailed, ValidationError
from rest_framework_simplejwt.tokens import RefreshToken

from .models import AuthOTP, PasswordResetToken, User


UserModel = get_user_model()


@dataclass
class AuthTokens:
    access_token: str
    refresh_token: str


class AccountService:
    PASSWORD_PATTERN = re.compile(r"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$")

    @classmethod
    def validate_password_strength(cls, password: str) -> None:
        if not cls.PASSWORD_PATTERN.match(password):
            raise ValidationError(
                "Password must have at least 8 chars, uppercase, lowercase, number and symbol."
            )

    @staticmethod
    @transaction.atomic
    def register_user(email: str, password: str, full_name: str, role: str) -> User:
        AccountService.validate_password_strength(password)
        normalized_email = email.strip().lower()
        if UserModel.objects.filter(email=normalized_email).exists():
            raise ValidationError("Email already registered")

        user = UserModel.objects.create_user(
            email=normalized_email,
            password=password,
            full_name=full_name,
            role=role,
            is_active=False,
        )
        AccountService.generate_otp(user)
        return user

    @staticmethod
    def generate_otp(user: User) -> AuthOTP:
        otp = AuthOTP.objects.create(
            user=user,
            code=AuthOTP.generate_code(),
            expires_at=AuthOTP.default_expiration(),
        )
        send_mail(
            subject="Your OTP Code",
            message=f"Your OTP code is: {otp.code}",
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[user.email],
            fail_silently=False,
        )
        return otp

    @staticmethod
    @transaction.atomic
    def verify_otp(email: str, code: str) -> User:
        try:
            user = UserModel.objects.get(email=email.strip().lower())
        except UserModel.DoesNotExist as exc:
            raise ValidationError("Invalid credentials") from exc

        otp = (
            AuthOTP.objects.filter(user=user, code=code, is_used=False, expires_at__gt=timezone.now())
            .order_by("-created_at")
            .first()
        )
        if otp is None:
            raise ValidationError("Invalid or expired OTP")

        otp.is_used = True
        otp.save(update_fields=["is_used", "updated_at"])

        if not user.is_active:
            user.is_active = True
            user.save(update_fields=["is_active", "updated_at"])
        return user

    @staticmethod
    def login_user(email: str, password: str) -> tuple[User, AuthTokens]:
        user = authenticate(email=email.strip().lower(), password=password)
        if user is None:
            raise AuthenticationFailed("Invalid email or password")
        if not user.is_active:
            raise AuthenticationFailed("User account is not active")

        refresh = RefreshToken.for_user(user)
        tokens = AuthTokens(access_token=str(refresh.access_token), refresh_token=str(refresh))
        return user, tokens

    @staticmethod
    def rotate_access_token(refresh_token: str) -> str:
        try:
            refresh = RefreshToken(refresh_token)
        except Exception as exc:  # noqa: BLE001
            raise AuthenticationFailed("Invalid refresh token") from exc
        return str(refresh.access_token)

    @staticmethod
    def logout(refresh_token: str | None) -> None:
        if not refresh_token:
            return
        try:
            token = RefreshToken(refresh_token)
            token.blacklist()
        except Exception:
            return

    @staticmethod
    @transaction.atomic
    def request_password_reset(email: str) -> None:
        normalized_email = email.strip().lower()
        user = UserModel.objects.filter(email=normalized_email, is_active=True).first()
        if user is None:
            return

        PasswordResetToken.objects.filter(user=user, is_used=False).update(is_used=True)
        reset_token = PasswordResetToken.objects.create(
            user=user,
            token=PasswordResetToken.create_token(),
            expires_at=PasswordResetToken.default_expiration(),
        )

        reset_link = settings.PASSWORD_RESET_URL.format(token=reset_token.token)
        send_mail(
            subject="Password Reset",
            message=f"Use this link to reset your password: {reset_link}",
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[user.email],
            fail_silently=False,
        )

    @staticmethod
    @transaction.atomic
    def confirm_password_reset(token: str, new_password: str) -> None:
        AccountService.validate_password_strength(new_password)
        reset_record = PasswordResetToken.objects.filter(
            token=token,
            is_used=False,
            expires_at__gt=timezone.now(),
        ).first()
        if reset_record is None:
            raise ValidationError("Invalid or expired reset token")

        user = reset_record.user
        user.set_password(new_password)
        user.save(update_fields=["password", "updated_at"])

        reset_record.is_used = True
        reset_record.save(update_fields=["is_used", "updated_at"])
