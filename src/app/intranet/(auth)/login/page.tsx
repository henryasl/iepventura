import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, Lock } from "lucide-react";
import { ParentLoginForm } from "@/components/intranet/parent-login-form";

export const metadata: Metadata = {
  title: "Intranet de apoderados",
  robots: { index: false, follow: false },
};

export default async function IntranetLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ config?: string }>;
}) {
  const params = await searchParams;

  return (
    <main className="grid min-h-dvh bg-white lg:grid-cols-2">
      <section className="relative hidden overflow-hidden bg-ventura-purple p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div aria-hidden className="blob absolute -right-24 -top-24 size-96 bg-ventura-yellow/20" />
        <div aria-hidden className="absolute -bottom-20 -left-20 size-72 rounded-full bg-white/10" />
        <div className="relative">
          <Link href="/" className="inline-flex items-center gap-3">
            <Image src="/logo.png" alt="" width={48} height={44} className="size-11 rounded-xl bg-white object-contain" />
            <span className="font-heading text-xl font-extrabold">I.E.P. Ventura</span>
          </Link>
          <h1 className="mt-16 max-w-md text-4xl font-extrabold leading-tight">
            La intranet de las familias, lista para 2027.
          </h1>
          <p className="mt-4 max-w-md text-purple-100">
            Consulta calificaciones por competencia, asistencia, horarios y recursos en un solo
            lugar.
          </p>
          <ul className="mt-8 space-y-3 text-sm text-purple-50">
            {[
              "Calificaciones literales del CNEB (AD, A, B, C).",
              "Asistencia por mes y por bimestre.",
              "Observaciones y recursos con vista previa.",
              "Acceso de solo lectura para apoderados.",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckCircle2 aria-hidden className="mt-0.5 size-5 shrink-0 text-ventura-yellow" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-purple-200">
          Versión de demostración con datos ficticios. No contiene información de estudiantes
          reales.
        </p>
      </section>

      <section className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-6 text-center lg:text-left">
            <span className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
              <Lock aria-hidden className="size-3.5" />
              Acceso de demostración
            </span>
            <h2 className="mt-4 font-heading text-2xl font-extrabold text-ventura-purple">
              Intranet de apoderados
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Ingresa con tu cuenta o prueba la demo con datos ficticios.
            </p>
          </div>

          <ParentLoginForm configMissing={params.config === "missing"} />

          <p className="mt-8 text-center text-xs text-slate-500">
            <Link href="/" className="font-semibold text-ventura-purple underline">
              Volver a la web pública
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
