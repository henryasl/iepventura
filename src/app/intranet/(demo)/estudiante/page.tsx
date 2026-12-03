import Link from "next/link";
import { ArrowRight, BookOpen, CalendarCheck, GraduationCap, UserRound } from "lucide-react";
import { getActiveStudent } from "@/lib/intranet/active-student";
import { DEMO_GUARDIAN, DEMO_ATTENDANCE, BIMESTER_RANGES, getCoursesForStudent } from "@/data/demo";
import { TRANSVERSAL_COMPETENCIES } from "@/data/demo/curriculum";
import { countAttendance } from "@/lib/intranet/attendance";
import { PageHeader } from "@/components/intranet/page-header";
import { formatDateEs } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = { title: "Estudiante" };

export default async function StudentPage() {
  const student = await getActiveStudent();
  const courses = getCoursesForStudent(student.id).filter((course) => course.kind === "area");
  const range = BIMESTER_RANGES[1];
  const attendance = countAttendance(
    (DEMO_ATTENDANCE[student.id] ?? []).filter(
      (record) => record.date >= range.start && record.date <= range.end,
    ),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Ficha del estudiante"
        description="Datos académicos y de matrícula del año 2027 (demostración)."
      />

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center gap-5">
          <div className="flex size-20 items-center justify-center rounded-3xl bg-ventura-purple font-heading text-2xl font-extrabold text-ventura-yellow">
            {student.firstName[0]}
            {student.lastName[0]}
          </div>
          <div>
            <h2 className="font-heading text-2xl font-extrabold text-slate-800">{student.fullName}</h2>
            <p className="text-sm text-slate-500">
              {student.level} · {student.grade} “{student.section}” · Código {student.code}
            </p>
          </div>
        </div>

        <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ["Nivel", student.level],
            ["Grado y sección", `${student.grade} “${student.section}”`],
            ["Año académico", "2027"],
            ["Fecha de nacimiento", formatDateEs(student.birthDate)],
            ["Tutor de aula", student.tutor],
            ["Estado de matrícula", "Matriculado (demo)"],
            ["Apoderada", DEMO_GUARDIAN.name],
            ["Vínculo", DEMO_GUARDIAN.relationship],
            ["Sede", "Tacna (demo)"],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl bg-slate-50 p-4">
              <dt className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</dt>
              <dd className="mt-1 text-sm font-semibold text-slate-800">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500">
            <BookOpen aria-hidden className="size-4" /> Cursos
          </p>
          <p className="mt-2 font-heading text-2xl font-extrabold text-slate-800">{courses.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500">
            <CalendarCheck aria-hidden className="size-4" /> Asistencia B2
          </p>
          <p className="mt-2 font-heading text-2xl font-extrabold text-slate-800">{attendance.rate}%</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500">
            <GraduationCap aria-hidden className="size-4" /> Bimestres cerrados
          </p>
          <p className="mt-2 font-heading text-2xl font-extrabold text-slate-800">2 de 4</p>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-heading text-lg font-bold text-slate-800">
          Competencias transversales
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Se evalúan de forma transversal en todas las áreas, no como un área independiente.
        </p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {TRANSVERSAL_COMPETENCIES.map((item) => (
            <li key={item} className="rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
              {item}
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-slate-800">
          <UserRound aria-hidden className="size-5 text-ventura-purple" /> Datos del apoderado
        </h2>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-bold uppercase text-slate-500">Nombre</dt>
            <dd className="text-sm text-slate-800">{DEMO_GUARDIAN.name}</dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase text-slate-500">Correo</dt>
            <dd className="text-sm text-slate-800">{DEMO_GUARDIAN.email}</dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase text-slate-500">Teléfono</dt>
            <dd className="text-sm text-slate-800">{DEMO_GUARDIAN.phone}</dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase text-slate-500">Dirección</dt>
            <dd className="text-sm text-slate-800">{DEMO_GUARDIAN.address}</dd>
          </div>
        </dl>
        <Link
          href="/intranet/perfil"
          className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-ventura-purple underline"
        >
          Ver perfil completo <ArrowRight aria-hidden className="size-4" />
        </Link>
      </section>
    </div>
  );
}