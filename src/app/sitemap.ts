import type { MetadataRoute } from "next";
import { getContent } from "@/lib/content/get-content";
import { SITE_URL } from "@/lib/supabase/config";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { news } = await getContent();
  const base = SITE_URL.replace(/\/$/, "");

  const staticRoutes = [
    "",
    "/inicial",
    "/primaria",
    "/noticias",
    "/privacidad",
    "/libro-de-reclamaciones",
  ].map((route) => ({
    url: `${base}${route}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: route === "" ? 1 : 0.7,
  }));

  const newsRoutes = news.map((item) => ({
    url: `${base}/noticias/${item.slug}`,
    lastModified: item.publishedAt ? new Date(item.publishedAt) : new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [...staticRoutes, ...newsRoutes];
}
