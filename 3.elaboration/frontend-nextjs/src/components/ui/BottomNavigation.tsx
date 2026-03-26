"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, CalendarDays, PlusCircle } from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "Citas", icon: CalendarDays },
  { href: "/reports", label: "Reportes", icon: BarChart3 },
];

export const BottomNavigation = () => {
  const pathname = usePathname();
  const showNavigation = pathname !== "/login" && pathname !== "/register";
  const isDashboard = pathname.startsWith("/dashboard");

  const handleOpenDrawer = () => {
    window.dispatchEvent(new Event("open-create-appointment"));
  };

  if (!showNavigation) {
    return null;
  }

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-3xl px-4 pb-5"
      aria-label="Navegacion principal"
    >
      <div className="relative rounded-[2rem] border border-slate-200/70 bg-[var(--neo-surface)] px-5 py-3 shadow-[14px_14px_28px_var(--neo-shadow-dark),-12px_-12px_24px_var(--neo-shadow-light)]">
        <div className="grid grid-cols-2 items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`neo-nav-item mx-auto flex min-h-11 min-w-11 items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  isActive
                    ? "bg-slate-100 text-slate-900 shadow-[inset_4px_4px_8px_var(--neo-shadow-dark),inset_-4px_-4px_8px_var(--neo-shadow-light)]"
                    : "text-slate-600"
                }`}
                aria-current={isActive ? "page" : undefined}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleOpenDrawer}
          disabled={!isDashboard}
          className="absolute left-1/2 top-0 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200/60 bg-[linear-gradient(160deg,#fef08a,#fde68a)] text-slate-900 shadow-[10px_10px_20px_rgba(187,154,63,0.35),-8px_-8px_16px_rgba(255,255,255,0.85)] transition hover:scale-[1.03] active:shadow-[inset_7px_7px_14px_rgba(187,154,63,0.45),inset_-7px_-7px_14px_rgba(255,255,255,0.55)]"
          aria-label="Crear cita"
        >
          <PlusCircle className="h-6 w-6" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
};
