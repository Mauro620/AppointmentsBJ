import api from "@/src/lib/axios";
import { LoginResponse, User } from "@/src/types/models";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  full_name: string;
  role: "admin" | "operator" | "analyst";
}

export interface VerifyOtpPayload {
  email: string;
  code: string;
}

export const authService = {
  async login(payload: LoginPayload): Promise<LoginResponse> {
    const response = await api.post<LoginResponse>("/v1/auth/login/", payload);
    return response.data;
  },

  async register(payload: RegisterPayload): Promise<User> {
    const response = await api.post<User>("/v1/auth/register/", payload);
    return response.data;
  },

  async verifyOtp(payload: VerifyOtpPayload): Promise<User> {
    const response = await api.post<User>("/v1/auth/verify-otp/", payload);
    return response.data;
  },

  async logout(): Promise<void> {
    await api.post("/v1/auth/logout/");
  },
};
