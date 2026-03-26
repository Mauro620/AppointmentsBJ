"use client";

import Link from "next/link";

import { AppointmentForm } from "@/src/components/appointments/AppointmentForm";
import { AppointmentList } from "@/src/components/appointments/AppointmentList";
import { useAppointments } from "@/src/hooks/useAppointments";

export default function DashboardPage() {
  const {
    appointments,
    filters,
    error,
    isLoading,
    setFilters,
    createAppointment,
  } = useAppointments({});

  return (
    <main className="page-enter py-6 md:py-10">
      <header className="mb-5 flex flex-col gap-3 md:mb-8 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-[var(--font-display)] text-2xl font-bold text-slate-700 md:text-3xl">
            Dashboard de Citas
          </h1>
          <p className="text-sm text-[var(--text-muted)]">Gestion operativa de entregas</p>
        </div>

        <Link href="/reports" className="neo-button w-full px-4 py-3 text-center text-sm md:w-auto">
          Ver reporte
        </Link>
      </header>

      <div className="grid gap-5 md:grid-cols-[2fr_1fr] md:items-start">
        <div className="w-full">
          <AppointmentList
            appointments={appointments}
            filters={filters}
            isLoading={isLoading}
            error={error}
            onFiltersChange={setFilters}
          />
        </div>

        <div className="w-full">
          <AppointmentForm onSubmit={createAppointment} />
        </div>
      </div>
    </main>
  );
}
