"use client";

import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { useAuth } from "@/src/hooks/useAuth";

const registerSchema = z.object({
  full_name: z.string().min(3, "Nombre obligatorio"),
  email: z.string().email("Correo invalido"),
  password: z
    .string()
    .min(8, "Minimo 8 caracteres")
    .regex(/(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[^A-Za-z\d])/, "Debe tener mayuscula, minuscula, numero y simbolo"),
  role: z.enum(["operator", "analyst", "admin"]),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const { register: registerUser, isLoading, error } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: "operator",
    },
  });

  return (
    <main className="page-enter flex min-h-screen items-center py-8">
      <section className="w-full rounded-[2rem] bg-[var(--neo-surface)] p-6 shadow-[14px_14px_30px_var(--neo-shadow-dark),-14px_-14px_30px_var(--neo-shadow-light)] md:mx-auto md:max-w-md md:p-8">
        <h1 className="font-[var(--font-display)] text-2xl font-bold text-slate-700">Crear cuenta</h1>

        <form className="mt-6 space-y-3" onSubmit={handleSubmit(async (values) => registerUser(values))}>
          <input
            className="w-full rounded-2xl border-0 bg-[var(--neo-surface)] px-4 py-3 text-sm outline-none shadow-[inset_6px_6px_12px_var(--neo-shadow-dark),inset_-6px_-6px_12px_var(--neo-shadow-light)]"
            placeholder="Nombre completo"
            {...register("full_name")}
          />
          {errors.full_name && <p className="text-xs text-rose-600">{errors.full_name.message}</p>}

          <input
            className="w-full rounded-2xl border-0 bg-[var(--neo-surface)] px-4 py-3 text-sm outline-none shadow-[inset_6px_6px_12px_var(--neo-shadow-dark),inset_-6px_-6px_12px_var(--neo-shadow-light)]"
            placeholder="Correo"
            type="email"
            {...register("email")}
          />
          {errors.email && <p className="text-xs text-rose-600">{errors.email.message}</p>}

          <input
            className="w-full rounded-2xl border-0 bg-[var(--neo-surface)] px-4 py-3 text-sm outline-none shadow-[inset_6px_6px_12px_var(--neo-shadow-dark),inset_-6px_-6px_12px_var(--neo-shadow-light)]"
            placeholder="Contrasena fuerte"
            type="password"
            {...register("password")}
          />
          {errors.password && <p className="text-xs text-rose-600">{errors.password.message}</p>}

          <select
            className="w-full rounded-2xl border-0 bg-[var(--neo-surface)] px-4 py-3 text-sm outline-none shadow-[inset_6px_6px_12px_var(--neo-shadow-dark),inset_-6px_-6px_12px_var(--neo-shadow-light)]"
            {...register("role")}
          >
            <option value="operator">Operator</option>
            <option value="analyst">Analyst</option>
            <option value="admin">Admin</option>
          </select>

          {error && <p className="text-sm text-rose-600">{error}</p>}

          <button className="neo-button w-full py-3 text-sm" disabled={isLoading} type="submit">
            {isLoading ? "Creando..." : "Registrarme"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-600">
          Ya tienes cuenta? <Link className="font-semibold" href="/login">Inicia sesion</Link>
        </p>
      </section>
    </main>
  );
}
