"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { authService, LoginPayload, RegisterPayload, VerifyOtpPayload } from "@/src/services/auth.service";
import { User } from "@/src/types/models";

export interface AuthState {
  user: User | null;
  isLoading: boolean;
  error: string | null;
}

export const useAuth = () => {
  const router = useRouter();
  const [state, setState] = useState<AuthState>({
    user: null,
    isLoading: false,
    error: null,
  });

  const login = async (payload: LoginPayload): Promise<void> => {
    setState((previous) => ({ ...previous, isLoading: true, error: null }));
    try {
      const response = await authService.login(payload);
      localStorage.setItem("access_token", response.tokens.access_token);
      setState({ user: response.user, isLoading: false, error: null });
      router.push("/dashboard");
    } catch {
      setState((previous) => ({ ...previous, isLoading: false, error: "Credenciales invalidas" }));
    }
  };

  const register = async (payload: RegisterPayload): Promise<void> => {
    setState((previous) => ({ ...previous, isLoading: true, error: null }));
    try {
      await authService.register(payload);
      setState((previous) => ({ ...previous, isLoading: false }));
      router.push("/login");
    } catch {
      setState((previous) => ({ ...previous, isLoading: false, error: "No se pudo registrar" }));
    }
  };

  const verifyOtp = async (payload: VerifyOtpPayload): Promise<void> => {
    setState((previous) => ({ ...previous, isLoading: true, error: null }));
    try {
      const user = await authService.verifyOtp(payload);
      setState({ user, isLoading: false, error: null });
    } catch {
      setState((previous) => ({ ...previous, isLoading: false, error: "OTP invalido o expirado" }));
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await authService.logout();
    } catch {
      // If backend logout fails due to expired credentials, still clear local client auth state.
    } finally {
      localStorage.removeItem("access_token");
      setState({ user: null, isLoading: false, error: null });
      router.push("/login");
    }
  };

  return { ...state, login, register, verifyOtp, logout };
};
