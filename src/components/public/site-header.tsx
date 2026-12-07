import Image from "next/image";
import Link from "next/link";
import { Lock, Mail, Phone } from "lucide-react";
import type { ContactSettings, SocialSettings } from "@/types/content";
import { safeHttpUrl } from "@/lib/utils";
import { FacebookIcon, InstagramIcon, TikTokIcon } from "@/components/ui/social-icons";
import { MobileNav } from "./mobile-nav";

const baseLinks = [
  { href: "/#nosotros", label: "Nosotros" },
  { href: "/#niveles", label: "Niveles" },
  { href: "/#talleres", label: "Talleres" },
  { href: "/#noticias", label: "Noticias" },
];

export function SiteHeader({
  contact,
  social,
  admissionYear,
  hasTeam,
}: {
  contact: ContactSettings;
  social: SocialSettings;
  admissionYear: number;
  hasTeam: boolean;
}) {
  const navLinks = hasTeam
    ? [...baseLinks, { href: "/#equipo", label: "Equipo" }]
    : baseLinks;
  const facebook = safeHttpUrl(social.facebook);
  const instagram = safeHttpUrl(social.instagram);
  const tiktok = safeHttpUrl(social.tiktok);

  return (
    <header className="sticky top-0 z-40 border-b border-ventura-border bg-white/95 shadow-sm backdrop-blur">
      <div className="bg-ventura-purple text-white">
        <div className="container-ventura flex min-h-8 items-center justify-between gap-3 py-1 text-xs">
          <div className="flex items-center gap-4">
            <a
              href={`tel:${contact.phone}`}
              className="inline-flex items-center gap-2 font-semibold hover:text-ventura-yellow"
            >
              <Phone aria-hidden className="size-3.5 text-ventura-yellow" />
              <span className="hidden sm:inline">{contact.phoneDisplay}</span>
              <span className="sr-only sm:hidden">Llamar al {contact.phoneDisplay}</span>
            </a>
            <a
              href={`mailto:${contact.email}`}
              className="hidden items-center gap-2 font-semibold hover:text-ventura-yellow md:inline-flex"
            >
              <Mail aria-hidden className="size-3.5 text-ventura-yellow" />
              {contact.email}
            </a>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 sm:flex">
              {facebook ? (
                <a
                  href={facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook del colegio"
                  className="rounded p-1 hover:text-ventura-yellow"
                >
                  <FacebookIcon className="size-3.5" />
                </a>
              ) : null}
              {instagram ? (
                <a
                  href={instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram del colegio"
                  className="rounded p-1 hover:text-ventura-yellow"
                >
                  <InstagramIcon className="size-3.5" />
                </a>
              ) : null}
              {tiktok ? (
                <a
                  href={tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TikTok del colegio"
                  className="rounded p-1 hover:text-ventura-yellow"
                >
                  <TikTokIcon className="size-3.5" />
                </a>
              ) : null}
            </div>
            <Link
              href="/intranet/login"
              className="inline-flex min-h-8 items-center gap-2 rounded-full border border-ventura-yellow px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-ventura-yellow transition hover:bg-ventura-yellow hover:text-ventura-purple"
            >
              <Lock aria-hidden className="size-3" />
              Intranet
            </Link>
          </div>
        </div>
      </div>

      <div className="container-ventura flex items-center justify-between gap-4 py-2">
        <Link href="/" className="flex items-center gap-3" aria-label="I.E.P. Ventura, ir al inicio">
          <Image
            src="/logo_.png"
            alt="Logotipo de la I.E.P. Ventura"
            width={475}
            height={475}
            className="size-12 rounded-2xl border border-ventura-border object-contain shadow-sm sm:size-14"
            priority
          />
          <span className="flex flex-col justify-center leading-none">
            <span className="text-[10px] font-semibold tracking-[0.18em] text-slate-500 sm:text-[11px]">
              Colegio
            </span>
            <span className="mt-1 font-heading text-xl font-extrabold tracking-tight text-ventura-purple sm:text-2xl">
              VENTURA
            </span>
          </span>
        </Link>

        <nav aria-label="Navegación principal" className="hidden items-center gap-5 lg:flex">
          <Link href="/" className="text-sm font-bold text-slate-700 hover:text-ventura-purple">
            Inicio
          </Link>
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-bold text-slate-700 hover:text-ventura-purple"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/#admision"
            className="rounded-full bg-ventura-yellow px-5 py-2.5 text-sm font-extrabold text-ventura-purple shadow-sm transition hover:brightness-95"
          >
            Admisión {admissionYear}
          </Link>
        </nav>

        <MobileNav hasTeam={hasTeam} />
      </div>
    </header>
  );
}