import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { NewsItem } from "@/types/content";
import { formatDateEs } from "@/lib/utils";

export function NewsCard({ item }: { item: NewsItem }) {
  return (
    <article className="group overflow-hidden rounded-2xl bg-white shadow-card transition hover:shadow-soft">
      <div className="relative h-48 overflow-hidden bg-ventura-bg">
        {item.coverImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.coverImage}
            alt=""
            loading="lazy"
            className="size-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-gradient-to-br from-ventura-purple to-ventura-light">
            <span className="font-heading text-2xl font-bold text-ventura-yellow">Ventura</span>
          </div>
        )}
      </div>
      <div className="p-6">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="rounded-full bg-purple-100 px-2.5 py-1 text-xs font-bold text-ventura-purple">
            {item.category}
          </span>
          <time dateTime={item.publishedAt ?? undefined} className="text-xs text-slate-500">
            {formatDateEs(item.publishedAt)}
          </time>
        </div>
        <h3 className="font-heading text-xl font-bold text-ventura-purple">
          <Link href={`/noticias/${item.slug}`} className="hover:underline">
            {item.title}
          </Link>
        </h3>
        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-600">{item.excerpt}</p>
        <Link
          href={`/noticias/${item.slug}`}
          className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-ventura-gold-ink hover:text-ventura-purple"
        >
          Leer más
          <ArrowRight aria-hidden className="size-4" />
        </Link>
      </div>
    </article>
  );
}
