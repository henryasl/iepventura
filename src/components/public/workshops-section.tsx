import { Bot, Code2, Languages, Music, Sparkles } from "lucide-react";
import type { Workshop } from "@/types/content";
import { SectionHeading } from "@/components/ui/section-heading";

const icons = {
  bot: Bot,
  code: Code2,
  languages: Languages,
  music: Music,
  sparkles: Sparkles,
} as const;

export function WorkshopsSection({ workshops }: { workshops: Workshop[] }) {
  if (!workshops.length) return null;

  return (
    <section id="talleres" className="relative overflow-hidden bg-ventura-purple py-20">
      <div
        aria-hidden="true"
        className="absolute -right-20 top-10 size-72 rounded-full bg-ventura-yellow/20 blur-3xl"
      />
      <div className="container-ventura relative">
        <SectionHeading
          eyebrow="Descubre el talento"
          title="Talleres extracurriculares"
          description="Espacios para potenciar habilidades artísticas y tecnológicas."
          tone="dark"
        />

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {workshops.map((workshop) => {
            const Icon = icons[workshop.icon as keyof typeof icons] ?? Sparkles;
            return (
              <article
                key={workshop.id}
                className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center transition hover:bg-white/10"
              >
                <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-ventura-yellow text-ventura-purple">
                  <Icon aria-hidden className="size-8" />
                </div>
                <h3 className="font-heading text-lg font-bold text-white">{workshop.name}</h3>
                <p className="mt-2 text-sm text-purple-100">{workshop.description}</p>
                {workshop.schedule ? (
                  <p className="mt-3 text-xs font-semibold text-ventura-yellow">
                    {workshop.schedule}
                  </p>
                ) : null}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
