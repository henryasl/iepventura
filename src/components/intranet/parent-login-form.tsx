"use client";

import { useActionState } from "react";
import { GraduationCap, Loader2, LogIn, Sparkles } from "lucide-react";
import {
  demoLoginAction,
  loginParentAction,
  type ParentLoginState,
} from "@/app/intranet/actions/auth";
import { StatusMessage } from "@/components/ui/status-message";

const initialState: ParentLoginState = {};

export function ParentLoginForm({ configMissing }: { configMissing: boolean }) {
  const [loginState, loginAction, loginPending] = useActionState(loginParentAction, initialState);
  const [demoState, demoAction, demoPending] = useActionState(demoLoginAction, initialState);

  return (
    <div className="space-y-6">
      {configMissing ? (
        <StatusMessage tone="error">
          Supabase no está configurado. Completa <code>.env.local</code> y reinicia el servidor.
        </StatusMessage>
      ) : null}

      <form action={loginAction} className="space-y-4">
        <div>
          <label htmlFor="parent-email" className="mb-1 block text-sm font-bold text-slate-700">
            Correo del apoderado
          </label>
          <input
            id="parent-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm focus:border-ventura-purple focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="parent-password" className="mb-1 block text-sm font-bold text-slate-700">
            Contraseña
          </label>
          <input
            id="parent-password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm focus:border-ventura-purple focus:bg-white focus:outline-none"
          />
        </div>

        {loginState.error ? <StatusMessage tone="error">{loginState.error}</StatusMessage> : null}

        <button
          type="submit"
          disabled={loginPending}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-ventura-purple px-6 py-3 font-bold text-white hover:bg-ventura-light disabled:opacity-60"
        >
          {loginPending ? <Loader2 aria-hidden className="size-4 animate-spin" /> : <LogIn aria-hidden className="size-4" />}
          {loginPending ? "Ingresando…" : "Ingresar"}
        </button>
      </form>

      <div className="relative text-center">
        <span aria-hidden className="absolute inset-x-0 top-1/2 h-px bg-slate-200" />
        <span className="relative bg-white px-3 text-xs font-bold uppercase tracking-wide text-slate-400">
          o prueba la demo
        </span>
      </div>

      <form action={demoAction}>
        {demoState.error ? (
          <div className="mb-3">
            <StatusMessage tone="error">{demoState.error}</StatusMessage>
          </div>
        ) : null}
        <button
          type="submit"
          disabled={demoPending}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-ventura-purple bg-white px-6 py-3 font-bold text-ventura-purple hover:bg-purple-50 disabled:opacity-60"
        >
          {demoPending ? (
            <Loader2 aria-hidden className="size-4 animate-spin" />
          ) : (
            <Sparkles aria-hidden className="size-4" />
          )}
          {demoPending ? "Entrando…" : "Entrar a la demo de apoderados"}
        </button>
        <p className="mt-2 text-center text-xs text-slate-500">
          Acceso de demostración con datos ficticios. No se muestra la contraseña.
        </p>
      </form>

      <p className="flex items-center justify-center gap-2 text-xs text-slate-500">
        <GraduationCap aria-hidden className="size-4" />
        Intranet en construcción para el año 2027.
      </p>
    </div>
  );
}
