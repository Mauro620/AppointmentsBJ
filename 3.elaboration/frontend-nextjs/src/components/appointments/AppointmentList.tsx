"use client";

import { Appointment } from "@/src/types/models";

interface AppointmentListProps {
  appointments: Appointment[];
  isLoading: boolean;
  error: string | null;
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
}

const statusStyles: Record<string, string> = {
  scheduled: "bg-amber-100 text-amber-700",
  delivered: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-rose-100 text-rose-700",
};

export const AppointmentList = ({
  appointments,
  isLoading,
  error,
  filters,
  onFiltersChange,
}: AppointmentListProps) => {
  return (
    <section className="w-full space-y-4 md:space-y-6">
      <div className="grid gap-3 md:grid-cols-3">
        <input
          className="w-full rounded-2xl border-0 bg-[var(--neo-surface)] px-4 py-3 text-sm outline-none shadow-[inset_6px_6px_12px_var(--neo-shadow-dark),inset_-6px_-6px_12px_var(--neo-shadow-light)]"
          placeholder="Proveedor"
          value={filters.supplier ?? ""}
          onChange={(event) => onFiltersChange({ ...filters, supplier: event.target.value || undefined })}
        />
        <input
          className="w-full rounded-2xl border-0 bg-[var(--neo-surface)] px-4 py-3 text-sm outline-none shadow-[inset_6px_6px_12px_var(--neo-shadow-dark),inset_-6px_-6px_12px_var(--neo-shadow-light)]"
          placeholder="Sublinea"
          value={filters.product_line ?? ""}
          onChange={(event) =>
            onFiltersChange({ ...filters, product_line: event.target.value || undefined })
          }
        />
        <select
          className="w-full rounded-2xl border-0 bg-[var(--neo-surface)] px-4 py-3 text-sm outline-none shadow-[inset_6px_6px_12px_var(--neo-shadow-dark),inset_-6px_-6px_12px_var(--neo-shadow-light)]"
          value={filters.status ?? ""}
          onChange={(event) => onFiltersChange({ ...filters, status: event.target.value || undefined })}
        >
          <option value="">Todos los estados</option>
          <option value="scheduled">Programada</option>
          <option value="delivered">Entregada</option>
          <option value="cancelled">Cancelada</option>
        </select>
      </div>

      {isLoading && (
        <div className="rounded-3xl bg-[var(--neo-surface)] p-5 text-sm text-slate-600 shadow-[12px_12px_24px_var(--neo-shadow-dark),-12px_-12px_24px_var(--neo-shadow-light)]">
          Cargando citas...
        </div>
      )}

      {error && (
        <div className="rounded-3xl bg-rose-50 p-5 text-sm text-rose-700 shadow-[12px_12px_24px_rgba(230,180,180,0.5),-12px_-12px_24px_rgba(255,255,255,0.8)]">
          {error}
        </div>
      )}

      {!isLoading && appointments.length === 0 && !error && (
        <div className="rounded-3xl bg-[var(--neo-surface)] p-5 text-sm text-slate-500 shadow-[12px_12px_24px_var(--neo-shadow-dark),-12px_-12px_24px_var(--neo-shadow-light)]">
          No hay citas para los filtros seleccionados.
        </div>
      )}

      <div className="grid gap-4">
        {appointments.map((appointment) => (
          <article
            key={appointment.id}
            className="w-full rounded-3xl bg-[var(--neo-surface)] p-4 shadow-[12px_12px_24px_var(--neo-shadow-dark),-12px_-12px_24px_var(--neo-shadow-light)] md:p-5"
          >
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
              <div>
                <p className="text-base font-semibold text-slate-700">{appointment.supplier}</p>
                <p className="text-sm text-slate-500">{appointment.product_line}</p>
              </div>
              <span
                className={`inline-flex w-fit rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[appointment.status]}`}
              >
                {appointment.status}
              </span>
            </div>

            <dl className="mt-4 grid grid-cols-1 gap-2 text-sm text-slate-600 md:grid-cols-2">
              <div>
                <dt className="font-medium">Programada</dt>
                <dd>{new Date(appointment.scheduled_at).toLocaleString()}</dd>
              </div>
              <div>
                <dt className="font-medium">Entregada</dt>
                <dd>{appointment.delivered_at ? new Date(appointment.delivered_at).toLocaleString() : "Pendiente"}</dd>
              </div>
            </dl>
          </article>
        ))}
      </div>
    </section>
  );
};
