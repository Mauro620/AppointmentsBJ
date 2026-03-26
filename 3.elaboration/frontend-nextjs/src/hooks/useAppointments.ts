"use client";

import { useCallback, useEffect, useState } from "react";

import {
  AppointmentFilters,
  AppointmentPayload,
  appointmentsService,
} from "@/src/services/appointments.service";
import { Appointment } from "@/src/types/models";

export const useAppointments = (initialFilters: AppointmentFilters = {}) => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [filters, setFilters] = useState<AppointmentFilters>(initialFilters);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const loadAppointments = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await appointmentsService.list(filters);
      setAppointments(response.results);
    } catch {
      setError("No se pudieron cargar las citas");
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  const createAppointment = async (payload: AppointmentPayload): Promise<void> => {
    await appointmentsService.create(payload);
    await loadAppointments();
  };

  const updateAppointment = async (
    id: string,
    payload: Partial<AppointmentPayload>
  ): Promise<void> => {
    await appointmentsService.update(id, payload);
    await loadAppointments();
  };

  useEffect(() => {
    void loadAppointments();
  }, [loadAppointments]);

  return {
    appointments,
    filters,
    isLoading,
    error,
    setFilters,
    loadAppointments,
    createAppointment,
    updateAppointment,
  };
};
