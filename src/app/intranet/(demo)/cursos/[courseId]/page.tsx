import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, Info } from "lucide-react";
import { getActiveStudent } from "@/lib/intranet/active-student";
import { getCourse } from "@/data/demo";
import { GRADE_SCALE } from "@/data/demo/curriculum";
import { GradeBadge } from "@/components/intranet/grade-badge";
import { cn, formatDateEs } from "@/lib/utils";

export const dynamic = "force-dynamic";

const BIMESTERS = [1, 2, 3, 4] as const;

export default async function CourseDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ courseId: string }>;
  searchParams: Promise<{ bimestre?: string }>;
}) {
  const { courseId } = await params;
  const query = await searchParams;
  const student = await getActiveStudent();
  const course = getCourse(student.id, courseId);
  if (!course) notFound();

  const requested = Number(query.bimestre);
  const selected = BIMESTERS.includes(requested as 1 | 2 | 3 | 4) ? requested : 2;
  const bimester = course.bimesters.find((item) => item.id === selected) ?? course.bimesters[1];

  return (
    <div className="space-y-6">
      <Link
        href="/intranet/cursos"
        className="inline-flex items-center gap-2 text-sm font-bold text-ventura-purple hover:underline"
      >
        <ArrowLeft aria-hidden className="size-4" /> Volver a cursos
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-ventura-purple">
              {course.kind === "workshop" ? "Taller" : "Área CNEB"} · {course.period}
            </p>
            <h1 className="mt-1 font-heading text-2xl font-extrabold text-slate-800">{course.name}</h1>
            <p className="text-sm text-slate-500">
              {course.teacher} · {student.fullName} · {course.grade} “{course.section}”
            </p>
          </div>
          {bimester.finalGrade ? (
            <div className="text-center">
              <p className="text-xs font-bold uppercase text-slate-500">Nota final del bimestre</p>
              <div className="mt-1">
                <GradeBadge grade={bimester.finalGrade} size="lg" />
              </div>
              <p className="mt-1 text-xs text-slate-500">{GRADE_SCALE[bimester.finalGrade].label}</p>
            </div>
          ) : null}
        </div>
      </div>

      <div role="tablist" aria-label="Bimestres" className="flex flex-wrap gap-2">
        {BIMESTERS.map((id) => {
          const item = course.bimesters.find((bimesterItem) => bimesterItem.id === id);
          const active = id === selected;
          return (
            <Link
              key={id}
              role="tab"
              aria-selected={active}
              href={`?bimestre=${id}`}
              className={cn(
                "rounded-full border px-4 py-2 text-sm font-bold",
                active
                  ? "border-ventura-purple bg-ventura-purple text-white"
                  : "border-slate-300 text-slate-700 hover:bg-slate-100",
              )}
            >
              {item?.label ?? `Bimestre ${id}`}
            </Link>
          );
        })}
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-heading text-lg font-bold text-slate-800">
            Competencias del {bimester.label.toLowerCase()}
          </h2>
          <span
            className={cn(
              "rounded-full px-2.5 py-1 text-xs font-bold",
              bimester.status === "closed" && "bg-emerald-50 text-emerald-700",
              bimester.status === "in_progress" && "bg-amber-50 text-amber-800",
              bimester.status === "pending" && "bg-slate-100 text-slate-600",
            )}
          >
            {bimester.status === "closed"
              ? "Cerrado"
              : bimester.status === "in_progress"
                ? "En curso"
                : "Sin iniciar"}
          </span>
        </div>

        {course.kind === "workshop" ? (
          <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
            Los talleres se registran como actividades formativas y no llevan calificación por
            competencia del CNEB.
          </p>
        ) : bimester.competencies.length ? (
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-sm">
              <caption className="sr-only">
                Competencias y calificaciones del {bimester.label}
              </caption>
              <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th scope="col" className="px-3 py-2 font-bold">Competencia</th>
                  <th scope="col" className="px-3 py-2 font-bold">Peso</th>
                  <th scope="col" className="px-3 py-2 font-bold">Calificación</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bimester.competencies.map((item) => (
                  <tr key={item.competencyId}>
                    <td className="px-3 py-3">
                      <p className="font-semibold text-slate-800">{item.competency}</p>
                      {item.comment ? (
                        <p className="mt-1 text-xs text-slate-500">{item.comment}</p>
                      ) : null}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-slate-600">
                      {Math.round(item.weight * 100)}%
                    </td>
                    <td className="px-3 py-3">
                      <GradeBadge grade={item.grade} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="mt-4 flex items-start gap-2 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
            <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-slate-400" />
            {bimester.status === "pending"
              ? "Este bimestre aún no inicia. No hay calificaciones registradas."
              : "El docente aún no registró calificaciones para este bimestre."}
          </div>
        )}

        {bimester.teacherObservation ? (
          <div className="mt-4 rounded-xl border border-ventura-border bg-ventura-bg p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-ventura-purple">
              Observación del docente
            </p>
            <p className="mt-1 text-sm text-slate-700">{bimester.teacherObservation}</p>
          </div>
        ) : null}

        {bimester.finalGrade ? (
          <p className="mt-4 text-xs text-slate-500">
            La nota final del bimestre se calcula con pesos configurables por competencia; no se
            asume un promedio simple. Valor de ejemplo para la demo.
          </p>
        ) : null}
      </section>

      <div className="flex flex-wrap gap-3">
        <Link
          href={`/intranet/recursos?curso=${course.id}`}
          className="inline-flex items-center gap-2 rounded-full border border-ventura-purple px-4 py-2 text-sm font-bold text-ventura-purple"
        >
          Ver recursos del curso <ExternalLink aria-hidden className="size-4" />
        </Link>
        <Link
          href="/intranet/observaciones"
          className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-4 py-2 text-sm font-bold text-slate-700"
        >
          Observaciones del bimestre
        </Link>
      </div>

      {bimester.id === 2 && bimester.teacherObservation ? (
        <p className="text-xs text-slate-400">
          Observación registrada el {formatDateEs("2027-07-23")}.
        </p>
      ) : null}
    </div>
  );
}