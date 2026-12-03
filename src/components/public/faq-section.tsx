import { ChevronDown } from "lucide-react";
import type { FaqItem } from "@/types/content";
import { SectionHeading } from "@/components/ui/section-heading";
import { Markdown } from "@/components/ui/markdown";

export function FaqSection({ faqs }: { faqs: FaqItem[] }) {
  if (!faqs.length) return null;

  return (
    <section id="preguntas" className="bg-white py-20">
      <div className="container-ventura">
        <SectionHeading
          eyebrow="Preguntas frecuentes"
          title="Resolvemos tus dudas"
          description="Si necesitas más información, escríbenos y con gusto te ayudamos."
        />

        <div className="mx-auto mt-10 max-w-3xl divide-y divide-ventura-border rounded-3xl border border-ventura-border bg-white shadow-card">
          {faqs.map((faq) => (
            <details key={faq.id} className="group px-5 py-1 sm:px-7">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-bold text-ventura-purple marker:hidden">
                <span>{faq.question}</span>
                <ChevronDown
                  aria-hidden
                  className="size-5 shrink-0 transition group-open:rotate-180"
                />
              </summary>
              <div className="pb-5 text-sm">
                <Markdown content={faq.answerMd} />
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
