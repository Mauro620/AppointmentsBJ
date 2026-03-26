import api from "@/src/lib/axios";
import { Appointment, PaginatedResponse } from "@/src/types/models";

export interface AppointmentFilters {
  supplier?: string;
  product_line?: string;
  status?: string;
  scheduled_from?: string;
  scheduled_to?: string;
  page?: number;
}

export interface AppointmentOptions {
  suppliers: string[];
  product_lines: string[];
}

export type AppointmentPayload = Omit<
  Appointment,
  "id" | "created_at" | "updated_at" | "created_by"
>;

export const appointmentsService = {
  async list(filters: AppointmentFilters): Promise<PaginatedResponse<Appointment>> {
    const response = await api.get<PaginatedResponse<Appointment>>("/v1/appointments/", {
      params: { ...filters, ordering: "scheduled_at" },
    });
    return response.data;
  },

  async options(): Promise<AppointmentOptions> {
    const response = await api.get<AppointmentOptions>("/v1/appointments/options/");
    return response.data;
  },

  async create(payload: AppointmentPayload): Promise<Appointment> {
    const response = await api.post<Appointment>("/v1/appointments/", payload);
    return response.data;
  },

  async update(id: string, payload: Partial<AppointmentPayload>): Promise<Appointment> {
    const response = await api.patch<Appointment>(`/v1/appointments/${id}/`, payload);
    return response.data;
  },
};
