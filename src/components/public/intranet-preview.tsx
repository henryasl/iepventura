import Link from "next/link";
import { ArrowRight, Lock } from "lucide-react";

export function IntranetPreview() {
  return (
    <section id="intranet" className="relative overflow-hidden bg-white py-20">
      <div
        aria-hidden="true"
        className="absolute -left-24 top-1/3 size-72 rounded-full bg-ventura-yellow/15 blur-3xl"
      />
      <div className="container-ventura relative grid items-center gap-12 lg:grid-cols-2">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-ventura-yellow/20 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.16em] text-ventura-purple">
            <Lock aria-hidden className="size-3.5" />
            Intranet para familias
          </span>
          <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-ventura-purple sm:text-4xl">
            Así será la plataforma de padres en 2027
          </h2>
          <p className="mt-4 max-w-lg leading-relaxed text-slate-600">
            Consulta calificaciones por competencia, asistencia, horarios, observaciones y recursos
            académicos desde un solo lugar. La versión disponible hoy es una{" "}
            <strong className="text-ventura-purple">demostración con datos ficticios</strong>.
          </p>

          <ul className="mt-6 space-y-2 text-sm text-slate-600">
            {[
              "Calificaciones por competencia del CNEB (AD, A, B, C).",
              "Asistencia por mes y bimestre.",
              "Horario semanal y observaciones del docente.",
              "Recursos con vista previa dentro de la web.",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-full bg-ventura-yellow" />
                {item}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/intranet/login"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-ventura-purple px-7 py-3 font-bold text-white shadow-lg transition hover:bg-ventura-light"
            >
              Ver demo de la intranet
              <ArrowRight aria-hidden className="size-4" />
            </Link>
            <Link
              href="/#admision"
              className="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-ventura-purple px-7 py-3 font-bold text-ventura-purple transition hover:bg-purple-50"
            >
              Solicitar admisión
            </Link>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            Datos de demostración. Las imágenes son una vista previa ilustrativa; no corresponden a
            estudiantes reales.
          </p>
        </div>

        <div className="relative">
          <div className="overflow-hidden rounded-3xl border border-ventura-border bg-ventura-bg p-3 shadow-soft">
            <div className="mb-2 flex items-center gap-1.5 px-2" aria-hidden="true">
              <span className="size-2.5 rounded-full bg-red-400" />
              <span className="size-2.5 rounded-full bg-amber-400" />
              <span className="size-2.5 rounded-full bg-emerald-400" />
            </div>
            {/* Vista previa ilustrativa; las capturas reales se generan con la demo desplegada. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/demo/panel.svg"
              alt="Vista previa del panel principal de la intranet de padres"
              width={1200}
              height={800}
              loading="lazy"
              className="w-full rounded-2xl border border-ventura-border"
            />
          </div>
          <div className="mt-5 overflow-hidden rounded-3xl border border-ventura-border bg-ventura-bg p-3 shadow-card sm:ml-16">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/demo/curso.svg"
              alt="Vista previa del detalle de curso con competencias y bimestres"
              width={1200}
              height={800}
              loading="lazy"
              className="w-full rounded-2xl border border-ventura-border"
            />
          </div>
        </div>
      </div>
    </section>
  );
}