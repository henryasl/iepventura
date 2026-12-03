import { getContent } from "@/lib/content/get-content";
import { SettingsForm } from "@/components/admin/settings-form";

export const dynamic = "force-dynamic";

export default async function AdminContentPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string }>;
}) {
  const [content, params] = await Promise.all([getContent(), searchParams]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-ventura-purple sm:text-3xl">
          Contenido del sitio
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Edita los textos, contacto, horarios, costos, promoción y redes de la web pública.
        </p>
      </div>

      {params.ok ? (
        <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          Contenido guardado. La web pública se actualizará automáticamente.
        </p>
      ) : null}

      <SettingsForm settings={content.settings} />
    </div>
  );
}
