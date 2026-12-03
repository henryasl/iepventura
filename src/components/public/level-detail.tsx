import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import type { Level } from "@/types/content";

export function LevelDetail({ level }: { level: Level }) {
  return (
    <>
      <section className="relative overflow-hidden bg-white py-16">
        <div
          aria-hidden="true"
          className="blob absolute -right-24 -top-24 h-80 w-96 bg-purple-100/70"
        />
        <div className="container-ventura relative">
          <Link
            href="/#niveles"
            className="inline-flex items-center gap-2 text-sm font-bold text-ventura-purple hover:underline"
          >
            <ArrowLeft aria-hidden className="size-4" />
            Volver a niveles
          </Link>

          <div className="mt-8 grid items-center gap-10 lg:grid-cols-2">
            <div>
              <span className="inline-block rounded-full border border-ventura-yellow bg-ventura-yellow/20 px-4 py-1 text-xs font-extrabold uppercase tracking-[0.16em] text-ventura-purple">
                Nivel {level.name}
              </span>
              <h1 className="mt-4 text-4xl font-extrabold leading-tight text-ventura-purple sm:text-5xl">
                {level.tagline}
              </h1>
              <p className="mt-4 text-lg leading-relaxed text-slate-600">{level.description}</p>
              <p className="mt-4 inline-block rounded-full bg-ventura-bg px-4 py-1.5 text-sm font-bold text-ventura-purple">
                {level.ageRange}
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/#admision"
                  className="inline-flex min-h-12 items-center gap-2 rounded-full bg-ventura-purple px-6 py-3 font-bold text-white hover:bg-ventura-light"
                >
                  Solicitar información
                  <ArrowRight aria-hidden className="size-4" />
                </Link>
                <Link
                  href="/#niveles"
                  className="inline-flex min-h-12 items-center rounded-full border-2 border-ventura-purple px-6 py-3 font-bold text-ventura-purple hover:bg-purple-50"
                >
                  Ver niveles
                </Link>
              </div>
            </div>

            <div className="relative">
              <Image
                src={level.slug === "inicial" ? "/nosotros.jpg" : "/actividad.jpg"}
                alt={`Actividades del nivel ${level.name}`}
                width={1280}
                height={960}
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="h-[360px] w-full rounded-3xl object-cover shadow-soft"
                priority
              />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-ventura-bg py-16">
        <div className="container-ventura">
          <h2 className="text-2xl font-extrabold text-ventura-purple">Qué encontrarás en {level.name}</h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {level.features.map((feature) => (
              <li
                key={feature}
                className="flex items-start gap-3 rounded-2xl border border-ventura-border bg-white p-4 text-sm text-slate-700 shadow-sm"
              >
                <Check aria-hidden className="mt-0.5 size-5 shrink-0 text-emerald-600" />
                {feature}
              </li>
            ))}
          </ul>
          <div className="mt-8 rounded-2xl border border-ventura-yellow bg-ventura-yellow/15 p-5 text-sm text-ventura-purple">
            ¿Quieres conocer los costos y las vacantes disponibles? Completa el formulario de
            admisión o escríbenos por WhatsApp.
          </div>
        </div>
      </section>
    </>
  );
}
