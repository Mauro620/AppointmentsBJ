"use client";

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
      <header className="mb-5 md:mb-8">
        <div>
          <h1 className="font-[var(--font-display)] text-2xl font-bold text-slate-900 md:text-3xl">
            Dashboard de Citas
          </h1>
          <p className="text-sm text-slate-600">Gestion operativa de entregas</p>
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
