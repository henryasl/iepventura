import Link from "next/link";
import { ArrowRight, BookOpen, CalendarCheck, Clock, Users } from "lucide-react";
import { getActiveStudent } from "@/lib/intranet/active-student";
import {
  BIMESTER_RANGES,
  DEMO_ATTENDANCE,
  DEMO_STUDENTS,
  getCoursesForStudent,
} from "@/data/demo";
import { countAttendance } from "@/lib/intranet/attendance";
import { GradeBadge } from "@/components/intranet/grade-badge";
import { PageHeader } from "@/components/intranet/page-header";
import { StatCard } from "@/components/intranet/stat-card";
import { StudentSwitch } from "@/components/intranet/student-switch";
import { getInitials } from "@/lib/utils";

export const dynamic = "force-dynamic";

function bimesterRecords(studentId: string, bimester: 1 | 2 | 3) {
  const range = BIMESTER_RANGES[bimester - 1];
  return (DEMO_ATTENDANCE[studentId] ?? []).filter(
    (record) => record.date >= range.start && record.date <= range.end,
  );
}

export default async function IntranetPanelPage() {
  const active = await getActiveStudent();
  const courses = getCoursesForStudent(active.id).filter((course) => course.kind === "area");
  const records = bimesterRecords(active.id, 2);
  const attendance = countAttendance(records);
  const latestGrades = courses.slice(0, 4).map((course) => ({
    course,
    final: course.bimesters.find((bimester) => bimester.id === 2)?.finalGrade,
  }));

  return (
    <div className="space-y-8">
      <PageHeader
        title="Panel principal"
        description="Resumen del año académico 2027. Toda la información es de demostración."
        actions={
          <Link
            href="/intranet/recursos"
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-ventura-purple px-4 py-2 text-sm font-bold text-ventura-purple"
          >
            Recursos <ArrowRight aria-hidden className="size-4" />
          </Link>
        }
      />

      <section aria-labelledby="hijos-title">
        <h2 id="hijos-title" className="mb-3 font-heading text-lg font-bold text-slate-800">
          Mis hijos
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {DEMO_STUDENTS.map((student) => {
            const studentCourses = getCoursesForStudent(student.id).filter(
              (course) => course.kind === "area",
            );
            const studentAttendance = countAttendance(bimesterRecords(student.id, 2));
            const isActive = student.id === active.id;

            return (
              <article
                key={student.id}
                className={`rounded-2xl border bg-white p-5 ${
                  isActive ? "border-ventura-purple shadow-sm" : "border-slate-200"
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-ventura-purple font-heading text-lg font-extrabold text-ventura-yellow">
                    {getInitials(student.fullName)}
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate font-heading text-lg font-bold text-slate-800">
                      {student.fullName}
                    </h3>
                    <p className="text-sm text-slate-500">
                      {student.level} · {student.grade} “{student.section}”
                    </p>
                    <p className="mt-1 text-xs text-slate-400">Código {student.code}</p>
                  </div>
                  {isActive ? (
                    <span className="ml-auto rounded-full bg-purple-50 px-2 py-1 text-[10px] font-bold uppercase text-ventura-purple">
                      Activo
                    </span>
                  ) : null}
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-xs font-bold uppercase text-slate-500">Asistencia B2</p>
                    <p className="mt-1 font-heading text-xl font-extrabold text-slate-800">
                      {studentAttendance.rate}%
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-xs font-bold uppercase text-slate-500">Cursos</p>
                    <p className="mt-1 font-heading text-xl font-extrabold text-slate-800">
                      {studentCourses.length}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {studentCourses.slice(0, 3).map((course) => {
                    const final = course.bimesters.find((bimester) => bimester.id === 2)?.finalGrade;
                    return (
                      <span
                        key={course.id}
                        className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-2.5 py-1 text-xs text-slate-600"
                      >
                        {course.name}
                        {final ? <GradeBadge grade={final} size="sm" /> : null}
                      </span>
                    );
                  })}
                </div>

                <div className="mt-4">
                  {isActive ? (
                    <Link
                      href="/intranet/estudiante"
                      className="inline-flex min-h-10 items-center gap-2 text-sm font-bold text-ventura-purple hover:underline"
                    >
                      Ver ficha del estudiante <ArrowRight aria-hidden className="size-4" />
                    </Link>
                  ) : (
                    <StudentSwitch
                      student={student}
                      next="/intranet/panel"
                      label={`Ver panel de ${student.firstName}`}
                    />
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="resumen-title">
        <h2 id="resumen-title" className="mb-3 font-heading text-lg font-bold text-slate-800">
          Resumen de {active.firstName}
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Cursos" value={courses.length} detail="Áreas del CNEB" icon={BookOpen} />
          <StatCard
            label="Asistencia B2"
            value={`${attendance.rate}%`}
            detail={`${attendance.present + attendance.late} de ${attendance.total} días`}
            icon={CalendarCheck}
            tone="green"
          />
          <StatCard label="Faltas" value={attendance.absent} detail="Bimestre II" icon={Users} tone="red" />
          <StatCard label="Tardanzas" value={attendance.late} detail="Bimestre II" icon={Clock} tone="amber" />
        </div>
      </section>

      <section aria-labelledby="notas-title" className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 id="notas-title" className="font-heading text-lg font-bold text-slate-800">
            Últimas calificaciones
          </h2>
          <Link href="/intranet/cursos" className="text-xs font-bold text-ventura-purple underline">
            Ver todos los cursos
          </Link>
        </div>
        <div className="mt-3 divide-y divide-slate-100">
          {latestGrades.map(({ course, final }) => (
            <div key={course.id} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-800">{course.name}</p>
                <p className="truncate text-xs text-slate-500">{course.teacher}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {final ? <GradeBadge grade={final} /> : <span className="text-xs text-slate-400">En curso</span>}
                <Link
                  href={`/intranet/cursos/${course.id}`}
                  aria-label={`Ver detalle de ${course.name}`}
                  className="rounded-full p-1 text-slate-400 hover:text-ventura-purple"
                >
                  <ArrowRight aria-hidden className="size-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { href: "/intranet/asistencia", title: "Asistencia", detail: "Calendario y resumen por bimestre." },
          { href: "/intranet/horario", title: "Horario semanal", detail: "Cursos, docentes y recreos." },
          { href: "/intranet/observaciones", title: "Observaciones", detail: "Comentarios del tutor y docentes." },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-ventura-purple"
          >
            <p className="font-bold text-slate-800">{item.title}</p>
            <p className="mt-1 text-sm text-slate-500">{item.detail}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}