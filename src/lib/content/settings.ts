import { z } from "zod";
import { fallbackContent } from "@/content/fallback";
import type { SiteSettings } from "@/types/content";

export const contactSchema = z.object({
  phoneDisplay: z.string().min(3).max(40),
  phone: z.string().min(3).max(30),
  whatsapp: z.string().min(5).max(30),
  email: z.string().email().max(120),
  address: z.string().min(5).max(240),
  officeHours: z.string().min(3).max(120),
  mapUrl: z.string().url().max(500),
});

export const socialSchema = z.object({
  facebook: z.string().url().max(300).nullable(),
  instagram: z.string().url().max(300).nullable(),
  tiktok: z.string().url().max(300).nullable(),
});

export const admissionSchema = z.object({
  year: z.number().int().min(2024).max(2100),
  startDate: z.string().max(30).nullable(),
  startDateLabel: z.string().max(80).nullable(),
  requirements: z.array(z.string().min(2).max(180)).max(20),
  steps: z
    .array(z.object({ title: z.string().min(2).max(80), detail: z.string().min(2).max(300) }))
    .max(10),
  schedule: z.object({
    inicial: z.string().min(3).max(120),
    primaria: z.string().min(3).max(120),
  }),
  costs: z.object({
    currency: z.string().min(1).max(5),
    ingreso: z.number().min(0).max(100000),
    matricula: z.number().min(0).max(100000),
    pension: z.number().min(0).max(100000),
    confirmed: z.boolean(),
    note: z.string().max(300).optional(),
  }),
  promotions: z
    .array(
      z.object({
        id: z.string().min(2).max(60),
        title: z.string().min(3).max(120),
        detail: z.string().min(3).max(400),
        confirmed: z.boolean(),
        expiresAt: z.string().max(40).nullable(),
      }),
    )
    .max(10),
  activePromotionId: z.string().max(60).nullable(),
  uniformNote: z.string().max(300),
});

export const aboutSchema = z.object({
  methodology: z.string().min(20).max(2000),
  methodologyBullets: z.array(z.string().min(2).max(160)).max(12),
  mission: z.string().min(20).max(1500),
  vision: z.string().min(20).max(1500),
  history: z.string().min(20).max(2000),
  historyBullets: z.array(z.string().min(2).max(160)).max(12),
  commitments: z.array(z.string().min(2).max(160)).max(12),
  imageUrl: z.string().trim().min(1).max(500),
  imageAlt: z.string().trim().min(5).max(160),
});

export const seoSchema = z.object({
  title: z.string().min(5).max(70),
  description: z.string().min(20).max(180),
});

const hrefSchema = z
  .string()
  .trim()
  .min(1)
  .max(300)
  .refine(
    (value) => value.startsWith("/") || value.startsWith("#") || /^https:\/\//.test(value),
    "Usa una ruta interna, un ancla o una URL https.",
  );

export const heroSchema = z.object({
  eyebrow: z.string().trim().min(2).max(80),
  title: z.string().trim().min(5).max(120),
  highlight: z.string().trim().min(2).max(60),
  description: z.string().trim().min(20).max(600),
  primaryLabel: z.string().trim().min(2).max(50),
  primaryHref: hrefSchema,
  secondaryLabel: z.string().trim().min(2).max(50),
  secondaryHref: hrefSchema,
  location: z.string().trim().min(3).max(160),
  imageUrl: z.string().trim().min(1).max(500),
  imageAlt: z.string().trim().min(5).max(160),
  benefits: z
    .array(
      z.object({
        title: z.string().trim().min(2).max(60),
        detail: z.string().trim().min(2).max(100),
      }),
    )
    .min(1)
    .max(6),
});

export const announcementSchema = z.object({
  active: z.boolean(),
  version: z.string().max(80).default(""),
  title: z.string().trim().min(3).max(100),
  body: z.string().trim().min(10).max(600),
  imageUrl: z.string().max(500).nullable(),
  ctaLabel: z.string().trim().min(2).max(50),
  ctaHref: hrefSchema,
});

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const asRecord = (value: unknown): Record<string, unknown> => (isRecord(value) ? value : {});

function parseOr<T>(schema: z.ZodType<T>, value: unknown, fallback: T): T {
  const result = schema.safeParse(value);
  return result.success ? result.data : fallback;
}

/** Mezcla los valores de la base con el respaldo y valida cada bloque. */
export function normalizeSettings(rows: { key: string; value: unknown }[]): SiteSettings {
  const map = new Map(rows.map((row) => [row.key, row.value]));
  const base = fallbackContent.settings;

  const contact = parseOr(
    contactSchema,
    { ...base.contact, ...asRecord(map.get("contact")) },
    base.contact,
  );

  const social = parseOr(
    socialSchema,
    { ...base.social, ...asRecord(map.get("social")) },
    base.social,
  );

  const rawAdmission = asRecord(map.get("admission"));
  const admission = parseOr(
    admissionSchema,
    {
      ...base.admission,
      ...rawAdmission,
      schedule: { ...base.admission.schedule, ...asRecord(rawAdmission.schedule) },
      costs: { ...base.admission.costs, ...asRecord(rawAdmission.costs) },
      promotions: Array.isArray(rawAdmission.promotions)
        ? rawAdmission.promotions
        : base.admission.promotions,
    },
    base.admission,
  );

  const about = parseOr(
    aboutSchema,
    { ...base.about, ...asRecord(map.get("about")) },
    base.about,
  );

  const seo = parseOr(seoSchema, { ...base.seo, ...asRecord(map.get("seo")) }, base.seo);

  const rawHero = asRecord(map.get("hero"));
  const hero = parseOr(
    heroSchema,
    {
      ...base.hero,
      ...rawHero,
      benefits: Array.isArray(rawHero.benefits) ? rawHero.benefits : base.hero.benefits,
    },
    base.hero,
  );

  const announcement = parseOr(
    announcementSchema,
    { ...base.announcement, ...asRecord(map.get("announcement")) },
    base.announcement,
  );

  return { contact, social, admission, about, seo, hero, announcement };
}

/** Promoción vigente: confirmada, con id activo y sin vencer. */
export function getActivePromotion(settings: SiteSettings) {
  const { admission } = settings;
  if (!admission.activePromotionId) return null;
  const promo = admission.promotions.find((item) => item.id === admission.activePromotionId);
  if (!promo || !promo.confirmed) return null;
  if (promo.expiresAt && new Date(promo.expiresAt).getTime() < Date.now()) return null;
  return promo;
}