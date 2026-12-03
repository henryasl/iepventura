import Link from "next/link";
import { Download } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { formatDateEs } from "@/lib/utils";
import { updateAdmissionStatusAction } from "@/app/admin/actions/inbox";

export const dynamic = "force-dynamic";

const STATUSES = ["nueva", "contactada", "matriculada"] as const;
type Status = (typeof STATUSES)[number];

export default async function AdmissionsPage({
  searchParams,
}: {
  searchParams: Promise<{ estado?: string; nivel?: string; q?: string; ok?: string; error?: string }>;
}) {
  const params = await searchParams;
  const status = STATUSES.includes(params.estado as Status) ? (params.estado as Status) : undefined;
  const level = params.nivel === "Inicial" || params.nivel === "Primaria" ? params.nivel : undefined;
  const search = (params.q ?? "").replace(/[%_]/g, "").trim().slice(0, 80);

  const supabase = await createSupabaseServerClient();
  let query = supabase
    .from("admission_requests")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  if (status) query = query.eq("estado", status);
  if (level) query = query.eq("nivel", level);
  if (search) query = query.ilike("apoderado", `%${search}%`);

  const { data, error } = await query;

  const filterQuery = new URLSearchParams();
  if (status) filterQuery.set("estado", status);
  if (level) filterQuery.set("nivel", level);
  if (search) filterQuery.set("q", search);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-ventura-purple sm:text-3xl">
            Admisiones
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Solicitudes recibidas desde la web y el chatbot.
          </p>
        </div>
        <Link
          href={`/api/admin/admissions/export?${filterQuery.toString()}`}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-ventura-purple px-5 py-2.5 text-sm font-bold text-ventura-purple hover:bg-purple-50"
        >
          <Download aria-hidden className="size-4" /> Exportar CSV
        </Link>
      </div>

      {params.ok ? (
        <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          Estado actualizado.
        </p>
      ) : null}
      {params.error ? (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          No se pudo actualizar la solicitud.
        </p>
      ) : null}

      <form method="get" className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="filter-estado" className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500">
            Estado
          </label>
          <select id="filter-estado" name="estado" defaultValue={status ?? ""} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm">
            <option value="">Todos</option>
            {STATUSES.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="filter-nivel" className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500">
            Nivel
          </label>
          <select id="filter-nivel" name="nivel" defaultValue={level ?? ""} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm">
            <option value="">Todos</option>
            <option value="Inicial">Inicial</option>
            <option value="Primaria">Primaria</option>
          </select>
        </div>
        <div>
          <label htmlFor="filter-q" className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500">
            Apoderado
          </label>
          <input id="filter-q" name="q" defaultValue={search} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div className="flex items-end gap-2">
          <button type="submit" className="inline-flex min-h-10 items-center rounded-full bg-ventura-purple px-5 py-2 text-sm font-bold text-white">
            Filtrar
          </button>
          <Link href="/admin/admisiones" className="text-xs font-bold text-slate-500 underline">
            Limpiar
          </Link>
        </div>
      </form>

      {error ? (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          No se pudieron cargar las solicitudes.
        </p>
      ) : null}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {data?.length ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-sm">
              <caption className="sr-only">Solicitudes de admisión</caption>
              <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th scope="col" className="px-4 py-3 font-bold">Fecha</th>
                  <th scope="col" className="px-4 py-3 font-bold">Apoderado</th>
                  <th scope="col" className="px-4 py-3 font-bold">Contacto</th>
                  <th scope="col" className="px-4 py-3 font-bold">Nivel / grado</th>
                  <th scope="col" className="px-4 py-3 font-bold">Origen</th>
                  <th scope="col" className="px-4 py-3 font-bold">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.map((row) => (
                  <tr key={row.id}>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                      {formatDateEs(row.created_at)}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-800">{row.apoderado}</td>
                    <td className="px-4 py-3 text-slate-600">
                      <p>{row.celular}</p>
                      {row.correo ? <p className="text-xs">{row.correo}</p> : null}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {row.nivel} · {row.grado}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-bold capitalize text-slate-700">
                        {row.origen}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <form action={updateAdmissionStatusAction} className="flex items-center gap-2">
                        <input type="hidden" name="_id" value={row.id} />
                        <input type="hidden" name="_filter" value={status ?? ""} />
                        <label htmlFor={`status-${row.id}`} className="sr-only">
                          Cambiar estado de {row.apoderado}
                        </label>
                        <select
                          id={`status-${row.id}`}
                          name="estado"
                          defaultValue={row.estado}
                          className="rounded-lg border border-slate-300 px-2 py-1 text-xs"
                        >
                          {STATUSES.map((item) => (
                            <option key={item} value={item}>{item}</option>
                          ))}
                        </select>
                        <button type="submit" className="rounded-lg bg-ventura-purple px-2 py-1 text-xs font-bold text-white">
                          Guardar
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="p-6 text-sm text-slate-600">No hay solicitudes con esos filtros.</p>
        )}
      </div>

      <p className="text-xs text-slate-500">
        Se muestran como máximo 200 solicitudes. Exporta el CSV para el historial completo filtrado.
      </p>
    </div>
  );
}
