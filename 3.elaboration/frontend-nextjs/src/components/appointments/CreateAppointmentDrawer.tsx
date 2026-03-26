"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

import { AppointmentForm } from "@/src/components/appointments/AppointmentForm";
import { AppointmentPayload } from "@/src/services/appointments.service";

interface CreateAppointmentDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: AppointmentPayload) => Promise<void>;
  supplierOptions: string[];
  productLineOptions: string[];
}

export const CreateAppointmentDrawer = ({
  isOpen,
  onClose,
  onSubmit,
  supplierOptions,
  productLineOptions,
}: CreateAppointmentDrawerProps) => {
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = overflow;
    };
  }, [isOpen]);

  if (!isOpen || typeof window === "undefined") {
    return null;
  }

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-900/35 p-3 sm:items-center sm:p-6">
      <div
        className="absolute inset-0"
        aria-hidden="true"
        onClick={onClose}
      />

      <section className="relative z-10 w-full max-w-2xl overflow-hidden rounded-[1.75rem] border border-slate-200/70 bg-[var(--neo-bg)] p-3 shadow-[14px_14px_28px_var(--neo-shadow-dark),-10px_-10px_24px_var(--neo-shadow-light)] sm:p-5">
        <header className="mb-3 flex items-center justify-between">
          <h2 className="font-[var(--font-display)] text-xl font-bold text-slate-900">Crear cita</h2>
          <button
            type="button"
            onClick={onClose}
            className="neo-button inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl px-3"
            aria-label="Cerrar formulario"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        <div className="max-h-[78vh] overflow-y-auto pr-1">
          <AppointmentForm
            onSubmit={onSubmit}
            supplierOptions={supplierOptions}
            productLineOptions={productLineOptions}
            onSuccess={onClose}
          />
        </div>
      </section>
    </div>,
    document.body
  );
};
