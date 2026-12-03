"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Loader2, Lock } from "lucide-react";
import { loginAdminAction, type LoginState } from "@/app/admin/actions/auth";
import { StatusMessage } from "@/components/ui/status-message";

const initialState: LoginState = {};

export function AdminLoginForm({ configMissing }: { configMissing: boolean }) {
  const [state, action, pending] = useActionState(loginAdminAction, initialState);

  return (
    <form action={action} className="space-y-4">
      {configMissing ? (
        <StatusMessage tone="error">
          Supabase no está configurado. Completa <code>.env.local</code> con las claves del
          proyecto y reinicia el servidor.
        </StatusMessage>
      ) : null}

      <div>
        <label htmlFor="admin-email" className="mb-1 block text-sm font-bold text-slate-700">
          Correo electrónico
        </label>
        <input
          id="admin-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm focus:border-ventura-purple focus:bg-white focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="admin-password" className="mb-1 block text-sm font-bold text-slate-700">
          Contraseña
        </label>
        <input
          id="admin-password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm focus:border-ventura-purple focus:bg-white focus:outline-none"
        />
      </div>

      {state.error ? <StatusMessage tone="error">{state.error}</StatusMessage> : null}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-ventura-purple px-6 py-3 font-bold text-white transition hover:bg-ventura-light disabled:opacity-60"
      >
        {pending ? <Loader2 aria-hidden className="size-4 animate-spin" /> : <Lock aria-hidden className="size-4" />}
        {pending ? "Ingresando…" : "Ingresar al panel"}
      </button>

      <p className="text-center text-xs text-slate-500">
        Solo para administradores autorizados.{" "}
        <Link href="/" className="underline hover:text-ventura-purple">
          Volver a la web
        </Link>
      </p>
    </form>
  );
}
