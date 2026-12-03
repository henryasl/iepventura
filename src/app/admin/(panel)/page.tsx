import Link from "next/link";
import {
  ArrowRight,
  FileText,
  HelpCircle,
  Inbox,
  Mail,
  Newspaper,
} from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { formatDateEs } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const supabase = await createSupabaseServerClient();

  const [admissions, messages, news, faqs, recentAdmissions, recentMessages] = await Promise.all([
    supabase
      .from("admission_requests")
      .select("id", { count: "exact", head: true })
      .eq("estado", "nueva"),
    supabase
      .from("contact_messages")
      .select("id", { count: "exact", head: true })
      .eq("estado", "nuevo"),
    supabase.from("news").select("id", { count: "exact", head: true }),
    supabase.from("faq").select("id", { count: "exact", head: true }),
    supabase
      .from("admission_requests")
      .select("id, apoderado, nivel, grado, estado, created_at")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("contact_messages")
      .select("id, nombre, correo, estado, created_at")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const cards = [
    {
      label: "Solicitudes nuevas",
      value: admissions.count ?? 0,
      href: "/admin/admisiones?estado=nueva",
      icon: Inbox,
    },
    {
      label: "Mensajes nuevos",
      value: messages.count ?? 0,
      href: "/admin/mensajes?estado=nuevo",
      icon: Mail,
    },
    { label: "Noticias", value: news.count ?? 0, href: "/admin/noticias", icon: Newspaper },
    { label: "Preguntas frecuentes", value: faqs.count ?? 0, href: "/admin/faq", icon: HelpCircle },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-ventura-purple sm:text-3xl">
          Resumen
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Estado del contenido y de las solicitudes recibidas.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-500">{card.label}</span>
                <Icon aria-hidden className="size-5 text-ventura-purple" />
              </div>
              <p className="mt-3 font-heading text-3xl font-extrabold text-ventura-purple">
                {card.value}
              </p>
              <span className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-ventura-purple">
                Ver <ArrowRight aria-hidden className="size-3" />
              </span>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold text-ventura-purple">Últimas admisiones</h2>
            <Link href="/admin/admisiones" className="text-xs font-bold text-ventura-purple underline">
              Ver todas
            </Link>
          </div>
          {recentAdmissions.data?.length ? (
            <ul className="mt-4 divide-y divide-slate-100">
              {recentAdmissions.data.map((row) => (
                <li key={row.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-800">{row.apoderado}</p>
                    <p className="text-xs text-slate-500">
                      {row.nivel} · {row.grado} · {formatDateEs(row.created_at)}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-slate-100 px-2 py-1 text-xs font-bold capitalize text-slate-700">
                    {row.estado}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-slate-500">Todavía no hay solicitudes.</p>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold text-ventura-purple">Últimos mensajes</h2>
            <Link href="/admin/mensajes" className="text-xs font-bold text-ventura-purple underline">
              Ver todos
            </Link>
          </div>
          {recentMessages.data?.length ? (
            <ul className="mt-4 divide-y divide-slate-100">
              {recentMessages.data.map((row) => (
                <li key={row.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-800">{row.nombre}</p>
                    <p className="truncate text-xs text-slate-500">{row.correo}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-slate-100 px-2 py-1 text-xs font-bold capitalize text-slate-700">
                    {row.estado}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-slate-500">Todavía no hay mensajes.</p>
          )}
        </section>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-heading text-lg font-bold text-ventura-purple">Acciones rápidas</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            href="/admin/noticias/nuevo"
            className="inline-flex items-center gap-2 rounded-full bg-ventura-purple px-4 py-2 text-sm font-bold text-white hover:bg-ventura-light"
          >
            <FileText aria-hidden className="size-4" /> Nueva noticia
          </Link>
          <Link
            href="/admin/contenido"
            className="inline-flex items-center gap-2 rounded-full border border-ventura-purple px-4 py-2 text-sm font-bold text-ventura-purple hover:bg-purple-50"
          >
            Editar contenido
          </Link>
          <Link
            href="/admin/admisiones"
            className="inline-flex items-center gap-2 rounded-full border border-ventura-purple px-4 py-2 text-sm font-bold text-ventura-purple hover:bg-purple-50"
          >
            Revisar admisiones
          </Link>
        </div>
      </section>
    </div>
  );
}
