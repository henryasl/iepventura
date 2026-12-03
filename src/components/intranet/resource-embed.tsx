import { ExternalLink, FileText, PlayCircle } from "lucide-react";
import type { AcademicResource } from "@/types/intranet";

const ALLOWED_EMBED_HOSTS = new Set(["www.youtube-nocookie.com", "drive.google.com"]);

function isAllowedEmbed(url: string | null): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && ALLOWED_EMBED_HOSTS.has(parsed.hostname);
  } catch {
    return false;
  }
}

export function ResourceEmbed({ resource }: { resource: AcademicResource }) {
  const embeddable = resource.status === "ok" && isAllowedEmbed(resource.embedUrl);

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="relative aspect-video bg-slate-100">
        {embeddable ? (
          <iframe
            src={resource.embedUrl!}
            title={resource.title}
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="absolute inset-0 size-full"
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-2 p-6 text-center text-slate-500">
            {resource.type === "pdf" ? (
              <FileText aria-hidden className="size-10 text-slate-400" />
            ) : (
              <PlayCircle aria-hidden className="size-10 text-slate-400" />
            )}
            <p className="text-sm font-semibold">
              {resource.status === "pending" ? "ENLACE_PENDIENTE" : "Vista previa no disponible"}
            </p>
            {resource.status === "pending" ? (
              <p className="text-xs">El colegio habilitará este recurso próximamente.</p>
            ) : null}
          </div>
        )}
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-ventura-purple">
              {resource.courseName}
            </p>
            <h3 className="mt-1 font-bold text-slate-800">{resource.title}</h3>
          </div>
          <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-bold uppercase text-slate-600">
            {resource.type === "video" ? "Video" : resource.type === "pdf" ? "PDF" : "Enlace"}
          </span>
        </div>
        <p className="mt-2 text-sm text-slate-600">{resource.description}</p>
        <p className="mt-2 text-xs text-slate-400">{resource.source}</p>

        {resource.url ? (
          <a
            href={resource.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-ventura-purple underline"
          >
            <ExternalLink aria-hidden className="size-4" />
            {resource.type === "video" ? "Abrir en YouTube" : "Abrir recurso"}
          </a>
        ) : null}
      </div>
    </article>
  );
}
