import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/auth/guard";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { CreateUserForm } from "@/components/admin/create-user-form";
import { setUserRoleAction, toggleUserActiveAction } from "@/app/admin/actions/users";
import { formatDateEs } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const profile = await getCurrentProfile();
  if (!profile || profile.role !== "superadmin") redirect("/admin");

  const params = await searchParams;
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, nombre, email, role, active, created_at")
    .order("created_at", { ascending: true });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-ventura-purple sm:text-3xl">
          Usuarios
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Solo el superadministrador puede crear cuentas, asignar roles y desactivarlas.
        </p>
      </div>

      {params.ok ? (
        <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          Cambio guardado.
        </p>
      ) : null}
      {params.error ? (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {params.error === "self"
            ? "No puedes cambiar tu propio rol ni desactivar tu cuenta."
            : "No se pudo completar el cambio."}
        </p>
      ) : null}

      <CreateUserForm />

      {error ? (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          No se pudieron cargar los usuarios.
        </p>
      ) : null}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100 text-sm">
            <caption className="sr-only">Usuarios del sistema</caption>
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-3 font-bold">Nombre</th>
                <th scope="col" className="px-4 py-3 font-bold">Correo</th>
                <th scope="col" className="px-4 py-3 font-bold">Rol</th>
                <th scope="col" className="px-4 py-3 font-bold">Estado</th>
                <th scope="col" className="px-4 py-3 font-bold">Alta</th>
                <th scope="col" className="px-4 py-3 text-right font-bold">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(data ?? []).map((row) => {
                const isSelf = row.id === profile.id;
                return (
                  <tr key={row.id}>
                    <td className="px-4 py-3 font-semibold text-slate-800">
                      {row.nombre} {isSelf ? <span className="text-xs text-slate-400">(tú)</span> : null}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{row.email}</td>
                    <td className="px-4 py-3">
                      <form action={setUserRoleAction} className="flex items-center gap-2">
                        <input type="hidden" name="_id" value={row.id} />
                        <label htmlFor={`role-${row.id}`} className="sr-only">
                          Rol de {row.nombre}
                        </label>
                        <select
                          id={`role-${row.id}`}
                          name="role"
                          defaultValue={row.role}
                          disabled={isSelf}
                          className="rounded-lg border border-slate-300 px-2 py-1 text-xs disabled:opacity-50"
                        >
                          <option value="demo_parent">Apoderado demo</option>
                          <option value="admin">Administrador</option>
                          <option value="superadmin">Superadministrador</option>
                        </select>
                        <button
                          type="submit"
                          disabled={isSelf}
                          className="rounded-lg bg-ventura-purple px-2 py-1 text-xs font-bold text-white disabled:opacity-50"
                        >
                          Guardar
                        </button>
                      </form>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-bold ${
                          row.active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {row.active ? "Activo" : "Inactivo"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">{formatDateEs(row.created_at)}</td>
                    <td className="px-4 py-3 text-right">
                      <form action={toggleUserActiveAction} className="inline">
                        <input type="hidden" name="_id" value={row.id} />
                        <input type="hidden" name="_active" value={String(row.active)} />
                        <button
                          type="submit"
                          disabled={isSelf}
                          className="rounded-lg px-2 py-1 text-xs font-bold text-slate-600 hover:bg-slate-100 disabled:opacity-50"
                        >
                          {row.active ? "Desactivar" : "Activar"}
                        </button>
                      </form>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
