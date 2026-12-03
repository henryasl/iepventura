import { Check, Clock, FileText, MessageCircle, Wallet } from "lucide-react";
import type { AdmissionSettings } from "@/types/content";
import { SectionHeading } from "@/components/ui/section-heading";
import { AdmissionForm } from "./admission-form";

export function AdmissionSection({
  admission,
  whatsapp,
}: {
  admission: AdmissionSettings;
  whatsapp: string;
}) {
  const showCosts = admission.costs.confirmed;
  const startLabel = admission.startDateLabel ?? admission.startDate;

  return (
    <section id="admision" className="bg-ventura-bg py-20">
      <div className="container-ventura">
        <SectionHeading
          eyebrow={`Admisión ${admission.year}`}
          title="Empieza el camino en Ventura"
          description="Revisa los requisitos, conoce el proceso y envía tu solicitud en línea."
        />

        <div className="mt-12 grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="space-y-6">
            <div className="rounded-3xl border border-ventura-border bg-white p-6 shadow-card sm:p-7">
              <h3 className="flex items-center gap-2 font-heading text-xl font-extrabold text-ventura-purple">
                <FileText aria-hidden className="size-5" />
                Requisitos de matrícula
              </h3>
              <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {admission.requirements.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-slate-600">
                    <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-3xl border border-ventura-border bg-white p-6 shadow-card sm:p-7">
              <h3 className="font-heading text-xl font-extrabold text-ventura-purple">
                Pasos del proceso
              </h3>
              <ol className="mt-4 space-y-4">
                {admission.steps.map((step, index) => (
                  <li key={step.title} className="flex gap-3">
                    <span
                      aria-hidden
                      className="flex size-8 shrink-0 items-center justify-center rounded-full bg-ventura-yellow font-extrabold text-ventura-purple"
                    >
                      {index + 1}
                    </span>
                    <span>
                      <strong className="block text-sm text-slate-800">{step.title}</strong>
                      <span className="text-sm text-slate-600">{step.detail}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-ventura-border bg-white p-5">
                <h3 className="flex items-center gap-2 font-bold text-ventura-purple">
                  <Clock aria-hidden className="size-4" /> Horarios
                </h3>
                <dl className="mt-3 space-y-2 text-sm text-slate-600">
                  <div>
                    <dt className="font-semibold text-slate-800">Inicial</dt>
                    <dd>{admission.schedule.inicial}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-slate-800">Primaria</dt>
                    <dd>{admission.schedule.primaria}</dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-2xl border border-ventura-border bg-white p-5">
                <h3 className="flex items-center gap-2 font-bold text-ventura-purple">
                  <Wallet aria-hidden className="size-4" /> Costos
                </h3>
                {showCosts ? (
                  <dl className="mt-3 space-y-2 text-sm text-slate-600">
                    <div className="flex justify-between gap-2">
                      <dt>Cuota de ingreso</dt>
                      <dd className="font-bold">
                        {admission.costs.currency} {admission.costs.ingreso}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt>Matrícula</dt>
                      <dd className="font-bold">
                        {admission.costs.currency} {admission.costs.matricula}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt>Pensión mensual</dt>
                      <dd className="font-bold">
                        {admission.costs.currency} {admission.costs.pension}
                      </dd>
                    </div>
                  </dl>
                ) : (
                  <p className="mt-3 text-sm text-slate-600">
                    Solicita la información actualizada de costos por WhatsApp o en el formulario.
                  </p>
                )}
                <a
                  href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(
                    "Hola, deseo información sobre costos y vacantes.",
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-ventura-purple underline"
                >
                  <MessageCircle aria-hidden className="size-4" /> Consultar por WhatsApp
                </a>
              </div>
            </div>

            {startLabel ? (
              <p className="rounded-2xl border border-ventura-yellow bg-ventura-yellow/15 px-5 py-4 text-sm font-semibold text-ventura-purple">
                Inicio de clases: {startLabel}
              </p>
            ) : null}
          </div>

          <div className="lg:sticky lg:top-28 lg:self-start">
            <AdmissionForm year={admission.year} />
          </div>
        </div>
      </div>
    </section>
  );
}
