import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock, Mail, MapPin, Phone } from "lucide-react";
import { getContent } from "@/lib/content/get-content";
import { Hero } from "@/components/public/hero";
import { AboutTabs } from "@/components/public/about-tabs";
import { LevelsSection } from "@/components/public/levels-section";
import { WorkshopsSection } from "@/components/public/workshops-section";
import { AdmissionSection } from "@/components/public/admission-section";
import { IntranetPreview } from "@/components/public/intranet-preview";
import { NewsCard } from "@/components/public/news-card";
import { TeamSection } from "@/components/public/team-section";
import { FaqSection } from "@/components/public/faq-section";
import { AnnouncementModal } from "@/components/public/announcement-modal";
import { SectionHeading } from "@/components/ui/section-heading";
import { safeHttpUrl } from "@/lib/utils";
import { SITE_URL } from "@/lib/supabase/config";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getContent();
  return {
    title: settings.seo.title,
    description: settings.seo.description,
    alternates: { canonical: "/" },
    openGraph: {
      title: settings.seo.title,
      description: settings.seo.description,
      url: "/",
      type: "website",
      images: [
        {
          url: "/portada.png",
          width: 1751,
          height: 992,
          alt: "Estudiantes de la I.E.P. Ventura",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: settings.seo.title,
      description: settings.seo.description,
      images: ["/portada.png"],
    },
    authors: [{ name: "I.E.P. Ventura" }],
    creator: "I.E.P. Ventura",
    publisher: "I.E.P. Ventura",
  };
}

export default async function HomePage() {
  const content = await getContent();
  const { settings, levels, workshops, news, team, faqs } = content;
  const mapUrl = safeHttpUrl(settings.contact.mapUrl);
  const aboutImage = settings.about.imageUrl;
  const aboutImageIsOptimizable =
    aboutImage.startsWith("/") ||
    /^https:\/\/[^/]+\.supabase\.co\/storage\/v1\/object\/public\//.test(aboutImage);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "School",
    "@id": `${SITE_URL}/#school`,
    name: "I.E.P. Ventura",
    description: settings.seo.description,
    url: SITE_URL,
    logo: `${SITE_URL}/logo_.png`,
    image: `${SITE_URL}/portada.png`,
    telephone: settings.contact.phone,
    email: settings.contact.email,
    areaServed: "Tacna, Perú",
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "07:30",
        closes: "16:00",
      },
    ],
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.contact.address,
      addressLocality: "Tacna",
      addressRegion: "Tacna",
      addressCountry: "PE",
    },
    sameAs: [settings.social.facebook, settings.social.instagram, settings.social.tiktok].filter(
      Boolean,
    ),
  };

  return (
    <>
      <script
        type="application/ld+json"
        // JSON generado por nosotros; se escapa "<" para no cerrar el script.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <AnnouncementModal announcement={settings.announcement} />

      <Hero hero={settings.hero} admissionYear={settings.admission.year} />

      <section id="nosotros" className="bg-white py-20">
        <div className="container-ventura grid items-center gap-12 lg:grid-cols-2">
          <div className="relative">
            <div
              aria-hidden="true"
              className="absolute -left-4 -top-4 size-24 rounded-full bg-ventura-yellow/30"
            />
            <div className="relative z-10 h-[380px] w-full overflow-hidden rounded-3xl shadow-soft">
              {aboutImageIsOptimizable ? (
                <Image
                  src={aboutImage}
                  alt={settings.about.imageAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={aboutImage}
                  alt={settings.about.imageAlt}
                  className="size-full object-cover"
                  loading="lazy"
                />
              )}
            </div>
            <div
              aria-hidden="true"
              className="absolute -bottom-5 -right-5 hidden h-full w-full rounded-3xl border-4 border-ventura-purple md:block"
            />
          </div>

          <div>
            <SectionHeading
              eyebrow="Nosotros"
              title="Nuestra institución"
              align="left"
              className="max-w-none"
            />
            <div className="mt-6">
              <AboutTabs about={settings.about} />
            </div>
            <div className="mt-6 rounded-2xl bg-ventura-bg p-5">
              <h3 className="font-bold text-ventura-purple">Nuestro compromiso</h3>
              <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
                {settings.about.commitments.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-full bg-ventura-yellow" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <LevelsSection levels={levels} />
      <WorkshopsSection workshops={workshops} />
      <AdmissionSection admission={settings.admission} whatsapp={settings.contact.whatsapp} />
      <IntranetPreview />

      {news.length ? (
        <section id="noticias" className="bg-slate-50 py-20">
          <div className="container-ventura">
            <SectionHeading eyebrow="Actualidad" title="Noticias y eventos" />
            <div className="mt-12 grid gap-8 md:grid-cols-3">
              {news.slice(0, 3).map((item) => (
                <NewsCard key={item.id} item={item} />
              ))}
            </div>
            <div className="mt-10 text-center">
              <Link
                href="/noticias"
                className="inline-flex items-center gap-2 rounded-full border-2 border-ventura-purple px-6 py-2.5 font-bold text-ventura-purple transition hover:bg-ventura-purple hover:text-white"
              >
                Ver todas las noticias
                <ArrowRight aria-hidden className="size-4" />
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      <TeamSection team={team} />
      <FaqSection faqs={faqs} />

      <section id="ubicacion" className="bg-white py-20">
        <div className="container-ventura grid gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading
              eyebrow="Ubicación"
              title="Visítanos en Cono Sur"
              description="Estamos en Tacna. Coordina una visita y conoce nuestras instalaciones."
              align="left"
              className="max-w-none"
            />
            <ul className="mt-6 space-y-4 text-slate-600">
              <li className="flex items-start gap-3">
                <MapPin aria-hidden className="mt-0.5 size-5 shrink-0 text-ventura-purple" />
                <span>{settings.contact.address}</span>
              </li>
              <li className="flex items-center gap-3">
                <Clock aria-hidden className="size-5 shrink-0 text-ventura-purple" />
                <span>{settings.contact.officeHours}</span>
              </li>
            </ul>
            {mapUrl ? (
              <a
                href={mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-ventura-purple px-6 py-2.5 font-bold text-white hover:bg-ventura-light"
              >
                Abrir ubicación en Google Maps
                <ArrowRight aria-hidden className="size-4" />
              </a>
            ) : null}
          </div>

          <div className="rounded-3xl border border-ventura-border bg-ventura-bg p-7">
            <h3 className="font-heading text-xl font-extrabold text-ventura-purple">
              Contacto directo
            </h3>
            <div className="mt-5 space-y-4">
              <a
                href={`tel:${settings.contact.phone}`}
                className="flex items-center gap-3 rounded-2xl bg-white p-4 font-semibold text-slate-700 shadow-sm hover:text-ventura-purple"
              >
                <Phone aria-hidden className="size-5 text-ventura-purple" />
                {settings.contact.phoneDisplay}
              </a>
              <a
                href={`mailto:${settings.contact.email}`}
                className="flex items-center gap-3 rounded-2xl bg-white p-4 font-semibold text-slate-700 shadow-sm hover:text-ventura-purple"
              >
                <Mail aria-hidden className="size-5 text-ventura-purple" />
                <span className="break-all">{settings.contact.email}</span>
              </a>
              <a
                href={`https://wa.me/${settings.contact.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-2xl bg-white p-4 font-semibold text-slate-700 shadow-sm hover:text-ventura-purple"
              >
                <span className="flex size-5 items-center justify-center rounded-full bg-[#25D366] text-white">
                  <span className="text-[10px] font-black">W</span>
                </span>
                WhatsApp institucional
              </a>
            </div>
            <p className="mt-5 text-sm text-slate-600">
              Para consultas de admisión también puedes usar el formulario de esta página.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}