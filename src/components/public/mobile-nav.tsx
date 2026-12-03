"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Lock, Menu, X } from "lucide-react";

const baseLinks = [
  { href: "/", label: "Inicio" },
  { href: "/#nosotros", label: "Nosotros" },
  { href: "/#niveles", label: "Niveles" },
  { href: "/#talleres", label: "Talleres" },
  { href: "/#noticias", label: "Noticias" },
];

export function MobileNav({ hasTeam }: { hasTeam: boolean }) {
  const [open, setOpen] = useState(false);
  const links = hasTeam ? [...baseLinks, { href: "/#equipo", label: "Equipo" }] : baseLinks;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Cerrar menú" : "Abrir menú"}
        className="inline-flex size-11 items-center justify-center rounded-full border border-ventura-border text-ventura-purple"
      >
        {open ? <X aria-hidden className="size-6" /> : <Menu aria-hidden className="size-6" />}
      </button>

      {open ? (
        <div
          id="mobile-menu"
          className="absolute inset-x-0 top-full z-50 border-t border-ventura-border bg-white p-5 shadow-xl"
        >
          <nav aria-label="Menú móvil" className="flex flex-col gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-3 text-base font-bold text-ventura-purple hover:bg-ventura-bg"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 grid gap-2 border-t border-ventura-border pt-4">
            <Link
              href="/#admision"
              onClick={() => setOpen(false)}
              className="rounded-full bg-ventura-yellow px-5 py-3 text-center font-extrabold text-ventura-purple"
            >
              Solicitar admisión
            </Link>
            <Link
              href="/intranet/login"
              onClick={() => setOpen(false)}
              className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-ventura-purple px-5 py-3 font-bold text-ventura-purple"
            >
              <Lock aria-hidden className="size-4" /> Intranet institucional
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}