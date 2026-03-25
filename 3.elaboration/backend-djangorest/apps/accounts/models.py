import secrets
import string
from datetime import timedelta

from django.conf import settings
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin
from django.db import models
from django.utils import timezone

from apps.common.models import BaseModel

from .managers import UserManager


class User(BaseModel, AbstractBaseUser, PermissionsMixin):
    class RoleChoices(models.TextChoices):
        ADMIN = "admin", "Admin"
        OPERATOR = "operator", "Operator"
        ANALYST = "analyst", "Analyst"

    email = models.EmailField(unique=True)
    full_name = models.CharField(max_length=150)
    role = models.CharField(max_length=30, choices=RoleChoices.choices, default=RoleChoices.OPERATOR)
    is_active = models.BooleanField(default=False)
    is_staff = models.BooleanField(default=False)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS: list[str] = []

    objects = UserManager()

    def __str__(self) -> str:
        return self.email


class AuthOTP(BaseModel):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="otps")
    code = models.CharField(max_length=6)
    expires_at = models.DateTimeField()
    is_used = models.BooleanField(default=False)

    class Meta:
        indexes = [models.Index(fields=["code", "expires_at"])]

    @classmethod
    def generate_code(cls) -> str:
        return "".join(secrets.choice(string.digits) for _ in range(6))

    @classmethod
    def default_expiration(cls) -> timezone.datetime:
        minutes = settings.OTP_EXPIRATION_MINUTES
        return timezone.now() + timedelta(minutes=minutes)

    def is_valid(self) -> bool:
        return not self.is_used and self.expires_at > timezone.now()


class PasswordResetToken(BaseModel):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="password_resets")
    token = models.CharField(max_length=255, unique=True)
    expires_at = models.DateTimeField()
    is_used = models.BooleanField(default=False)

    class Meta:
        indexes = [models.Index(fields=["token", "expires_at"])]

    @classmethod
    def create_token(cls) -> str:
        return secrets.token_urlsafe(48)

    @classmethod
    def default_expiration(cls) -> timezone.datetime:
        minutes = settings.PASSWORD_RESET_EXPIRATION_MINUTES
        return timezone.now() + timedelta(minutes=minutes)

    def is_valid(self) -> bool:
        return not self.is_used and self.expires_at > timezone.now()
