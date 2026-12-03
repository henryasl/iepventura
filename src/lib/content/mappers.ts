import type {
  FaqItem,
  Level,
  NewsItem,
  TeamMember,
  Workshop,
} from "@/types/content";

export type DbRow = Record<string, unknown>;

export const asString = (value: unknown, fallback = ""): string =>
  typeof value === "string" ? value : fallback;

export const asNullableString = (value: unknown): string | null =>
  typeof value === "string" && value.trim() ? value : null;

export const asNumber = (value: unknown, fallback = 0): number =>
  typeof value === "number" && Number.isFinite(value) ? value : fallback;

export const asBoolean = (value: unknown, fallback = false): boolean =>
  typeof value === "boolean" ? value : fallback;

export const asStringArray = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];

export function mapNews(row: DbRow): NewsItem {
  return {
    id: asString(row.id),
    slug: asString(row.slug),
    title: asString(row.title),
    excerpt: asString(row.excerpt),
    bodyMd: asString(row.body_md),
    coverImage: asNullableString(row.cover_image),
    category: asString(row.category, "Institucional"),
    published: asBoolean(row.published),
    sortOrder: asNumber(row.sort_order),
    publishedAt: asNullableString(row.published_at),
    createdAt: asString(row.created_at),
  };
}

export function mapWorkshop(row: DbRow): Workshop {
  return {
    id: asString(row.id),
    name: asString(row.name),
    description: asString(row.description),
    icon: asString(row.icon, "sparkles"),
    schedule: asNullableString(row.schedule),
    imageUrl: asNullableString(row.image_url),
    published: asBoolean(row.published),
    sortOrder: asNumber(row.sort_order),
  };
}

export function mapTeamMember(row: DbRow): TeamMember {
  return {
    id: asString(row.id),
    name: asString(row.name),
    roleTitle: asString(row.role_title),
    bio: asString(row.bio),
    photoUrl: asNullableString(row.photo_url),
    published: asBoolean(row.published),
    sortOrder: asNumber(row.sort_order),
  };
}

export function mapLevel(row: DbRow): Level {
  return {
    id: asString(row.id),
    slug: asString(row.slug) === "primaria" ? "primaria" : "inicial",
    name: asString(row.name),
    ageRange: asString(row.age_range),
    tagline: asString(row.tagline),
    description: asString(row.description),
    features: asStringArray(row.features),
    imageUrl: asNullableString(row.image_url),
    published: asBoolean(row.published),
    sortOrder: asNumber(row.sort_order),
  };
}

export function mapFaq(row: DbRow): FaqItem {
  return {
    id: asString(row.id),
    question: asString(row.question),
    answerMd: asString(row.answer_md),
    category: asString(row.category, "General"),
    imageUrl: asNullableString(row.image_url),
    published: asBoolean(row.published),
    sortOrder: asNumber(row.sort_order),
  };
}