"use client";

import { AppointmentCard } from "@/src/components/appointments/AppointmentCard";
import { Appointment } from "@/src/types/models";

interface AppointmentListProps {
  appointments: Appointment[];
  isLoading: boolean;
  error: string | null;
  updatingId: string | null;
  filters: {
    supplier?: string;
    product_line?: string;
    status?: string;
  };
  onFiltersChange: (filters: {
    supplier?: string;
    product_line?: string;
    status?: string;
  }) => void;
  onStatusChange: (id: string, status: Appointment["status"]) => Promise<void>;
}

const statusPills = [
  { value: "", label: "Todas" },
  { value: "scheduled", label: "Programada" },
  { value: "delivered", label: "Entregada" },
  { value: "cancelled", label: "Cancelada" },
];

export const AppointmentList = ({
  appointments,
  isLoading,
  error,
  updatingId,
  filters,
  onFiltersChange,
  onStatusChange,
}: AppointmentListProps) => {
  return (
    <section className="w-full max-w-full space-y-4 overflow-x-hidden md:space-y-6">
      <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
        {statusPills.map((pill) => {
          const isActive = (filters.status ?? "") === pill.value;
          return (
            <button
              key={pill.value || "all"}
              type="button"
              onClick={() => onFiltersChange({ ...filters, status: pill.value || undefined })}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
                isActive
                  ? "neo-inset text-slate-900"
                  : "bg-[var(--neo-surface)] text-slate-600 shadow-[8px_8px_16px_var(--neo-shadow-dark),-8px_-8px_16px_var(--neo-shadow-light)]"
              }`}
            >
              {pill.label}
            </button>
          );
        })}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <input
          className="neo-inset w-full rounded-2xl border-0 px-4 py-3 text-sm text-slate-900 outline-none"
          placeholder="Proveedor"
          value={filters.supplier ?? ""}
          onChange={(event) => onFiltersChange({ ...filters, supplier: event.target.value || undefined })}
        />
        <input
          className="neo-inset w-full rounded-2xl border-0 px-4 py-3 text-sm text-slate-900 outline-none"
          placeholder="Sublinea"
          value={filters.product_line ?? ""}
          onChange={(event) =>
            onFiltersChange({ ...filters, product_line: event.target.value || undefined })
          }
        />
      </div>

      {isLoading && (
        <div className="neo-card rounded-3xl bg-[var(--neo-surface)] p-5 text-sm text-slate-700">
          Cargando citas...
        </div>
      )}

      {error && (
        <div className="rounded-3xl border border-rose-300 bg-rose-100 p-5 text-sm text-rose-900 shadow-[12px_12px_24px_rgba(230,180,180,0.5),-12px_-12px_24px_rgba(255,255,255,0.8)]">
          {error}
        </div>
      )}

      {!isLoading && appointments.length === 0 && !error && (
        <div className="neo-card rounded-3xl bg-[var(--neo-surface)] p-5 text-sm text-slate-600">
          No hay citas para los filtros seleccionados.
        </div>
      )}

      <div className="grid gap-4">
        {appointments.map((appointment) => (
          <AppointmentCard
            key={appointment.id}
            appointment={appointment}
            onStatusChange={onStatusChange}
            isUpdating={updatingId === appointment.id}
          />
        ))}
      </div>
    </section>
  );
};
