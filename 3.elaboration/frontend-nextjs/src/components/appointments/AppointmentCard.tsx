import { CalendarClock, Clock3, Truck } from "lucide-react";

import { Appointment } from "@/src/types/models";

interface AppointmentCardProps {
  appointment: Appointment;
  onStatusChange: (id: string, status: Appointment["status"]) => Promise<void>;
  isUpdating: boolean;
}

const statusStyles: Record<string, string> = {
  scheduled: "border border-amber-300 bg-amber-100 text-amber-900",
  in_progress: "border border-sky-300 bg-sky-100 text-sky-900",
  delivered: "border border-emerald-300 bg-emerald-100 text-emerald-900",
  cancelled: "border border-rose-300 bg-rose-100 text-rose-900",
};

const statusLabels: Record<string, string> = {
  scheduled: "Programada",
  in_progress: "En proceso",
  delivered: "Entregada",
  cancelled: "Cancelada",
};

export const AppointmentCard = ({ appointment, onStatusChange, isUpdating }: AppointmentCardProps) => {
  const canUpdate = appointment.status !== "delivered" && appointment.status !== "cancelled";

  const statusOptionsByCurrent: Record<string, Appointment["status"][]> = {
    scheduled: ["scheduled", "in_progress", "delivered", "cancelled"],
    in_progress: ["in_progress", "delivered", "cancelled"],
    delivered: ["delivered"],
    cancelled: ["cancelled"],
  };

  const statusOptions = statusOptionsByCurrent[appointment.status] ?? [appointment.status];

  return (
    <article className="neo-card w-full max-w-full overflow-x-hidden rounded-3xl border border-slate-200/70 bg-[var(--neo-surface)] p-4 md:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-base font-bold text-slate-900 md:text-lg">{appointment.supplier}</p>
          <p className="break-words text-sm font-semibold text-slate-700">{appointment.product_line}</p>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex w-fit rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[appointment.status] ?? statusStyles.scheduled}`}
          >
            {statusLabels[appointment.status] ?? appointment.status}
          </span>
          <select
            value={appointment.status}
            disabled={!canUpdate || isUpdating}
            onChange={(event) =>
              void onStatusChange(appointment.id, event.target.value as Appointment["status"])
            }
            className="neo-inset min-h-11 rounded-xl px-3 text-xs font-semibold text-slate-800 outline-none disabled:cursor-not-allowed disabled:opacity-60"
            aria-label={`Actualizar estado de cita ${appointment.supplier}`}
          >
            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {statusLabels[status] ?? status}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2 text-sm text-slate-700 md:grid-cols-2">
        <div className="neo-inset flex min-h-11 items-start gap-2 rounded-2xl px-3 py-2">
          <CalendarClock className="mt-0.5 h-4 w-4 text-slate-500" aria-hidden="true" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Programada</p>
            <p>{new Date(appointment.scheduled_at).toLocaleString()}</p>
          </div>
        </div>

        <div className="neo-inset flex min-h-11 items-start gap-2 rounded-2xl px-3 py-2">
          {appointment.delivered_at ? (
            <Truck className="mt-0.5 h-4 w-4 text-emerald-700" aria-hidden="true" />
          ) : (
            <Clock3 className="mt-0.5 h-4 w-4 text-amber-700" aria-hidden="true" />
          )}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Entrega</p>
            <p>
              {appointment.delivered_at
                ? new Date(appointment.delivered_at).toLocaleString()
                : "Pendiente"}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
};
