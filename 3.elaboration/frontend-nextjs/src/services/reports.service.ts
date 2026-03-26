import api from "@/src/lib/axios";
import { ReportRow } from "@/src/types/models";

export interface ReportFilters {
  date_from?: string;
  date_to?: string;
}

export const reportsService = {
  async getPerformance(filters: ReportFilters): Promise<ReportRow[]> {
    const response = await api.get<ReportRow[]>("/v1/appointments/performance-report/", {
      params: filters,
    });
    return response.data;
  },
};
