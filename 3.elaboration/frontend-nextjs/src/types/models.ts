export type AppointmentStatus = "scheduled" | "in_progress" | "delivered" | "cancelled";

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: "admin" | "operator" | "analyst";
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Appointment {
  id: string;
  supplier: string;
  product_line: string;
  scheduled_at: string;
  delivered_at: string | null;
  status: AppointmentStatus;
  observations: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface LoginResponse {
  user: User;
  tokens: {
    access_token: string;
    refresh_token: string;
    token_type: "Bearer";
  };
}

export interface ReportRow {
  product_line: string;
  total_deliveries: number;
  average_hours: number;
  average_minutes: number;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}
