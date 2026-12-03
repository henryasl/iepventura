import { getActiveStudent } from "@/lib/intranet/active-student";
import { DEMO_OBSERVATIONS, getCoursesForStudent } from "@/data/demo";
import { PageHeader } from "@/components/intranet/page-header";
import { cn, formatDateEs } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = { title: "Observaciones" };

export default async function ObservationsPage() {
  const student = await getActiveStudent();
  const observations = DEMO_OBSERVATIONS[student.id] ?? [];
  const courses = getCoursesForStudent(student.id).filter((course) => course.kind === "area");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Observaciones por bimestre"
        description={`Comentarios del tutor y de los docentes de ${student.firstName}. Solo lectura.`}
      />

      <div className="space-y-4">
        {observations.map((observation) => {
          const courseNotes = courses
            .map((course) => {
              const bimester = course.bimesters.find((item) => item.id === observation.bimesterId);
              return bimester?.teacherObservation
                ? { course: course.name, teacher: course.teacher, text: bimester.teacherObservation }
                : null;
            })
            .filter((item): item is { course: string; teacher: string; text: string } => Boolean(item));

          return (
            <section key={observation.bimesterId} className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-heading text-lg font-bold text-slate-800">
                  {observation.bimesterLabel}
                </h2>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-1 text-xs font-bold",
                    observation.status === "closed" && "bg-emerald-50 text-emerald-700",
                    observation.status === "in_progress" && "bg-amber-50 text-amber-800",
                    observation.status === "pending" && "bg-slate-100 text-slate-600",
                  )}
                >
                  {observation.status === "closed"
                    ? "Cerrado"
                    : observation.status === "in_progress"
                      ? "En curso"
                      : "Pendiente"}
                </span>
              </div>

              {observation.text ? (
                <div className="mt-3 rounded-xl bg-ventura-bg p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-ventura-purple">
                    Tutor de aula · {observation.tutor}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-700">{observation.text}</p>
                  {observation.date ? (
                    <p className="mt-2 text-xs text-slate-500">{formatDateEs(observation.date)}</p>
                  ) : null}
                </div>
              ) : (
                <p className="mt-3 text-sm text-slate-600">
                  Este bimestre aún no tiene observaciones registradas.
                </p>
              )}

              {courseNotes.length ? (
                <details className="mt-3 rounded-xl border border-slate-200 p-4">
                  <summary className="cursor-pointer text-sm font-bold text-ventura-purple">
                    Comentarios por curso ({courseNotes.length})
                  </summary>
                  <ul className="mt-3 space-y-3">
                    {courseNotes.map((note) => (
                      <li key={`${observation.bimesterId}-${note.course}`}>
                        <p className="text-sm font-semibold text-slate-800">
                          {note.course} · <span className="font-normal text-slate-500">{note.teacher}</span>
                        </p>
                        <p className="text-sm text-slate-600">{note.text}</p>
                      </li>
                    ))}
                  </ul>
                </details>
              ) : null}
            </section>
          );
        })}
      </div>

      <p className="text-xs text-slate-500">
        Las observaciones son de demostración y no reemplazan los documentos oficiales del colegio.
      </p>
    </div>
  );
}
