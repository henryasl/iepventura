import type { Metadata } from "next";
import { getContent } from "@/lib/content/get-content";
import { NewsCard } from "@/components/public/news-card";
import { SectionHeading } from "@/components/ui/section-heading";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Noticias y eventos",
  description: "Novedades, eventos y logros de la I.E.P. Ventura en Tacna.",
  alternates: { canonical: "/noticias" },
  openGraph: {
    title: "Noticias y eventos",
    description: "Novedades, eventos y logros de la I.E.P. Ventura en Tacna.",
    url: "/noticias",
    type: "website",
    images: [{ url: "/portada.png", width: 1751, height: 992, alt: "I.E.P. Ventura" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Noticias y eventos",
    description: "Novedades, eventos y logros de la I.E.P. Ventura en Tacna.",
    images: ["/portada.png"],
  },
};

export default async function NewsIndexPage() {
  const { news } = await getContent();

  return (
    <section className="bg-ventura-bg py-16">
      <div className="container-ventura">
        <SectionHeading
          eyebrow="Actualidad"
          title="Noticias y eventos"
          description="Lo que ocurre en la familia Ventura."
          align="left"
          className="max-w-none"
        />

        {news.length ? (
          <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {news.map((item) => (
              <NewsCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <p className="mt-10 rounded-2xl bg-white p-6 text-slate-600">
            Pronto publicaremos nuevas noticias.
          </p>
        )}
      </div>
    </section>
  );
}