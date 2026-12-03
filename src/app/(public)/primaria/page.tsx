import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getContent } from "@/lib/content/get-content";
import { LevelDetail } from "@/components/public/level-detail";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const { levels } = await getContent();
  const level = levels.find((item) => item.slug === "primaria");
  return {
    title: level ? `${level.name} | I.E.P. Ventura` : "Primaria | I.E.P. Ventura",
    description: level?.description,
    alternates: { canonical: "/primaria" },
  };
}

export default async function PrimariaPage() {
  const { levels } = await getContent();
  const level = levels.find((item) => item.slug === "primaria");
  if (!level) notFound();
  return <LevelDetail level={level} />;
}
