"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { AppointmentPayload } from "@/src/services/appointments.service";

const appointmentSchema = z.object({
  supplier: z.string().min(2, "Proveedor requerido"),
  product_line: z.string().min(2, "Sublinea requerida"),
  scheduled_at: z
    .string()
    .min(1, "Fecha requerida")
    .refine((value) => new Date(value).getTime() > Date.now(), "No puede ser en el pasado"),
  observations: z.string().optional(),
});

type AppointmentFormValues = z.infer<typeof appointmentSchema>;

interface AppointmentFormProps {
  onSubmit: (payload: AppointmentPayload) => Promise<void>;
}

export const AppointmentForm = ({ onSubmit }: AppointmentFormProps) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<AppointmentFormValues>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: {
      supplier: "",
      product_line: "",
      scheduled_at: "",
      observations: "",
    },
  });

  const submit = async (values: AppointmentFormValues): Promise<void> => {
    await onSubmit({
      supplier: values.supplier,
      product_line: values.product_line,
      scheduled_at: new Date(values.scheduled_at).toISOString(),
      delivered_at: null,
      status: "scheduled",
      observations: values.observations || null,
    });
    reset();
  };

  return (
    <form
      className="w-full space-y-3 rounded-3xl bg-[var(--neo-surface)] p-4 shadow-[12px_12px_24px_var(--neo-shadow-dark),-12px_-12px_24px_var(--neo-shadow-light)]"
      onSubmit={handleSubmit(submit)}
    >
      <h2 className="text-base font-semibold text-slate-700">Nueva cita</h2>

      <input
        className="w-full rounded-2xl border-0 bg-[var(--neo-surface)] px-4 py-3 text-sm outline-none shadow-[inset_6px_6px_12px_var(--neo-shadow-dark),inset_-6px_-6px_12px_var(--neo-shadow-light)]"
        placeholder="Proveedor"
        {...register("supplier")}
      />
      {errors.supplier && <p className="text-xs text-rose-600">{errors.supplier.message}</p>}

      <input
        className="w-full rounded-2xl border-0 bg-[var(--neo-surface)] px-4 py-3 text-sm outline-none shadow-[inset_6px_6px_12px_var(--neo-shadow-dark),inset_-6px_-6px_12px_var(--neo-shadow-light)]"
        placeholder="Sublinea"
        {...register("product_line")}
      />
      {errors.product_line && <p className="text-xs text-rose-600">{errors.product_line.message}</p>}

      <input
        className="w-full rounded-2xl border-0 bg-[var(--neo-surface)] px-4 py-3 text-sm outline-none shadow-[inset_6px_6px_12px_var(--neo-shadow-dark),inset_-6px_-6px_12px_var(--neo-shadow-light)]"
        type="datetime-local"
        {...register("scheduled_at")}
      />
      {errors.scheduled_at && <p className="text-xs text-rose-600">{errors.scheduled_at.message}</p>}

      <textarea
        className="w-full rounded-2xl border-0 bg-[var(--neo-surface)] px-4 py-3 text-sm outline-none shadow-[inset_6px_6px_12px_var(--neo-shadow-dark),inset_-6px_-6px_12px_var(--neo-shadow-light)]"
        rows={3}
        placeholder="Observaciones"
        {...register("observations")}
      />

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-2xl px-4 py-3 text-sm font-semibold text-slate-700 shadow-[8px_8px_16px_var(--neo-shadow-dark),-8px_-8px_16px_var(--neo-shadow-light)] transition active:shadow-[inset_6px_6px_12px_var(--neo-shadow-dark),inset_-6px_-6px_12px_var(--neo-shadow-light)] disabled:opacity-60"
      >
        {isSubmitting ? "Guardando..." : "Crear cita"}
      </button>
    </form>
  );
};
