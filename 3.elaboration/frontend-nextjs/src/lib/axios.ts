import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

let isRefreshing = false;
let pendingRequests: Array<() => void> = [];

const AUTH_ENDPOINTS = [
  "/v1/auth/login/",
  "/v1/auth/register/",
  "/v1/auth/verify-otp/",
  "/v1/auth/refresh/",
  "/v1/auth/logout/",
  "/v1/auth/password-reset/request/",
  "/v1/auth/password-reset/confirm/",
];

const isAuthEndpoint = (url?: string): boolean => {
  if (!url) {
    return false;
  }
  return AUTH_ENDPOINTS.some((endpoint) => url.includes(endpoint));
};

const addPendingRequest = (callback: () => void): void => {
  pendingRequests.push(callback);
};

const executePendingRequests = (): void => {
  pendingRequests.forEach((callback) => callback());
  pendingRequests = [];
};

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (isAuthEndpoint(config.url)) {
    delete config.headers.Authorization;
    return config;
  }

  const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    const status = error.response?.status;
    const shouldSkipRefresh = isAuthEndpoint(originalRequest?.url);

    if (status === 401 && originalRequest && !originalRequest._retry && !shouldSkipRefresh) {
      originalRequest._retry = true;

      if (isRefreshing) {
        return new Promise((resolve) => {
          addPendingRequest(() => resolve(api(originalRequest)));
        });
      }

      isRefreshing = true;

      try {
        const refreshResponse = await api.post("/v1/auth/refresh/");
        const accessToken = (refreshResponse.data as { access_token?: string }).access_token;
        if (accessToken && typeof window !== "undefined") {
          localStorage.setItem("access_token", accessToken);
        }

        executePendingRequests();
        return api(originalRequest);
      } catch (refreshError) {
        if (typeof window !== "undefined") {
          localStorage.removeItem("access_token");
          window.location.href = "/login";
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;
