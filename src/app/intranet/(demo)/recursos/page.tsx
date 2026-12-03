import Link from "next/link";
import { getActiveStudent } from "@/lib/intranet/active-student";
import { DEMO_RESOURCES, getCoursesForStudent } from "@/data/demo";
import { ResourceEmbed } from "@/components/intranet/resource-embed";
import { PageHeader } from "@/components/intranet/page-header";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = { title: "Recursos" };

export default async function ResourcesPage({
  searchParams,
}: {
  searchParams: Promise<{ curso?: string }>;
}) {
  const student = await getActiveStudent();
  const params = await searchParams;
  const courses = getCoursesForStudent(student.id);
  const selected = params.curso ?? "todos";

  const resources = DEMO_RESOURCES.filter((resource) => {
    if (selected === "todos") return true;
    if (selected === "general") return resource.courseId === "general";
    return resource.courseId === selected;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Recursos académicos"
        description="Videos y enlaces seleccionados para reforzar los aprendizajes. Sin carga de archivos."
      />

      <div className="flex flex-wrap gap-2">
        <Link
          href="/intranet/recursos"
          className={cn(
            "rounded-full px-4 py-2 text-sm font-bold",
            selected === "todos"
              ? "bg-ventura-purple text-white"
              : "border border-slate-300 text-slate-700",
          )}
        >
          Todos
        </Link>
        <Link
          href="/intranet/recursos?curso=general"
          className={cn(
            "rounded-full px-4 py-2 text-sm font-bold",
            selected === "general"
              ? "bg-ventura-purple text-white"
              : "border border-slate-300 text-slate-700",
          )}
        >
          Generales
        </Link>
        {courses
          .filter((course) => course.kind === "area")
          .map((course) => (
            <Link
              key={course.id}
              href={`/intranet/recursos?curso=${course.id}`}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-bold",
                selected === course.id
                  ? "bg-ventura-purple text-white"
                  : "border border-slate-300 text-slate-700",
              )}
            >
              {course.name}
            </Link>
          ))}
      </div>

      {resources.length ? (
        <div className="grid gap-5 lg:grid-cols-2">
          {resources.map((resource) => (
            <ResourceEmbed key={resource.id} resource={resource} />
          ))}
        </div>
      ) : (
        <p className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
          No hay recursos para este curso todavía.
        </p>
      )}

      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        <p className="font-bold">Sobre los enlaces</p>
        <p className="mt-1">
          Los videos se muestran con el reproductor de YouTube (modo privacidad) y siempre incluyen
          un enlace para abrirlos aparte. Los PDF de Drive aparecen como enlace pendiente hasta que
          el colegio comparta la carpeta oficial.
        </p>
      </div>
    </div>
  );
}
