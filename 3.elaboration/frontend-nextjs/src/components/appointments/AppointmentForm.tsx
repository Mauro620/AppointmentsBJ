"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { NeoAutocomplete } from "@/src/components/ui/NeoAutocomplete";
import { AppointmentPayload } from "@/src/services/appointments.service";

const appointmentSchema = z.object({
  supplier: z.string().trim().min(1, "Proveedor requerido"),
  product_line: z.string().min(2, "Sublinea requerida"),
  scheduled_date: z.string().min(1, "Fecha requerida"),
  scheduled_time: z.string().min(1, "Hora requerida"),
  observations: z.string().optional(),
});

type AppointmentFormValues = z.infer<typeof appointmentSchema>;

interface AppointmentFormProps {
  onSubmit: (payload: AppointmentPayload) => Promise<void>;
  supplierOptions: string[];
  productLineOptions: string[];
  onSuccess?: () => void;
}

export const AppointmentForm = ({
  onSubmit,
  supplierOptions,
  productLineOptions,
  onSuccess,
}: AppointmentFormProps) => {
  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<AppointmentFormValues>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: {
      supplier: "",
      product_line: "",
      scheduled_date: "",
      scheduled_time: "",
      observations: "",
    },
  });

  const submit = async (values: AppointmentFormValues): Promise<void> => {
    const scheduledAt = new Date(`${values.scheduled_date}T${values.scheduled_time}`);

    await onSubmit({
      supplier: values.supplier,
      product_line: values.product_line,
      scheduled_at: scheduledAt.toISOString(),
      delivered_at: null,
      status: "scheduled",
      observations: values.observations || null,
    });
    reset();
    onSuccess?.();
  };

  return (
    <form
      id="new-appointment"
      className="neo-card w-full max-w-full scroll-mt-24 space-y-3 overflow-x-hidden rounded-3xl border border-slate-200/70 bg-[var(--neo-surface)] p-4"
      onSubmit={handleSubmit(submit)}
    >
      <h2 className="text-base font-semibold text-slate-900">Nueva cita</h2>

      <Controller
        name="supplier"
        control={control}
        render={({ field }) => (
          <NeoAutocomplete
            id="supplier"
            label="Proveedor"
            value={field.value}
            options={supplierOptions}
            placeholder="Buscar o escribir proveedor"
            onChange={field.onChange}
          />
        )}
      />
      {errors.supplier && <p className="text-xs text-rose-600">{errors.supplier.message}</p>}

      <Controller
        name="product_line"
        control={control}
        render={({ field }) => (
          <NeoAutocomplete
            id="product_line"
            label="Sublinea"
            value={field.value}
            options={productLineOptions}
            placeholder="Buscar o escribir sublinea"
            onChange={field.onChange}
          />
        )}
      />
      {errors.product_line && <p className="text-xs text-rose-600">{errors.product_line.message}</p>}

      <div className="grid max-w-full grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor="scheduled_date"
            className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600"
          >
            Fecha
          </label>
          <input
            id="scheduled_date"
            className="neo-inset block min-h-11 w-full max-w-full rounded-2xl border-0 px-4 py-3 text-sm text-slate-900 outline-none"
            type="date"
            {...register("scheduled_date")}
          />
          {errors.scheduled_date && (
            <p className="mt-1 text-xs text-rose-600">{errors.scheduled_date.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="scheduled_time"
            className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600"
          >
            Hora
          </label>
          <input
            id="scheduled_time"
            className="neo-inset block min-h-11 w-full max-w-full rounded-2xl border-0 px-4 py-3 text-sm text-slate-900 outline-none"
            type="time"
            {...register("scheduled_time")}
          />
          {errors.scheduled_time && (
            <p className="mt-1 text-xs text-rose-600">{errors.scheduled_time.message}</p>
          )}
        </div>
      </div>

      <textarea
        className="neo-inset block w-full max-w-full rounded-2xl border-0 px-4 py-3 text-sm text-slate-900 outline-none"
        rows={3}
        placeholder="Observaciones"
        {...register("observations")}
      />

      <button
        type="submit"
        disabled={isSubmitting}
        className="neo-button w-full max-w-full rounded-2xl px-4 py-3 text-sm font-semibold text-slate-900 disabled:opacity-60"
      >
        {isSubmitting ? "Guardando..." : "Crear cita"}
      </button>
    </form>
  );
};
