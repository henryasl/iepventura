import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { getContent } from "@/lib/content/get-content";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Libro de Reclamaciones",
  description:
    "Canales de atención y Libro de Reclamaciones de la I.E.P. Ventura, Tacna.",
  alternates: { canonical: "/libro-de-reclamaciones" },
};

export default async function ComplaintsPage() {
  const { settings } = await getContent();

  return (
    <article className="bg-white py-14">
      <div className="container-ventura max-w-3xl">
        <h1 className="text-3xl font-extrabold text-ventura-purple sm:text-4xl">
          Libro de Reclamaciones
        </h1>
        <p className="mt-4 text-slate-600">
          En la I.E.P. Ventura atendemos tus reclamos y sugerencias con transparencia. El colegio
          habilitará aquí el enlace oficial del Libro de Reclamaciones virtual; mientras tanto,
          puedes presentar tu reclamo por los canales de atención.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-ventura-border bg-ventura-bg p-5">
            <h2 className="font-heading text-lg font-bold text-ventura-purple">En la institución</h2>
            <p className="mt-2 flex items-start gap-2 text-sm text-slate-600">
              <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-ventura-purple" />
              {settings.contact.address}
            </p>
            <p className="mt-2 text-sm text-slate-600">Atención: {settings.contact.officeHours}</p>
          </div>

          <div className="rounded-2xl border border-ventura-border bg-ventura-bg p-5">
            <h2 className="font-heading text-lg font-bold text-ventura-purple">Canales directos</h2>
            <a
              href={`mailto:${settings.contact.email}`}
              className="mt-2 flex items-center gap-2 text-sm text-slate-600 hover:text-ventura-purple"
            >
              <Mail aria-hidden className="size-4 text-ventura-purple" />
              <span className="break-all">{settings.contact.email}</span>
            </a>
            <a
              href={`tel:${settings.contact.phone}`}
              className="mt-2 flex items-center gap-2 text-sm text-slate-600 hover:text-ventura-purple"
            >
              <Phone aria-hidden className="size-4 text-ventura-purple" />
              {settings.contact.phoneDisplay}
            </a>
          </div>
        </div>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-600">
          <p>
            Tu reclamo debe incluir tus datos de contacto, una descripción clara de lo ocurrido y la
            fecha. El colegio te dará respuesta por el mismo medio en el plazo que establece la
            normativa de protección al consumidor.
          </p>
          <p className="mt-3">
            También puedes consultar nuestra{" "}
            <a href="/privacidad" className="font-semibold text-ventura-purple underline">
              política de privacidad
            </a>
            .
          </p>
        </div>
      </div>
    </article>
  );
}
