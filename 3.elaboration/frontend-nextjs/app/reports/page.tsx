"use client";

import Link from "next/link";

import { PerformanceTable } from "@/src/components/appointments/PerformanceTable";
import { useReports } from "@/src/hooks/useReports";

export default function ReportsPage() {
  const { rows, isLoading, error } = useReports({});

  return (
    <main className="page-enter py-6 md:py-10">
      <header className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-[var(--font-display)] text-2xl font-bold text-slate-700 md:text-3xl">
            Reporte de Eficiencia
          </h1>
          <p className="text-sm text-[var(--text-muted)]">Promedios por sublinea desde SQL nativo</p>
        </div>
        <Link href="/dashboard" className="neo-button w-full px-4 py-3 text-center text-sm md:w-auto">
          Volver al dashboard
        </Link>
      </header>

      <PerformanceTable rows={rows} isLoading={isLoading} error={error} />
    </main>
  );
}
