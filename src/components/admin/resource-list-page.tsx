import Link from "next/link";
import { Pencil, Plus } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { RESOURCES, type ResourceKey } from "@/lib/admin/resources";
import { toggleResourceAction } from "@/app/admin/actions/resources";
import { DeleteForm } from "./delete-form";

const notices: Record<string, string> = {
  created: "Registro creado correctamente.",
  updated: "Cambios guardados. La web pública se actualizará automáticamente.",
  deleted: "Registro eliminado.",
  toggled: "Visibilidad actualizada.",
};

export async function ResourceListPage({
  resource,
  notice,
}: {
  resource: ResourceKey;
  notice: { ok?: string; error?: string };
}) {
  const config = RESOURCES[resource];
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from(config.table)
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-ventura-purple sm:text-3xl">
            {config.plural}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{config.description}</p>
        </div>
        <Link
          href={`/admin/${config.path}/nuevo`}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ventura-purple px-5 py-2.5 text-sm font-bold text-white hover:bg-ventura-light"
        >
          <Plus aria-hidden className="size-4" /> Nuevo
        </Link>
      </div>

      {notice.error ? (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          No se pudo completar la operación. Intenta nuevamente.
        </p>
      ) : null}
      {notice.ok && notices[notice.ok] ? (
        <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {notices[notice.ok]}
        </p>
      ) : null}

      {error ? (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          No se pudo cargar la lista. Revisa la conexión con Supabase.
        </p>
      ) : null}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {data?.length ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-sm">
              <caption className="sr-only">Listado de {config.plural}</caption>
              <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  {config.listColumns.map((column) => (
                    <th key={column.name} scope="col" className="px-4 py-3 font-bold">
                      {column.label}
                    </th>
                  ))}
                  <th scope="col" className="px-4 py-3 font-bold">Estado</th>
                  <th scope="col" className="px-4 py-3 text-right font-bold">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.map((row: Record<string, unknown>) => {
                  const record = row as Record<string, unknown>;
                  const id = String(record.id);
                  const published = Boolean(record.published);
                  const title = String(record[config.listColumns[0]?.name ?? "id"] ?? "");

                  return (
                    <tr key={id} className="align-top">
                      {config.listColumns.map((column) => (
                        <td key={column.name} className="max-w-xs px-4 py-3 text-slate-700">
                          <span className="line-clamp-2">
                            {String(record[column.name] ?? "—")}
                          </span>
                        </td>
                      ))}
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${
                            published
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {published ? "Publicado" : "Oculto"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center justify-end gap-1">
                          <Link
                            href={`/admin/${config.path}/${id}`}
                            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-ventura-purple hover:bg-purple-50"
                          >
                            <Pencil aria-hidden className="size-3.5" /> Editar
                          </Link>
                          <form action={toggleResourceAction} className="inline">
                            <input type="hidden" name="_resource" value={resource} />
                            <input type="hidden" name="_id" value={id} />
                            <input type="hidden" name="_published" value={String(published)} />
                            <button
                              type="submit"
                              className="rounded-lg px-2 py-1 text-xs font-bold text-slate-600 hover:bg-slate-100"
                            >
                              {published ? "Ocultar" : "Publicar"}
                            </button>
                          </form>
                          <DeleteForm resource={resource} id={id} label={title.slice(0, 40)} />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-8 text-center">
            <p className="text-sm text-slate-600">Aún no hay registros en {config.plural.toLowerCase()}.</p>
            <Link
              href={`/admin/${config.path}/nuevo`}
              className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-ventura-purple underline"
            >
              <Plus aria-hidden className="size-4" /> Crear el primero
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}