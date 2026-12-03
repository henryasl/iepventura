"use client";

import { useActionState } from "react";
import { Loader2, Save } from "lucide-react";
import {
  saveSettingsAction,
  type SettingsActionState,
} from "@/app/admin/actions/settings";
import type { SiteSettings } from "@/types/content";
import { StatusMessage } from "@/components/ui/status-message";

const initialState: SettingsActionState = { ok: false };

export function SettingsForm({ settings }: { settings: SiteSettings }) {
  const [state, action, pending] = useActionState(saveSettingsAction, initialState);
  const { contact, social, admission, about, seo } = settings;

  const promotionsText = admission.promotions
    .map((promo) =>
      [promo.id, promo.title, promo.detail, promo.confirmed ? "sí" : "no", promo.expiresAt ?? ""].join(
        " | ",
      ),
    )
    .join("\n");

  const stepsText = admission.steps.map((step) => `${step.title} | ${step.detail}`).join("\n");

  const inputClass =
    "w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm focus:border-ventura-purple focus:bg-white focus:outline-none";
  const labelClass = "mb-1 block text-sm font-bold text-slate-700";

  return (
    <form action={action} className="space-y-6">
      {state.message ? <StatusMessage tone="error">{state.message}</StatusMessage> : null}

      <Section title="Contacto" description="Datos visibles en la barra superior, el pie y la sección de ubicación.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Teléfono visible" name="contact_phoneDisplay" defaultValue={contact.phoneDisplay} required />
          <Field label="Teléfono para enlaces (E.164)" name="contact_phone" defaultValue={contact.phone} required help="Ejemplo: +51924984609" />
          <Field label="WhatsApp (solo dígitos)" name="contact_whatsapp" defaultValue={contact.whatsapp} required />
          <Field label="Correo oficial" name="contact_email" type="email" defaultValue={contact.email} required />
          <Field label="Dirección" name="contact_address" defaultValue={contact.address} required className="sm:col-span-2" />
          <Field label="Horario de atención" name="contact_officeHours" defaultValue={contact.officeHours} required />
          <Field label="URL del mapa" name="contact_mapUrl" defaultValue={contact.mapUrl} required help="Enlace a Google Maps; no se incrusta." />
        </div>
      </Section>

      <Section title="Redes sociales" description="Solo se muestran las redes con URL. Deja vacío lo que no esté confirmado.">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Facebook" name="social_facebook" defaultValue={social.facebook ?? ""} />
          <Field label="Instagram" name="social_instagram" defaultValue={social.instagram ?? ""} />
          <Field label="TikTok" name="social_tiktok" defaultValue={social.tiktok ?? ""} />
        </div>
      </Section>

      <Section title="Admisión" description="Año, fechas, requisitos, pasos, horarios, costos y promociones.">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Año de admisión" name="admission_year" type="number" defaultValue={String(admission.year)} required />
          <Field label="Inicio de clases (fecha)" name="admission_startDate" type="date" defaultValue={admission.startDate ?? ""} />
          <Field label="Inicio de clases (texto visible)" name="admission_startDateLabel" defaultValue={admission.startDateLabel ?? ""} help="Si está vacío, no se muestra la fecha." />
          <Field label="Horario Inicial" name="admission_schedule_inicial" defaultValue={admission.schedule.inicial} required />
          <Field label="Horario Primaria" name="admission_schedule_primaria" defaultValue={admission.schedule.primaria} required />
          <Field label="Nota de uniforme" name="admission_uniformNote" defaultValue={admission.uniformNote} />
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <TextArea label="Requisitos (uno por línea)" name="admission_requirements" defaultValue={admission.requirements.join("\n")} rows={7} />
          <TextArea
            label="Pasos (título | detalle por línea)"
            name="admission_steps"
            defaultValue={stepsText}
            rows={7}
            help="Ejemplo: Envía tu solicitud | Completa el formulario."
          />
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-4">
          <Field label="Moneda" name="admission_cost_currency" defaultValue={admission.costs.currency} required />
          <Field label="Cuota de ingreso" name="admission_cost_ingreso" type="number" defaultValue={String(admission.costs.ingreso)} />
          <Field label="Matrícula" name="admission_cost_matricula" type="number" defaultValue={String(admission.costs.matricula)} />
          <Field label="Pensión" name="admission_cost_pension" type="number" defaultValue={String(admission.costs.pension)} />
        </div>
        <label className="mt-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
          <input
            type="checkbox"
            name="admission_cost_confirmed"
            defaultChecked={admission.costs.confirmed}
            className="size-4 rounded border-slate-300 accent-ventura-purple"
          />
          Costos confirmados por el colegio (si no, se ocultan en la web)
        </label>
        <TextArea label="Nota interna de costos" name="admission_cost_note" defaultValue={admission.costs.note ?? ""} rows={2} />

        <div className="mt-4 grid gap-4">
          <TextArea
            label="Promociones (id | título | detalle | confirmada sí/no | vence AAAA-MM-DD)"
            name="admission_promotions"
            defaultValue={promotionsText}
            rows={5}
            help="Solo las confirmadas y vigentes pueden mostrarse. Deja la última columna vacía si no vence."
          />
          <div>
            <label htmlFor="admission_activePromotionId" className={labelClass}>
              Promoción activa en la barra superior
            </label>
            <select
              id="admission_activePromotionId"
              name="admission_activePromotionId"
              defaultValue={admission.activePromotionId ?? ""}
              className={inputClass}
            >
              <option value="">Ninguna</option>
              {admission.promotions.map((promo) => (
                <option key={promo.id} value={promo.id}>
                  {promo.title} {promo.confirmed ? "(confirmada)" : "(sin confirmar)"}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-slate-500">
              La barra solo aparece si la promoción está confirmada y no venció.
            </p>
          </div>
        </div>
      </Section>

      <Section title="Nosotros" description="Metodología, misión, visión e historia.">
        <TextArea label="Metodología" name="about_methodology" defaultValue={about.methodology} rows={5} />
        <TextArea label="Viñetas de metodología (una por línea)" name="about_methodologyBullets" defaultValue={about.methodologyBullets.join("\n")} rows={4} />
        <TextArea label="Misión" name="about_mission" defaultValue={about.mission} rows={4} />
        <TextArea label="Visión" name="about_vision" defaultValue={about.vision} rows={4} />
        <TextArea label="Historia" name="about_history" defaultValue={about.history} rows={4} />
        <TextArea label="Viñetas de historia (una por línea)" name="about_historyBullets" defaultValue={about.historyBullets.join("\n")} rows={3} />
        <TextArea label="Compromisos (uno por línea)" name="about_commitments" defaultValue={about.commitments.join("\n")} rows={3} />
      </Section>

      <Section title="SEO" description="Título y descripción para buscadores y redes.">
        <Field label="Título" name="seo_title" defaultValue={seo.title} required />
        <TextArea label="Descripción" name="seo_description" defaultValue={seo.description} rows={3} required />
      </Section>

      <div className="sticky bottom-4 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ventura-purple px-6 py-2.5 font-bold text-white hover:bg-ventura-light disabled:opacity-60"
        >
          {pending ? <Loader2 aria-hidden className="size-4 animate-spin" /> : <Save aria-hidden className="size-4" />}
          {pending ? "Guardando…" : "Guardar contenido"}
        </button>
        <span className="text-xs text-slate-500">
          Los cambios se publican al guardar y quedan registrados en auditoría.
        </span>
      </div>
    </form>
  );
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <h2 className="font-heading text-lg font-bold text-ventura-purple">{title}</h2>
      <p className="mb-5 mt-1 text-sm text-slate-500">{description}</p>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function Field({
  label,
  name,
  defaultValue,
  type = "text",
  required,
  help,
  className,
}: {
  label: string;
  name: string;
  defaultValue: string;
  type?: string;
  required?: boolean;
  help?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={name} className="mb-1 block text-sm font-bold text-slate-700">
        {label}
        {required ? <span aria-hidden className="ml-1 text-red-600">*</span> : null}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        defaultValue={defaultValue}
        required={required}
        min={type === "number" ? 0 : undefined}
        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm focus:border-ventura-purple focus:bg-white focus:outline-none"
      />
      {help ? <p className="mt-1 text-xs text-slate-500">{help}</p> : null}
    </div>
  );
}

function TextArea({
  label,
  name,
  defaultValue,
  rows,
  help,
  required,
}: {
  label: string;
  name: string;
  defaultValue: string;
  rows: number;
  help?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label htmlFor={name} className="mb-1 block text-sm font-bold text-slate-700">
        {label}
        {required ? <span aria-hidden className="ml-1 text-red-600">*</span> : null}
      </label>
      <textarea
        id={name}
        name={name}
        defaultValue={defaultValue}
        rows={rows}
        required={required}
        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm focus:border-ventura-purple focus:bg-white focus:outline-none"
      />
      {help ? <p className="mt-1 text-xs text-slate-500">{help}</p> : null}
    </div>
  );
}
