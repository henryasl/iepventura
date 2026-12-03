"use client";

import { useActionState } from "react";
import { Loader2, UserPlus } from "lucide-react";
import {
  createAdminUserAction,
  type CreateUserState,
} from "@/app/admin/actions/users";
import { StatusMessage } from "@/components/ui/status-message";

const initialState: CreateUserState = { ok: false };

export function CreateUserForm() {
  const [state, action, pending] = useActionState(createAdminUserAction, initialState);

  return (
    <form action={action} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
      <div>
        <h2 className="font-heading text-lg font-bold text-ventura-purple">Crear administrador</h2>
        <p className="text-xs text-slate-500">
          La contraseña se genera automáticamente y se muestra una sola vez.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="new-user-nombre" className="mb-1 block text-sm font-bold text-slate-700">
            Nombre
          </label>
          <input
            id="new-user-nombre"
            name="nombre"
            required
            minLength={3}
            maxLength={120}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm"
          />
        </div>
        <div>
          <label htmlFor="new-user-email" className="mb-1 block text-sm font-bold text-slate-700">
            Correo
          </label>
          <input
            id="new-user-email"
            name="email"
            type="email"
            required
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm"
          />
        </div>
        <div>
          <label htmlFor="new-user-role" className="mb-1 block text-sm font-bold text-slate-700">
            Rol
          </label>
          <select
            id="new-user-role"
            name="role"
            defaultValue="admin"
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm"
          >
            <option value="admin">Administrador</option>
            <option value="superadmin">Superadministrador</option>
          </select>
        </div>
      </div>

      {state.message ? (
        <StatusMessage tone={state.ok ? "success" : "error"}>
          <span>
            {state.message}
            {state.ok && state.email && state.password ? (
              <span className="mt-2 block rounded-lg bg-white/70 p-3 font-mono text-xs">
                {state.email}
                <br />
                {state.password}
              </span>
            ) : null}
          </span>
        </StatusMessage>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ventura-purple px-5 py-2.5 text-sm font-bold text-white disabled:opacity-60"
      >
        {pending ? <Loader2 aria-hidden className="size-4 animate-spin" /> : <UserPlus aria-hidden className="size-4" />}
        {pending ? "Creando…" : "Crear usuario"}
      </button>
    </form>
  );
}
