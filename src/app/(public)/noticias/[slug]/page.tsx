import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getContent } from "@/lib/content/get-content";
import { Markdown } from "@/components/ui/markdown";
import { formatDateEs } from "@/lib/utils";

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { news } = await getContent();
  const item = news.find((entry) => entry.slug === slug);
  if (!item) return { title: "Noticia no encontrada" };
  return {
    title: item.title,
    description: item.excerpt,
    alternates: { canonical: `/noticias/${item.slug}` },
    openGraph: {
      title: item.title,
      description: item.excerpt,
      url: `/noticias/${item.slug}`,
      type: "article",
      publishedTime: item.publishedAt ?? undefined,
      images: item.coverImage
        ? [item.coverImage]
        : [{ url: "/portada.png", width: 1751, height: 992, alt: "I.E.P. Ventura" }],
    },
    twitter: {
      card: "summary_large_image",
      title: item.title,
      description: item.excerpt,
      images: [item.coverImage ?? "/portada.png"],
    },
  };
}

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { news } = await getContent();
  const item = news.find((entry) => entry.slug === slug);
  if (!item) notFound();

  return (
    <article className="bg-white py-14">
      <div className="container-ventura max-w-3xl">
        <Link
          href="/noticias"
          className="inline-flex items-center gap-2 text-sm font-bold text-ventura-purple hover:underline"
        >
          <ArrowLeft aria-hidden className="size-4" />
          Todas las noticias
        </Link>

        <div className="mt-6 flex flex-wrap items-center gap-3 text-sm">
          <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-ventura-purple">
            {item.category}
          </span>
          <time dateTime={item.publishedAt ?? undefined} className="text-slate-500">
            {formatDateEs(item.publishedAt)}
          </time>
        </div>

        <h1 className="mt-4 text-3xl font-extrabold leading-tight text-ventura-purple sm:text-4xl">
          {item.title}
        </h1>
        <p className="mt-4 text-lg text-slate-600">{item.excerpt}</p>

        {item.coverImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.coverImage}
            alt=""
            className="mt-8 max-h-[420px] w-full rounded-3xl object-cover"
          />
        ) : null}

        <div className="mt-8">
          <Markdown content={item.bodyMd} />
        </div>
      </div>
    </article>
  );
}