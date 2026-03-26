"use client";

import { useState } from "react";

import { AppointmentCard } from "@/src/components/appointments/AppointmentCard";
import { Appointment } from "@/src/types/models";

interface AppointmentListProps {
  appointments: Appointment[];
  isLoading: boolean;
  error: string | null;
  updatingId: string | null;
  totalCount: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  filters: {
    supplier?: string;
    product_line?: string;
    status?: string;
    scheduled_from?: string;
    scheduled_to?: string;
    page?: number;
  };
  onFiltersChange: (filters: {
    supplier?: string;
    product_line?: string;
    status?: string;
    scheduled_from?: string;
    scheduled_to?: string;
    page?: number;
  }) => void;
  onStatusChange: (id: string, status: Appointment["status"]) => Promise<void>;
}

const statusPills = [
  { value: "", label: "Todas" },
  { value: "scheduled", label: "Programada" },
  { value: "in_progress", label: "En proceso" },
  { value: "delivered", label: "Entregada" },
  { value: "cancelled", label: "Cancelada" },
];

export const AppointmentList = ({
  appointments,
  isLoading,
  error,
  updatingId,
  totalCount,
  hasNextPage,
  hasPreviousPage,
  filters,
  onFiltersChange,
  onStatusChange,
}: AppointmentListProps) => {
  const page = filters.page ?? 1;
  const [showDateFilters, setShowDateFilters] = useState<boolean>(false);

  const toIsoDateTime = (date: string, isEnd: boolean): string | undefined => {
    if (!date) {
      return undefined;
    }
    return `${date}T${isEnd ? "23:59:59" : "00:00:00"}`;
  };

  const fromDateValue = filters.scheduled_from ? filters.scheduled_from.slice(0, 10) : "";
  const toDateValue = filters.scheduled_to ? filters.scheduled_to.slice(0, 10) : "";

  return (
    <section className="w-full max-w-full space-y-4 overflow-x-hidden md:space-y-6">
      <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
        {statusPills.map((pill) => {
          const isActive = (filters.status ?? "") === pill.value;
          return (
            <button
              key={pill.value || "all"}
              type="button"
              onClick={() => onFiltersChange({ ...filters, status: pill.value || undefined, page: 1 })}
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

      <div className="grid gap-2 sm:grid-cols-2">
        <input
          className="neo-inset w-full rounded-2xl border-0 px-4 py-3 text-sm text-slate-900 outline-none"
          placeholder="Proveedor"
          value={filters.supplier ?? ""}
          onChange={(event) =>
            onFiltersChange({ ...filters, supplier: event.target.value || undefined, page: 1 })
          }
        />
        <input
          className="neo-inset w-full rounded-2xl border-0 px-4 py-3 text-sm text-slate-900 outline-none"
          placeholder="Sublinea"
          value={filters.product_line ?? ""}
          onChange={(event) =>
            onFiltersChange({ ...filters, product_line: event.target.value || undefined, page: 1 })
          }
        />
      </div>

      <div className="rounded-2xl bg-[var(--neo-surface)] p-3 shadow-[8px_8px_16px_var(--neo-shadow-dark),-8px_-8px_16px_var(--neo-shadow-light)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
            Rango de fecha programada
          </p>
          <button
            type="button"
            className="neo-button min-h-11 rounded-xl px-3 text-xs font-semibold"
            onClick={() => setShowDateFilters((value) => !value)}
          >
            {showDateFilters ? "Ocultar" : "Mostrar"}
          </button>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          Usa estas fechas para filtrar citas por dia programado (desde/hasta).
        </p>

        {showDateFilters && (
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Desde</label>
              <input
                className="neo-inset w-full rounded-2xl border-0 px-4 py-3 text-sm text-slate-900 outline-none"
                type="date"
                value={fromDateValue}
                onChange={(event) =>
                  onFiltersChange({
                    ...filters,
                    scheduled_from: toIsoDateTime(event.target.value, false),
                    page: 1,
                  })
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Hasta</label>
              <input
                className="neo-inset w-full rounded-2xl border-0 px-4 py-3 text-sm text-slate-900 outline-none"
                type="date"
                value={toDateValue}
                onChange={(event) =>
                  onFiltersChange({
                    ...filters,
                    scheduled_to: toIsoDateTime(event.target.value, true),
                    page: 1,
                  })
                }
              />
            </div>
          </div>
        )}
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

      {!isLoading && appointments.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[var(--neo-surface)] px-4 py-3 shadow-[8px_8px_16px_var(--neo-shadow-dark),-8px_-8px_16px_var(--neo-shadow-light)]">
          <p className="text-sm text-slate-700">Total: {totalCount}</p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="neo-button min-h-11 rounded-xl px-3 text-sm disabled:opacity-60"
              disabled={!hasPreviousPage}
              onClick={() => onFiltersChange({ ...filters, page: Math.max(page - 1, 1) })}
            >
              Anterior
            </button>
            <span className="text-sm font-semibold text-slate-700">Pagina {page}</span>
            <button
              type="button"
              className="neo-button min-h-11 rounded-xl px-3 text-sm disabled:opacity-60"
              disabled={!hasNextPage}
              onClick={() => onFiltersChange({ ...filters, page: page + 1 })}
            >
              Siguiente
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
