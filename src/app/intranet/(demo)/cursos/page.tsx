import Link from "next/link";
import { ArrowRight, BookOpen, Wrench } from "lucide-react";
import { getActiveStudent } from "@/lib/intranet/active-student";
import { getCoursesForStudent } from "@/data/demo";
import { GradeBadge } from "@/components/intranet/grade-badge";

export const dynamic = "force-dynamic";

export const metadata = { title: "Cursos" };

export default async function CoursesPage() {
  const student = await getActiveStudent();
  const courses = getCoursesForStudent(student.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-ventura-purple sm:text-3xl">Cursos</h1>
        <p className="mt-1 text-sm text-slate-600">
          {student.fullName} · {student.level} · {student.grade} “{student.section}” · Periodo 2027
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {courses.map((course) => {
          const closed = course.bimesters.find((bimester) => bimester.id === 2);
          return (
            <article key={course.id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-start justify-between gap-2">
                <span className="flex size-10 items-center justify-center rounded-xl bg-purple-50 text-ventura-purple">
                  {course.kind === "workshop" ? (
                    <Wrench aria-hidden className="size-5" />
                  ) : (
                    <BookOpen aria-hidden className="size-5" />
                  )}
                </span>
                <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-bold uppercase text-slate-600">
                  {course.kind === "workshop" ? "Taller" : "Área CNEB"}
                </span>
              </div>
              <h2 className="mt-3 font-heading text-lg font-bold text-slate-800">{course.name}</h2>
              <p className="text-sm text-slate-500">{course.teacher}</p>
              <dl className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-600">
                <div>
                  <dt className="font-bold uppercase text-slate-400">Grado</dt>
                  <dd>{course.grade} “{course.section}”</dd>
                </div>
                <div>
                  <dt className="font-bold uppercase text-slate-400">Periodo</dt>
                  <dd>{course.period}</dd>
                </div>
              </dl>
              <div className="mt-auto flex items-center justify-between pt-4">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  {course.kind === "workshop" ? (
                    <span>Sin nota por competencia</span>
                  ) : closed?.finalGrade ? (
                    <>
                      <span>Bimestre II</span>
                      <GradeBadge grade={closed.finalGrade} size="sm" />
                    </>
                  ) : (
                    <span>En curso</span>
                  )}
                </div>
                <Link
                  href={`/intranet/cursos/${course.id}`}
                  className="inline-flex items-center gap-1 text-sm font-bold text-ventura-purple hover:underline"
                >
                  Ver detalle <ArrowRight aria-hidden className="size-4" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
