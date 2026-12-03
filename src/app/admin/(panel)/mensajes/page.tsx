import { createSupabaseServerClient } from "@/lib/supabase/server";
import { formatDateEs } from "@/lib/utils";
import { updateMessageStatusAction } from "@/app/admin/actions/inbox";

export const dynamic = "force-dynamic";

const STATUSES = ["nuevo", "leido", "respondido"] as const;
type Status = (typeof STATUSES)[number];

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ estado?: string; ok?: string; error?: string }>;
}) {
  const params = await searchParams;
  const status = STATUSES.includes(params.estado as Status) ? (params.estado as Status) : undefined;

  const supabase = await createSupabaseServerClient();
  let query = supabase
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);
  if (status) query = query.eq("estado", status);

  const { data, error } = await query;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-ventura-purple sm:text-3xl">
          Mensajes
        </h1>
        <p className="mt-1 text-sm text-slate-600">Consultas enviadas desde el formulario de contacto.</p>
      </div>

      {params.ok ? (
        <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          Estado actualizado.
        </p>
      ) : null}
      {params.error ? (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          No se pudo actualizar el mensaje.
        </p>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <a href="/admin/mensajes" className={`rounded-full px-4 py-2 text-sm font-bold ${!status ? "bg-ventura-purple text-white" : "border border-slate-300 text-slate-700"}`}>
          Todos
        </a>
        {STATUSES.map((item) => (
          <a
            key={item}
            href={`/admin/mensajes?estado=${item}`}
            className={`rounded-full px-4 py-2 text-sm font-bold capitalize ${status === item ? "bg-ventura-purple text-white" : "border border-slate-300 text-slate-700"}`}
          >
            {item}
          </a>
        ))}
      </div>

      {error ? (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          No se pudieron cargar los mensajes.
        </p>
      ) : null}

      <div className="space-y-3">
        {data?.length ? (
          data.map((row) => (
            <article key={row.id} className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-bold text-slate-800">{row.nombre}</h2>
                  <a href={`mailto:${row.correo}`} className="text-xs text-ventura-purple underline">
                    {row.correo}
                  </a>
                  <p className="text-xs text-slate-500">{formatDateEs(row.created_at)}</p>
                </div>
                <form action={updateMessageStatusAction} className="flex items-center gap-2">
                  <input type="hidden" name="_id" value={row.id} />
                  <input type="hidden" name="_filter" value={status ?? ""} />
                  <label htmlFor={`msg-${row.id}`} className="sr-only">
                    Cambiar estado del mensaje de {row.nombre}
                  </label>
                  <select
                    id={`msg-${row.id}`}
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
              </div>
              <p className="mt-3 whitespace-pre-line text-sm text-slate-600">{row.mensaje}</p>
            </article>
          ))
        ) : (
          <p className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
            No hay mensajes con ese filtro.
          </p>
        )}
      </div>
    </div>
  );
}
