"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";

import { useAuth } from "@/src/hooks/useAuth";

interface LoginFormValues {
  email: string;
  password: string;
}

export default function LoginPage() {
  const { login, isLoading, error } = useAuth();
  const { register, handleSubmit } = useForm<LoginFormValues>();

  return (
    <main className="page-enter flex min-h-screen items-center py-8">
      <section className="w-full rounded-[2rem] bg-[var(--neo-surface)] p-6 shadow-[14px_14px_30px_var(--neo-shadow-dark),-14px_-14px_30px_var(--neo-shadow-light)] md:mx-auto md:max-w-md md:p-8">
        <h1 className="font-[var(--font-display)] text-2xl font-bold text-slate-700">Iniciar sesion</h1>
        <p className="mt-2 text-sm text-[var(--text-muted)]">Accede al panel de citas</p>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit(async (values) => login(values))}>
          <input
            className="w-full rounded-2xl border-0 bg-[var(--neo-surface)] px-4 py-3 text-sm outline-none shadow-[inset_6px_6px_12px_var(--neo-shadow-dark),inset_-6px_-6px_12px_var(--neo-shadow-light)]"
            placeholder="Correo"
            type="email"
            {...register("email", { required: true })}
          />
          <input
            className="w-full rounded-2xl border-0 bg-[var(--neo-surface)] px-4 py-3 text-sm outline-none shadow-[inset_6px_6px_12px_var(--neo-shadow-dark),inset_-6px_-6px_12px_var(--neo-shadow-light)]"
            placeholder="Contrasena"
            type="password"
            {...register("password", { required: true })}
          />

          {error && <p className="text-sm text-rose-600">{error}</p>}

          <button className="neo-button w-full py-3 text-sm" disabled={isLoading} type="submit">
            {isLoading ? "Entrando..." : "Entrar"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-600">
          No tienes cuenta? <Link className="font-semibold" href="/register">Registrate</Link>
        </p>
      </section>
    </main>
  );
}
