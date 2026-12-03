import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getContent } from "@/lib/content/get-content";
import { LevelDetail } from "@/components/public/level-detail";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const { levels } = await getContent();
  const level = levels.find((item) => item.slug === "inicial");
  return {
    title: level ? `${level.name} | I.E.P. Ventura` : "Inicial | I.E.P. Ventura",
    description: level?.description,
    alternates: { canonical: "/inicial" },
  };
}

export default async function InicialPage() {
  const { levels } = await getContent();
  const level = levels.find((item) => item.slug === "inicial");
  if (!level) notFound();
  return <LevelDetail level={level} />;
}
