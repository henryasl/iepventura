import Link from "next/link";
import { ArrowDown, ArrowRight, MapPin, Star } from "lucide-react";
import { LottieHero } from "./lottie-hero";

export function Hero({ admissionYear }: { admissionYear: number }) {
  return (
    <section id="inicio" className="relative overflow-hidden bg-white">
      <div
        aria-hidden="true"
        className="blob absolute -right-24 -top-24 h-[420px] w-[520px] bg-purple-100/70"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-16 -left-16 h-64 w-64 rounded-full bg-ventura-yellow/15"
      />

      <div className="container-ventura relative grid items-center gap-10 py-16 md:grid-cols-2 md:py-24">
        <div className="text-center md:text-left">
          <span className="inline-flex items-center gap-2 rounded-full border border-ventura-yellow bg-ventura-yellow/15 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.16em] text-ventura-purple">
            <Star aria-hidden className="size-3.5 fill-ventura-yellow text-ventura-yellow" />
            Excelencia educativa
          </span>

          <h1 className="mt-6 text-4xl font-extrabold leading-[1.08] tracking-tight text-ventura-purple sm:text-5xl lg:text-6xl">
            Educación que inspira el{" "}
            <span className="relative inline-block whitespace-nowrap">
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-1 -z-0 h-4 -rotate-1 bg-ventura-yellow/70 sm:h-5"
              />
              <span className="relative">futuro</span>
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-lg text-base leading-relaxed text-slate-600 md:mx-0 md:text-lg">
            En <strong className="text-ventura-purple">VENTURA</strong> formamos líderes con sólidos
            valores, tecnología y una metodología centrada en el estudiante.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row md:justify-start">
            <Link
              href="/#admision"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-ventura-purple px-7 py-3 font-bold text-white shadow-lg transition hover:bg-ventura-light"
            >
              Postula ahora
              <ArrowRight aria-hidden className="size-4" />
            </Link>
            <Link
              href="/#nosotros"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-ventura-purple px-7 py-3 font-bold text-ventura-purple transition hover:bg-purple-50"
            >
              Conócenos
              <ArrowDown aria-hidden className="size-4" />
            </Link>
          </div>

          <p className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-500">
            <MapPin aria-hidden className="size-4 text-ventura-purple" />
            Inicial y Primaria · Cono Sur, Tacna · Admisión {admissionYear}
          </p>
        </div>

        <div className="relative">
          <div
            aria-hidden="true"
            className="absolute inset-8 rounded-full bg-gradient-to-br from-ventura-yellow/20 to-purple-200/40 blur-2xl"
          />
          <LottieHero />
        </div>
      </div>
    </section>
  );
}
