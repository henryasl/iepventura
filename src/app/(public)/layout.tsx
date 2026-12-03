import type { ReactNode } from "react";
import { getContent } from "@/lib/content/get-content";
import { getActivePromotion } from "@/lib/content/settings";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { PromoBar } from "@/components/public/promo-bar";
import { ChatWidget } from "@/components/public/chat-widget";

export const revalidate = 3600;

export default async function PublicLayout({ children }: { children: ReactNode }) {
  const content = await getContent();
  const { settings } = content;

  return (
    <>
      <a
        href="#contenido"
        className="sr-only z-50 rounded-b-xl bg-ventura-purple px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-0"
      >
        Saltar al contenido
      </a>
      <PromoBar promotion={getActivePromotion(settings)} />
      <SiteHeader
        contact={settings.contact}
        social={settings.social}
        admissionYear={settings.admission.year}
        hasTeam={content.team.length > 0}
      />
      <main id="contenido">{children}</main>
      <SiteFooter
        contact={settings.contact}
        social={settings.social}
        admissionYear={settings.admission.year}
      />
      <ChatWidget
        whatsapp={settings.contact.whatsapp}
        schoolName="I.E.P. Ventura"
      />
    </>
  );
}