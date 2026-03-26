"use client";

import { useCallback, useEffect, useState } from "react";

import { ReportFilters, reportsService } from "@/src/services/reports.service";
import { ReportRow } from "@/src/types/models";

export const useReports = (initialFilters: ReportFilters = {}) => {
  const [rows, setRows] = useState<ReportRow[]>([]);
  const [filters, setFilters] = useState<ReportFilters>(initialFilters);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const loadReport = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await reportsService.getPerformance(filters);
      setRows(response);
    } catch {
      setError("No fue posible consultar el reporte");
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    void loadReport();
  }, [loadReport]);

  return { rows, filters, setFilters, isLoading, error, loadReport };
};
