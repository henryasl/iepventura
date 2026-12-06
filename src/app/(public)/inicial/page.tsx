import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getContent } from "@/lib/content/get-content";
import { LevelDetail } from "@/components/public/level-detail";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const { levels } = await getContent();
  const level = levels.find((item) => item.slug === "inicial");
  return {
    title: level ? `Nivel ${level.name} en Tacna` : "Inicial en Tacna",
    description: level
      ? `${level.name} en Cono Sur, Tacna. ${level.tagline}. ${level.ageRange}.`
      : undefined,
    alternates: { canonical: "/inicial" },
    openGraph: {
      title: level ? `Nivel ${level.name} en Tacna` : "Inicial en Tacna",
      description: level ? `${level.tagline}. ${level.ageRange}.` : undefined,
      url: "/inicial",
      type: "website",
      images: [{ url: "/portada.png", width: 1584, height: 672, alt: "Estudiantes de la I.E.P. Ventura" }],
    },
    twitter: {
      card: "summary_large_image",
      title: level ? `Nivel ${level.name} en Tacna` : "Inicial en Tacna",
      description: level ? `${level.tagline}. ${level.ageRange}.` : undefined,
      images: ["/portada.png"],
    },
  };
}

export default async function InicialPage() {
  const { levels } = await getContent();
  const level = levels.find((item) => item.slug === "inicial");
  if (!level) notFound();
  return <LevelDetail level={level} />;
}