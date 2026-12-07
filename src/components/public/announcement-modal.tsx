"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Megaphone, X } from "lucide-react";
import type { AnnouncementSettings } from "@/types/content";

export function AnnouncementModal({
  announcement,
}: {
  announcement: AnnouncementSettings;
}) {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!announcement.active) return;

    const storageKey = `ventura-announcement-${announcement.version || announcement.title}`;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const show = () => {
      setOpen(true);
      try {
        window.localStorage.setItem(storageKey, "1");
      } catch {
        // Si el navegador bloquea el almacenamiento, se muestra una vez por carga.
      }
    };

    try {
      if (!window.localStorage.getItem(storageKey)) {
        timer = setTimeout(show, 350);
      }
    } catch {
      timer = setTimeout(show, 350);
    }

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [announcement.active, announcement.title, announcement.version]);

  useEffect(() => {
    if (!open) return;

    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }

      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null);

      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, [close, open]);

  if (!announcement.active || !open) return null;

  const isExternalCta = /^https:\/\//.test(announcement.ctaHref);
  const imageIsRemote = Boolean(announcement.imageUrl?.startsWith("http"));

  const cta = (
    <span className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-ventura-purple px-6 py-2.5 text-sm font-extrabold text-white transition hover:bg-ventura-light">
      {announcement.ctaLabel}
      <ArrowRight aria-hidden className="size-4" />
    </span>
  );

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex animate-fade-in items-center justify-center bg-ventura-purple/75 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="announcement-title"
        aria-describedby="announcement-body"
        className="relative max-h-[90dvh] w-full max-w-lg animate-modal-in overflow-y-auto rounded-3xl border-4 border-ventura-yellow bg-white shadow-2xl"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={close}
          aria-label="Cerrar comunicado"
          className="absolute right-3 top-3 z-10 inline-flex size-10 items-center justify-center rounded-full bg-white/90 text-ventura-purple shadow-md transition hover:bg-ventura-purple hover:text-white"
        >
          <X aria-hidden className="size-5" />
        </button>

        {announcement.imageUrl ? (
          <div className="relative h-44 w-full overflow-hidden bg-ventura-bg sm:h-52">
            {imageIsRemote ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={announcement.imageUrl}
                alt=""
                className="size-full object-cover"
                loading="eager"
              />
            ) : (
              <Image
                src={announcement.imageUrl}
                alt=""
                width={1200}
                height={480}
                className="size-full object-cover"
                priority
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-ventura-purple/20 to-transparent" />
          </div>
        ) : null}

        <div className="p-6 sm:p-8">
          <span className="inline-flex items-center gap-2 rounded-full bg-ventura-yellow/20 px-3 py-1 text-xs font-extrabold uppercase tracking-[0.16em] text-ventura-purple">
            <Megaphone aria-hidden className="size-3.5" />
            Comunicado
          </span>

          <h2
            id="announcement-title"
            className="mt-4 font-heading text-2xl font-extrabold leading-tight text-ventura-purple sm:text-3xl"
          >
            {announcement.title}
          </h2>
          <p
            id="announcement-body"
            className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600 sm:text-base"
          >
            {announcement.body}
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            {isExternalCta ? (
              <a href={announcement.ctaHref} target="_blank" rel="noopener noreferrer" onClick={close}>
                {cta}
              </a>
            ) : (
              <Link href={announcement.ctaHref} onClick={close}>
                {cta}
              </Link>
            )}
            <button
              type="button"
              onClick={close}
              className="inline-flex min-h-11 items-center justify-center rounded-full px-4 py-2 text-sm font-bold text-slate-500 hover:bg-slate-100"
            >
              Cerrar
            </button>
          </div>

          <p className="mt-4 text-[11px] leading-relaxed text-slate-400">
            Este comunicado se muestra una vez. Puedes cerrarlo y seguir navegando con normalidad.
          </p>
        </div>
      </div>
    </div>,
    document.body,
  );
}