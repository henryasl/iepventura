"use server";

import { redirect } from "next/navigation";
import { revalidateTag } from "next/cache";
import { requireAdmin, AuthError } from "@/lib/auth/guard";
import {
  aboutSchema,
  admissionSchema,
  announcementSchema,
  contactSchema,
  heroSchema,
  seoSchema,
  socialSchema,
} from "@/lib/content/settings";
import { SITE_CONTENT_TAG } from "@/lib/content/constants";
import { logAudit } from "@/lib/security/audit";

export interface SettingsActionState {
  ok: boolean;
  message?: string;
}

const text = (formData: FormData, name: string) => String(formData.get(name) ?? "").trim();
const lines = (formData: FormData, name: string) =>
  text(formData, name)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
const num = (formData: FormData, name: string) => Number(text(formData, name) || 0);
const bool = (formData: FormData, name: string) => formData.get(name) === "on";

export async function saveSettingsAction(
  _previous: SettingsActionState,
  formData: FormData,
): Promise<SettingsActionState> {
  const contact = contactSchema.safeParse({
    phoneDisplay: text(formData, "contact_phoneDisplay"),
    phone: text(formData, "contact_phone"),
    whatsapp: text(formData, "contact_whatsapp"),
    email: text(formData, "contact_email"),
    address: text(formData, "contact_address"),
    officeHours: text(formData, "contact_officeHours"),
    mapUrl: text(formData, "contact_mapUrl"),
  });
  if (!contact.success) {
    return { ok: false, message: `Contacto: ${contact.error.issues[0]?.message ?? "datos inválidos"}` };
  }

  const social = socialSchema.safeParse({
    facebook: text(formData, "social_facebook") || null,
    instagram: text(formData, "social_instagram") || null,
    tiktok: text(formData, "social_tiktok") || null,
  });
  if (!social.success) {
    return { ok: false, message: `Redes: ${social.error.issues[0]?.message ?? "URL inválida"}` };
  }

  const promotionLines = lines(formData, "admission_promotions");
  const promotions = promotionLines.map((line, index) => {
    const [id, title, detail, confirmedRaw, expiresAt] = line.split("|").map((part) => part.trim());
    return {
      id: id || `promo-${index + 1}`,
      title: title ?? "",
      detail: detail ?? "",
      confirmed: (confirmedRaw ?? "").toLowerCase() === "sí" || (confirmedRaw ?? "").toLowerCase() === "si",
      expiresAt: expiresAt || null,
    };
  });

  const stepLines = lines(formData, "admission_steps");
  const steps = stepLines.map((line) => {
    const [title, detail] = line.split("|").map((part) => part.trim());
    return { title: title ?? "", detail: detail ?? "" };
  });

  const admission = admissionSchema.safeParse({
    year: num(formData, "admission_year"),
    startDate: text(formData, "admission_startDate") || null,
    startDateLabel: text(formData, "admission_startDateLabel") || null,
    requirements: lines(formData, "admission_requirements"),
    steps,
    schedule: {
      inicial: text(formData, "admission_schedule_inicial"),
      primaria: text(formData, "admission_schedule_primaria"),
    },
    costs: {
      currency: text(formData, "admission_cost_currency"),
      ingreso: num(formData, "admission_cost_ingreso"),
      matricula: num(formData, "admission_cost_matricula"),
      pension: num(formData, "admission_cost_pension"),
      confirmed: bool(formData, "admission_cost_confirmed"),
      note: text(formData, "admission_cost_note"),
    },
    promotions,
    activePromotionId: text(formData, "admission_activePromotionId") || null,
    uniformNote: text(formData, "admission_uniformNote"),
  });
  if (!admission.success) {
    return {
      ok: false,
      message: `Admisión: ${admission.error.issues[0]?.path.join(".")} — ${admission.error.issues[0]?.message ?? "datos inválidos"}`,
    };
  }

  const seo = seoSchema.safeParse({
    title: text(formData, "seo_title"),
    description: text(formData, "seo_description"),
  });
  if (!seo.success) {
    return { ok: false, message: `SEO: ${seo.error.issues[0]?.message ?? "datos inválidos"}` };
  }

  const benefits = lines(formData, "hero_benefits").map((line) => {
    const [title, detail] = line.split("|").map((part) => part.trim());
    return { title: title ?? "", detail: detail ?? "" };
  });

  const hero = heroSchema.safeParse({
    eyebrow: text(formData, "hero_eyebrow"),
    title: text(formData, "hero_title"),
    highlight: text(formData, "hero_highlight"),
    description: text(formData, "hero_description"),
    primaryLabel: text(formData, "hero_primaryLabel"),
    primaryHref: text(formData, "hero_primaryHref"),
    secondaryLabel: text(formData, "hero_secondaryLabel"),
    secondaryHref: text(formData, "hero_secondaryHref"),
    location: text(formData, "hero_location"),
    imageUrl: text(formData, "hero_imageUrl"),
    imageAlt: text(formData, "hero_imageAlt"),
    benefits,
  });
  if (!hero.success) {
    return {
      ok: false,
      message: `Portada: ${hero.error.issues[0]?.path.join(".")} — ${hero.error.issues[0]?.message ?? "datos inválidos"}`,
    };
  }

  const announcement = announcementSchema.safeParse({
    active: bool(formData, "announcement_active"),
    version: "",
    title: text(formData, "announcement_title"),
    body: text(formData, "announcement_body"),
    imageUrl: text(formData, "announcement_imageUrl") || null,
    ctaLabel: text(formData, "announcement_ctaLabel"),
    ctaHref: text(formData, "announcement_ctaHref"),
  });
  if (!announcement.success) {
    return {
      ok: false,
      message: `Comunicado: ${announcement.error.issues[0]?.path.join(".")} — ${announcement.error.issues[0]?.message ?? "datos inválidos"}`,
    };
  }

  const forceAnnouncement = bool(formData, "announcement_force");

  try {
    const { supabase, profile } = await requireAdmin();

    let aboutImageUrl = text(formData, "about_imageUrl");
    const aboutImage = formData.get("about_image");

    if (aboutImage instanceof File && aboutImage.size > 0) {
      const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/avif"];
      if (!allowedTypes.includes(aboutImage.type)) {
        return { ok: false, message: "La imagen debe ser JPG, PNG, WebP o AVIF." };
      }
      if (aboutImage.size > 4 * 1024 * 1024) {
        return { ok: false, message: "La imagen no puede superar los 4 MB." };
      }

      const safeName = aboutImage.name
        .toLowerCase()
        .replace(/[^a-z0-9._-]/g, "-")
        .slice(-80);
      const path = `about/${Date.now()}-${safeName}`;
      const { error: uploadError } = await supabase.storage.from("site-images").upload(path, aboutImage, {
        contentType: aboutImage.type,
        upsert: false,
      });

      if (uploadError) {
        return { ok: false, message: "No se pudo subir la imagen de Nosotros." };
      }

      const { data: publicUrlData } = supabase.storage.from("site-images").getPublicUrl(path);
      aboutImageUrl = publicUrlData.publicUrl;
    }

    const about = aboutSchema.safeParse({
      methodology: text(formData, "about_methodology"),
      methodologyBullets: lines(formData, "about_methodologyBullets"),
      mission: text(formData, "about_mission"),
      vision: text(formData, "about_vision"),
      history: text(formData, "about_history"),
      historyBullets: lines(formData, "about_historyBullets"),
      commitments: lines(formData, "about_commitments"),
      imageUrl: aboutImageUrl,
      imageAlt: text(formData, "about_imageAlt"),
    });
    if (!about.success) {
      return { ok: false, message: `Nosotros: ${about.error.issues[0]?.message ?? "datos inválidos"}` };
    }

    const { data: existingAnnouncement } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", "announcement")
      .maybeSingle();

    const current = (existingAnnouncement?.value ?? {}) as Record<string, unknown>;
    const contentChanged =
      String(current.title ?? "") !== announcement.data.title ||
      String(current.body ?? "") !== announcement.data.body ||
      String(current.imageUrl ?? "") !== String(announcement.data.imageUrl ?? "") ||
      String(current.ctaLabel ?? "") !== announcement.data.ctaLabel ||
      String(current.ctaHref ?? "") !== announcement.data.ctaHref;
    const activating = announcement.data.active && !Boolean(current.active);
    const nextVersion =
      announcement.data.active &&
      (forceAnnouncement || activating || contentChanged || !current.version)
        ? new Date().toISOString()
        : String(current.version ?? announcement.data.version ?? "sin-version");
    const announcementValue = { ...announcement.data, version: nextVersion };

    const { error } = await supabase.from("site_settings").upsert(
      [
        { key: "contact", value: contact.data, updated_by: profile.id },
        { key: "social", value: social.data, updated_by: profile.id },
        { key: "admission", value: admission.data, updated_by: profile.id },
        { key: "about", value: about.data, updated_by: profile.id },
        { key: "seo", value: seo.data, updated_by: profile.id },
        { key: "hero", value: hero.data, updated_by: profile.id },
        { key: "announcement", value: announcementValue, updated_by: profile.id },
      ],
      { onConflict: "key" },
    );

    if (error) return { ok: false, message: "No se pudieron guardar los ajustes." };

    await logAudit({
      actorId: profile.id,
      actorEmail: profile.email,
      action: "update",
      tableName: "site_settings",
      rowId: "contact,social,admission,about,seo,hero,announcement",
    });
  } catch (error) {
    if (error instanceof AuthError) return { ok: false, message: error.message };
    return { ok: false, message: "No se pudieron guardar los ajustes." };
  }

  revalidateTag(SITE_CONTENT_TAG, { expire: 0 });
  redirect("/admin/contenido?ok=1");
}