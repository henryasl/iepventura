import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { RESOURCES, type ResourceKey } from "@/lib/admin/resources";
import { ResourceForm, type FormValues } from "./resource-form";

function emptyValues(resource: ResourceKey): FormValues {
  switch (resource) {
    case "news":
      return { title: "", slug: "", excerpt: "", body_md: "", cover_image: "", category: "Institucional", published: false, sort_order: 0 };
    case "workshops":
      return { name: "", description: "", icon: "sparkles", schedule: "", image_url: "", published: false, sort_order: 0 };
    case "team":
      return { name: "", role_title: "", bio: "", photo_url: "", published: false, sort_order: 0 };
    case "levels":
      return { slug: "inicial", name: "Inicial", age_range: "", tagline: "", description: "", features: [], image_url: "", published: true, sort_order: 1 };
    case "faq":
      return { question: "", answer_md: "", category: "General", published: false, sort_order: 0 };
  }
}

export async function ResourceFormPage({
  resource,
  id,
}: {
  resource: ResourceKey;
  id?: string;
}) {
  const config = RESOURCES[resource];
  let initial = emptyValues(resource);

  if (id) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.from(config.table).select("*").eq("id", id).maybeSingle();
    if (error) {
      return (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          No se pudo cargar el registro.
        </p>
      );
    }
    if (!data) notFound();

    const record = data as Record<string, unknown>;
    initial = Object.fromEntries(
      config.fields.map((field) => [field.name, (record[field.name] as FormValues[string]) ?? ""]),
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={`/admin/${config.path}`}
          className="inline-flex items-center gap-2 text-sm font-bold text-ventura-purple hover:underline"
        >
          <ArrowLeft aria-hidden className="size-4" /> Volver a {config.plural.toLowerCase()}
        </Link>
        <h1 className="mt-2 font-heading text-2xl font-extrabold text-ventura-purple sm:text-3xl">
          {id ? `Editar ${config.singular}` : `Nuevo ${config.singular}`}
        </h1>
      </div>

      <ResourceForm
        resource={resource}
        fields={config.fields}
        initial={initial}
        id={id}
        backHref={`/admin/${config.path}`}
        singular={config.singular}
      />
    </div>
  );
}
