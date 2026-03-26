"use client";

import { useCallback, useEffect, useState } from "react";

import {
  AppointmentFilters,
  AppointmentOptions,
  AppointmentPayload,
  appointmentsService,
} from "@/src/services/appointments.service";
import { Appointment } from "@/src/types/models";

export const useAppointments = (initialFilters: AppointmentFilters = {}) => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [filters, setFilters] = useState<AppointmentFilters>({ page: 1, ...initialFilters });
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [hasNextPage, setHasNextPage] = useState<boolean>(false);
  const [hasPreviousPage, setHasPreviousPage] = useState<boolean>(false);
  const [options, setOptions] = useState<AppointmentOptions>({
    suppliers: [],
    product_lines: [],
  });
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadAppointments = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await appointmentsService.list(filters);
      const sorted = [...response.results].sort(
        (a, b) => new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime()
      );
      setAppointments(sorted);
      setTotalCount(response.count);
      setHasNextPage(Boolean(response.next));
      setHasPreviousPage(Boolean(response.previous));
    } catch {
      setError("No se pudieron cargar las citas");
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  const createAppointment = async (payload: AppointmentPayload): Promise<void> => {
    await appointmentsService.create(payload);
    await loadAppointments();
    const appointmentOptions = await appointmentsService.options();
    setOptions(appointmentOptions);
  };

  const updateAppointment = async (
    id: string,
    payload: Partial<AppointmentPayload>
  ): Promise<void> => {
    setUpdatingId(id);
    try {
      await appointmentsService.update(id, payload);
      await loadAppointments();
    } finally {
      setUpdatingId(null);
    }
  };

  const loadOptions = useCallback(async (): Promise<void> => {
    try {
      const appointmentOptions = await appointmentsService.options();
      setOptions(appointmentOptions);
    } catch {
      setOptions({ suppliers: [], product_lines: [] });
    }
  }, []);

  useEffect(() => {
    void loadAppointments();
    void loadOptions();
  }, [loadAppointments, loadOptions]);

  return {
    appointments,
    filters,
    totalCount,
    hasNextPage,
    hasPreviousPage,
    isLoading,
    error,
    options,
    updatingId,
    setFilters,
    loadAppointments,
    loadOptions,
    createAppointment,
    updateAppointment,
  };
};
