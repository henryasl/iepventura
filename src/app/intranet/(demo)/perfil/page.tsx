import Link from "next/link";
import { GraduationCap, Mail, MapPin, Phone, ShieldCheck, Users } from "lucide-react";
import { getActiveStudent } from "@/lib/intranet/active-student";
import { DEMO_GUARDIAN, DEMO_STUDENTS } from "@/data/demo";
import { PageHeader } from "@/components/intranet/page-header";

export const dynamic = "force-dynamic";

export const metadata = { title: "Mi perfil" };

export default async function ProfilePage() {
  const active = await getActiveStudent();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Perfil del apoderado"
        description="Datos de contacto y estudiantes vinculados a la cuenta de demostración."
      />

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center gap-5">
          <div className="flex size-20 items-center justify-center rounded-3xl bg-ventura-purple font-heading text-2xl font-extrabold text-ventura-yellow">
            {DEMO_GUARDIAN.name.split(" ").slice(0, 2).map((part) => part[0]).join("")}
          </div>
          <div>
            <h2 className="font-heading text-2xl font-extrabold text-slate-800">{DEMO_GUARDIAN.name}</h2>
            <p className="text-sm text-slate-500">{DEMO_GUARDIAN.relationship} · Apoderada demo</p>
          </div>
        </div>

        <dl className="mt-6 grid gap-3 sm:grid-cols-2">
          <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4">
            <Mail aria-hidden className="mt-0.5 size-4 text-ventura-purple" />
            <div>
              <dt className="text-xs font-bold uppercase text-slate-500">Correo</dt>
              <dd className="text-sm text-slate-800">{DEMO_GUARDIAN.email}</dd>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4">
            <Phone aria-hidden className="mt-0.5 size-4 text-ventura-purple" />
            <div>
              <dt className="text-xs font-bold uppercase text-slate-500">Teléfono</dt>
              <dd className="text-sm text-slate-800">{DEMO_GUARDIAN.phone}</dd>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4 sm:col-span-2">
            <MapPin aria-hidden className="mt-0.5 size-4 text-ventura-purple" />
            <div>
              <dt className="text-xs font-bold uppercase text-slate-500">Dirección</dt>
              <dd className="text-sm text-slate-800">{DEMO_GUARDIAN.address}</dd>
            </div>
          </div>
        </dl>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-slate-800">
          <Users aria-hidden className="size-5 text-ventura-purple" /> Estudiantes vinculados
        </h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {DEMO_STUDENTS.map((student) => (
            <li
              key={student.id}
              className="rounded-xl border border-slate-200 p-4"
            >
              <p className="font-bold text-slate-800">{student.fullName}</p>
              <p className="text-sm text-slate-500">
                {student.level} · {student.grade} “{student.section}”
              </p>
              <p className="mt-1 text-xs text-slate-400">Código {student.code}</p>
              {student.id === active.id ? (
                <span className="mt-2 inline-block rounded-full bg-purple-50 px-2 py-1 text-[10px] font-bold uppercase text-ventura-purple">
                  Vista actual
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-slate-800">
          <ShieldCheck aria-hidden className="size-5 text-ventura-purple" /> Cuenta y privacidad
        </h2>
        <ul className="mt-3 space-y-2 text-sm text-slate-600">
          <li className="flex items-start gap-2">
            <GraduationCap aria-hidden className="mt-0.5 size-4 text-slate-400" />
            Cuenta de demostración creada para mostrar la intranet 2027. No contiene datos reales.
          </li>
          <li className="flex items-start gap-2">
            <ShieldCheck aria-hidden className="mt-0.5 size-4 text-slate-400" />
            Acceso de solo lectura: no es posible modificar calificaciones, asistencia ni datos
            personales desde esta vista.
          </li>
        </ul>
        <p className="mt-4 text-sm">
          Consulta la{" "}
          <Link href="/privacidad" className="font-bold text-ventura-purple underline">
            política de privacidad
          </Link>{" "}
          del colegio.
        </p>
      </section>
    </div>
  );
}
