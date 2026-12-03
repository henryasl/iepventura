import Link from "next/link";
import { ArrowRight, BookOpen, Check, Shapes } from "lucide-react";
import type { Level } from "@/types/content";
import { SectionHeading } from "@/components/ui/section-heading";

export function LevelsSection({ levels }: { levels: Level[] }) {
  if (!levels.length) return null;

  return (
    <section id="niveles" className="bg-ventura-bg py-20">
      <div className="container-ventura">
        <SectionHeading
          eyebrow="Niveles educativos"
          title="Acompañamos cada etapa"
          description="Inicial y Primaria con propuestas adaptadas al desarrollo de cada estudiante."
        />

        <div className="mt-12 grid gap-8 md:grid-cols-2">
          {levels.map((level) => {
            const isInicial = level.slug === "inicial";
            const Icon = isInicial ? Shapes : BookOpen;
            return (
              <article
                key={level.id}
                className="group relative overflow-hidden rounded-3xl border-t-8 border-ventura-yellow bg-white p-7 shadow-soft transition hover:-translate-y-1"
              >
                <span className="absolute right-0 top-0 rounded-bl-2xl bg-ventura-purple px-3 py-1 text-xs font-bold text-white">
                  {level.ageRange}
                </span>

                <div className="mb-6 flex h-32 items-center justify-center rounded-2xl bg-ventura-yellow/15">
                  <Icon aria-hidden className="size-16 text-ventura-purple" strokeWidth={1.4} />
                </div>

                <h3 className="text-center font-heading text-2xl font-extrabold text-ventura-purple">
                  {level.name}
                </h3>
                <p className="mt-1 text-center text-sm font-semibold text-ventura-gold-ink">
                  {level.tagline}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-slate-600">{level.description}</p>

                <ul className="mt-5 grid gap-2 text-sm text-slate-600">
                  {level.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                      <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                      {feature}
                    </li>
                  ))}
                </ul>

                <Link
                  href={`/${level.slug}`}
                  className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border-2 border-ventura-purple px-5 py-2.5 font-bold text-ventura-purple transition group-hover:bg-ventura-purple group-hover:text-white"
                >
                  Más información
                  <ArrowRight aria-hidden className="size-4" />
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
