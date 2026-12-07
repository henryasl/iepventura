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
  const { contact, social, admission, about, seo, hero, announcement } = settings;

  const promotionsText = admission.promotions
    .map((promo) =>
      [promo.id, promo.title, promo.detail, promo.confirmed ? "sí" : "no", promo.expiresAt ?? ""].join(
        " | ",
      ),
    )
    .join("\n");

  const stepsText = admission.steps.map((step) => `${step.title} | ${step.detail}`).join("\n");
  const benefitsText = hero.benefits.map((item) => `${item.title} | ${item.detail}`).join("\n");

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

      <Section title="Nosotros" description="Metodología, misión, visión, historia e imagen.">
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="about_image" className="mb-1 block text-sm font-bold text-slate-700">
                Cambiar imagen de Nosotros
              </label>
              <input
                id="about_image"
                name="about_image"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-full file:border-0 file:bg-ventura-purple file:px-4 file:py-2 file:text-sm file:font-bold file:text-white hover:file:bg-ventura-light"
              />
              <p className="mt-1 text-xs text-slate-500">
                JPG, PNG, WebP o AVIF. Máximo 5 MB. Si no subes archivo, se usa la URL.
              </p>
            </div>
            <Field
              label="URL de la imagen"
              name="about_imageUrl"
              defaultValue={about.imageUrl}
              required
              help="Puede ser /nosotros.jpg o la URL pública de Supabase Storage."
            />
            <Field
              label="Texto alternativo"
              name="about_imageAlt"
              defaultValue={about.imageAlt}
              required
              className="sm:col-span-2"
            />
          </div>
          {about.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={about.imageUrl}
              alt={about.imageAlt}
              className="mt-3 h-40 w-full max-w-sm rounded-xl border border-slate-200 object-cover"
            />
          ) : null}
        </div>

        <TextArea label="Metodología" name="about_methodology" defaultValue={about.methodology} rows={5} />
        <TextArea label="Viñetas de metodología (una por línea)" name="about_methodologyBullets" defaultValue={about.methodologyBullets.join("\n")} rows={4} />
        <TextArea label="Misión" name="about_mission" defaultValue={about.mission} rows={4} />
        <TextArea label="Visión" name="about_vision" defaultValue={about.vision} rows={4} />
        <TextArea label="Historia" name="about_history" defaultValue={about.history} rows={4} />
        <TextArea label="Viñetas de historia (una por línea)" name="about_historyBullets" defaultValue={about.historyBullets.join("\n")} rows={3} />
        <TextArea label="Compromisos (uno por línea)" name="about_commitments" defaultValue={about.commitments.join("\n")} rows={3} />
      </Section>

      <Section
        title="Portada principal"
        description="Textos e imagen del hero. Los cambios se ven en la web pública al guardar."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Etiqueta superior" name="hero_eyebrow" defaultValue={hero.eyebrow} required />
          <Field label="Ubicación / admisión" name="hero_location" defaultValue={hero.location} required help="El año de admisión se agrega automáticamente." />
          <Field label="Título (primera parte)" name="hero_title" defaultValue={hero.title} required className="sm:col-span-2" />
          <Field label="Palabra resaltada" name="hero_highlight" defaultValue={hero.highlight} required />
          <Field label="Texto alternativo de la imagen" name="hero_imageAlt" defaultValue={hero.imageAlt} required />
        </div>
        <TextArea label="Descripción" name="hero_description" defaultValue={hero.description} rows={3} required />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Botón principal" name="hero_primaryLabel" defaultValue={hero.primaryLabel} required />
          <Field label="Enlace del botón principal" name="hero_primaryHref" defaultValue={hero.primaryHref} required help="/#admision, /#nosotros o https://..." />
          <Field label="Botón secundario" name="hero_secondaryLabel" defaultValue={hero.secondaryLabel} required />
          <Field label="Enlace del botón secundario" name="hero_secondaryHref" defaultValue={hero.secondaryHref} required />
          <Field label="Imagen de portada" name="hero_imageUrl" defaultValue={hero.imageUrl} required help="Ruta local como /portada.png." className="sm:col-span-2" />
        </div>
        <TextArea
          label="Beneficios (título | detalle por línea)"
          name="hero_benefits"
          defaultValue={benefitsText}
          rows={4}
          help="Se muestran en la franja inferior del hero. Máximo 6."
        />
      </Section>

      <Section
        title="Comunicado modal"
        description="Mensaje que aparece una vez al ingresar a la página de inicio. No incluyas montos ni porcentajes: los descuentos se configuran aparte en Admisión."
      >
        <label className="flex items-center gap-3 text-sm font-semibold text-slate-700">
          <input
            type="checkbox"
            name="announcement_active"
            defaultChecked={announcement.active}
            className="size-4 rounded border-slate-300 accent-ventura-purple"
          />
          Mostrar el comunicado en la web
        </label>
        <label className="flex items-start gap-3 text-sm font-semibold text-slate-700">
          <input
            type="checkbox"
            name="announcement_force"
            className="mt-0.5 size-4 rounded border-slate-300 accent-ventura-purple"
          />
          <span>
            Mostrar de nuevo a todos al guardar
            <span className="block text-xs font-normal text-slate-500">
              Úsalo cuando quieras relanzar el mismo comunicado. Si editas el contenido, también se
              mostrará otra vez automáticamente.
            </span>
          </span>
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Título" name="announcement_title" defaultValue={announcement.title} required />
          <Field label="Texto del botón" name="announcement_ctaLabel" defaultValue={announcement.ctaLabel} required />
          <Field label="Enlace del botón" name="announcement_ctaHref" defaultValue={announcement.ctaHref} required />
          <Field label="Imagen opcional" name="announcement_imageUrl" defaultValue={announcement.imageUrl ?? ""} help="Ruta local o URL https." />
        </div>
        <TextArea label="Mensaje" name="announcement_body" defaultValue={announcement.body} rows={4} required />
        <p className="text-xs text-slate-500">
          Versión actual: <code>{announcement.version || "sin versión"}</code>. Se actualiza
          automáticamente al guardar cambios o reactivar el comunicado.
        </p>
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