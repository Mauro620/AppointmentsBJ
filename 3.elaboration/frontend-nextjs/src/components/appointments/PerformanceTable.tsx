"use client";

import { ReportRow } from "@/src/types/models";

interface PerformanceTableProps {
  rows: ReportRow[];
  isLoading: boolean;
  error: string | null;
}

export const PerformanceTable = ({ rows, isLoading, error }: PerformanceTableProps) => {
  if (isLoading) {
    return <p className="text-sm text-slate-500">Cargando reporte...</p>;
  }

  if (error) {
    return <p className="text-sm text-rose-600">{error}</p>;
  }

  return (
    <div className="overflow-hidden rounded-3xl bg-[var(--neo-surface)] shadow-[12px_12px_24px_var(--neo-shadow-dark),-12px_-12px_24px_var(--neo-shadow-light)]">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-200/60 text-slate-500">
          <tr>
            <th className="px-4 py-3">Sublinea</th>
            <th className="px-4 py-3">Entregas</th>
            <th className="px-4 py-3">Promedio (h)</th>
            <th className="px-4 py-3">Promedio (min)</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.product_line} className="border-b border-slate-200/40 text-slate-700 last:border-0">
              <td className="px-4 py-3 font-medium">{row.product_line}</td>
              <td className="px-4 py-3">{row.total_deliveries}</td>
              <td className="px-4 py-3">{row.average_hours}</td>
              <td className="px-4 py-3">{row.average_minutes}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
