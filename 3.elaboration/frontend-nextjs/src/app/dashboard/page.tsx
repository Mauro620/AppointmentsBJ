"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { CreateAppointmentDrawer } from "@/src/components/appointments/CreateAppointmentDrawer";
import { AppointmentList } from "@/src/components/appointments/AppointmentList";
import { useAppointments } from "@/src/hooks/useAppointments";
import { AppointmentStatus } from "@/src/types/models";

export default function DashboardPage() {
  const {
    appointments,
    filters,
    error,
    isLoading,
    totalCount,
    hasNextPage,
    hasPreviousPage,
    options,
    updatingId,
    setFilters,
    createAppointment,
    updateAppointment,
  } = useAppointments({});

  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

  useEffect(() => {
    const openDrawer = () => setIsDrawerOpen(true);
    window.addEventListener("open-create-appointment", openDrawer);
    return () => window.removeEventListener("open-create-appointment", openDrawer);
  }, []);

  const handleStatusChange = async (id: string, status: AppointmentStatus): Promise<void> => {
    await updateAppointment(id, { status });
  };

  return (
    <main className="page-enter py-6 md:py-10">
      <header className="mb-5 flex flex-col gap-3 md:mb-8 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-[var(--font-display)] text-2xl font-bold text-slate-900 md:text-3xl">
            Dashboard de Citas
          </h1>
          <p className="text-sm text-slate-600">Gestion operativa de entregas</p>
        </div>

        <div className="flex w-full flex-wrap gap-3 md:w-auto">
          <button
            type="button"
            onClick={() => setIsDrawerOpen(true)}
            className="neo-button min-h-11 w-full px-4 py-3 text-center text-sm md:w-auto"
          >
            + Anadir cita
          </button>
          <Link href="/reports" className="neo-button min-h-11 w-full px-4 py-3 text-center text-sm md:w-auto">
            Ver reporte
          </Link>
        </div>
      </header>

      <div className="w-full max-w-full overflow-x-hidden">
        <AppointmentList
          appointments={appointments}
          filters={filters}
          isLoading={isLoading}
          error={error}
          updatingId={updatingId}
          totalCount={totalCount}
          hasNextPage={hasNextPage}
          hasPreviousPage={hasPreviousPage}
          onFiltersChange={setFilters}
          onStatusChange={handleStatusChange}
        />
      </div>

      <CreateAppointmentDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onSubmit={createAppointment}
        supplierOptions={options.suppliers}
        productLineOptions={options.product_lines}
      />
    </main>
  );
}
