import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import type { ContactSettings, SocialSettings } from "@/types/content";
import { safeHttpUrl } from "@/lib/utils";
import { FacebookIcon, InstagramIcon, TikTokIcon } from "@/components/ui/social-icons";
import { ContactForm } from "./contact-form";

const quickLinks = [
  { href: "/#admision", label: "Admisión" },
  { href: "/#nosotros", label: "Propuesta educativa" },
  { href: "/#noticias", label: "Noticias y eventos" },
  { href: "/#niveles", label: "Niveles" },
  { href: "/intranet/login", label: "Intranet institucional" },
  { href: "/libro-de-reclamaciones", label: "Libro de Reclamaciones" },
  { href: "/privacidad", label: "Política de privacidad" },
];

export function SiteFooter({
  contact,
  social,
  admissionYear,
}: {
  contact: ContactSettings;
  social: SocialSettings;
  admissionYear: number;
}) {
  const facebook = safeHttpUrl(social.facebook);
  const instagram = safeHttpUrl(social.instagram);
  const tiktok = safeHttpUrl(social.tiktok);
  const mapUrl = safeHttpUrl(contact.mapUrl);

  return (
    <footer id="contacto" className="border-t-8 border-ventura-yellow bg-ventura-purple-dark text-white">
      <div className="container-ventura grid gap-10 py-16 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-heading text-2xl font-extrabold">
            VENTURA<span className="text-ventura-yellow">.</span>
          </p>
          <p className="mt-4 text-sm leading-relaxed text-purple-100">
            Institución Educativa Privada comprometida con la excelencia académica y la formación
            en valores.
          </p>
          <div className="mt-5 flex gap-3">
            {facebook ? (
              <a
                href={facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook del colegio"
                className="inline-flex size-10 items-center justify-center rounded-full bg-white/10 hover:bg-ventura-yellow hover:text-ventura-purple"
              >
                <FacebookIcon className="size-4" />
              </a>
            ) : null}
            {instagram ? (
              <a
                href={instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram del colegio"
                className="inline-flex size-10 items-center justify-center rounded-full bg-white/10 hover:bg-ventura-yellow hover:text-ventura-purple"
              >
                <InstagramIcon className="size-4" />
              </a>
            ) : null}
            {tiktok ? (
              <a
                href={tiktok}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok del colegio"
                className="inline-flex size-10 items-center justify-center rounded-full bg-white/10 hover:bg-ventura-yellow hover:text-ventura-purple"
              >
                <TikTokIcon className="size-4" />
              </a>
            ) : null}
          </div>
        </div>

        <div>
          <h2 className="font-heading text-lg font-bold text-ventura-yellow">Enlaces rápidos</h2>
          <ul className="mt-5 space-y-2.5 text-sm text-purple-100">
            {quickLinks.map((link) => (
              <li key={link.href + link.label}>
                <Link href={link.href} className="hover:text-ventura-yellow">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="font-heading text-lg font-bold text-ventura-yellow">Ubícanos</h2>
          <ul className="mt-5 space-y-4 text-sm text-purple-100">
            <li className="flex items-start gap-3">
              <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-ventura-yellow" />
              <span>{contact.address}</span>
            </li>
            <li className="flex items-center gap-3">
              <Phone aria-hidden className="size-4 shrink-0 text-ventura-yellow" />
              <a href={`tel:${contact.phone}`} className="hover:text-ventura-yellow">
                {contact.phoneDisplay}
              </a>
            </li>
            <li className="flex items-center gap-3">
              <Mail aria-hidden className="size-4 shrink-0 text-ventura-yellow" />
              <a href={`mailto:${contact.email}`} className="break-all hover:text-ventura-yellow">
                {contact.email}
              </a>
            </li>
            <li className="flex items-center gap-3">
              <Clock aria-hidden className="size-4 shrink-0 text-ventura-yellow" />
              <span>{contact.officeHours}</span>
            </li>
            {mapUrl ? (
              <li>
                <a
                  href={mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block underline decoration-ventura-yellow underline-offset-4 hover:text-ventura-yellow"
                >
                  Ver ubicación en el mapa
                </a>
              </li>
            ) : null}
          </ul>
        </div>

        <div>
          <h2 className="font-heading text-lg font-bold text-ventura-yellow">Escríbenos</h2>
          <div className="mt-5">
            <ContactForm />
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-ventura flex flex-col items-center justify-between gap-3 py-6 text-center text-xs text-purple-200 sm:flex-row sm:text-left">
          <p>© {new Date().getFullYear()} I.E.P. Ventura. Todos los derechos reservados.</p>
          <p>
            Admisión {admissionYear} · Tacna, Perú ·{" "}
            <Link href="/privacidad" className="underline hover:text-ventura-yellow">
              Privacidad
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
