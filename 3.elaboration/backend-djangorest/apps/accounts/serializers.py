from django.conf import settings
from rest_framework import serializers

from .models import User


class UserReadSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ("id", "email", "full_name", "role", "is_active", "created_at", "updated_at")


class TokenPairSerializer(serializers.Serializer):
    access_token = serializers.CharField()
    refresh_token = serializers.CharField()
    token_type = serializers.CharField(default="Bearer")


class LoginResponseSerializer(serializers.Serializer):
    user = UserReadSerializer()
    tokens = TokenPairSerializer()


class RefreshResponseSerializer(serializers.Serializer):
    detail = serializers.CharField()
    access_token = serializers.CharField()
    token_type = serializers.CharField(default="Bearer")


class RegisterSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)
    full_name = serializers.CharField(max_length=150)
    role = serializers.ChoiceField(choices=User.RoleChoices.choices, required=False, default=User.RoleChoices.OPERATOR)


class OTPVerifySerializer(serializers.Serializer):
    email = serializers.EmailField()
    code = serializers.RegexField(regex=r"^\d{6}$")


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)


class RefreshSerializer(serializers.Serializer):
    refresh_token = serializers.CharField(required=False, allow_blank=True)


class PasswordResetRequestSerializer(serializers.Serializer):
    email = serializers.EmailField()


class PasswordResetConfirmSerializer(serializers.Serializer):
    token = serializers.CharField(max_length=255)
    new_password = serializers.CharField(write_only=True)


class MessageSerializer(serializers.Serializer):
    detail = serializers.CharField()


class TokenCookieNamesSerializer(serializers.Serializer):
    access_cookie_name = serializers.CharField(default=settings.SIMPLE_JWT["AUTH_COOKIE"])
    refresh_cookie_name = serializers.CharField(default=settings.SIMPLE_JWT["AUTH_COOKIE_REFRESH"])
