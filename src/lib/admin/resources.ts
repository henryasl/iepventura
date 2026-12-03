import { z } from "zod";

export type ResourceKey = "news" | "workshops" | "team" | "levels" | "faq";
export type FieldType = "text" | "textarea" | "markdown" | "number" | "checkbox" | "select" | "lines";

export interface ResourceField {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  help?: string;
  placeholder?: string;
  rows?: number;
  options?: { value: string; label: string }[];
}

export interface ResourceConfig {
  key: ResourceKey;
  path: string;
  table: "news" | "workshops" | "team_members" | "levels" | "faq";
  singular: string;
  plural: string;
  description: string;
  fields: ResourceField[];
  listColumns: { name: string; label: string }[];
  schema: z.ZodType<Record<string, unknown>>;
  publishedField: boolean;
  orderField: boolean;
}

const imageField: ResourceField = {
  name: "image_url",
  label: "URL de imagen",
  type: "text",
  help: "Ruta local (/imagen.jpg) o URL https. Opcional.",
};

const newsSchema = z.object({
  title: z.string().trim().min(3, "El título es obligatorio.").max(160),
  slug: z
    .string()
    .trim()
    .min(3, "El slug es obligatorio.")
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Usa minúsculas, números y guiones."),
  excerpt: z.string().trim().max(400),
  body_md: z.string().max(20000),
  cover_image: z.string().trim().max(500),
  category: z.string().trim().min(2).max(60),
  published: z.boolean(),
  sort_order: z.number().int().min(0).max(999),
});

const workshopsSchema = z.object({
  name: z.string().trim().min(2, "El nombre es obligatorio.").max(120),
  description: z.string().trim().max(1000),
  icon: z.enum(["bot", "languages", "music", "code", "sparkles"]),
  schedule: z.string().trim().max(120),
  image_url: z.string().trim().max(500),
  published: z.boolean(),
  sort_order: z.number().int().min(0).max(999),
});

const teamSchema = z.object({
  name: z.string().trim().min(3, "El nombre es obligatorio.").max(120),
  role_title: z.string().trim().max(120),
  bio: z.string().trim().max(1000),
  photo_url: z.string().trim().max(500),
  published: z.boolean(),
  sort_order: z.number().int().min(0).max(999),
});

const levelsSchema = z.object({
  slug: z.enum(["inicial", "primaria"]),
  name: z.string().trim().min(2).max(60),
  age_range: z.string().trim().max(60),
  tagline: z.string().trim().max(160),
  description: z.string().trim().max(2000),
  features: z.array(z.string().trim().min(2).max(160)).max(12),
  image_url: z.string().trim().max(500),
  published: z.boolean(),
  sort_order: z.number().int().min(0).max(999),
});

const faqSchema = z.object({
  question: z.string().trim().min(5, "La pregunta es obligatoria.").max(200),
  answer_md: z.string().trim().min(5, "La respuesta es obligatoria.").max(4000),
  category: z.string().trim().min(2).max(60),
  image_url: z.string().trim().max(500),
  published: z.boolean(),
  sort_order: z.number().int().min(0).max(999),
});

export const RESOURCES: Record<ResourceKey, ResourceConfig> = {
  news: {
    key: "news",
    path: "noticias",
    table: "news",
    singular: "noticia",
    plural: "Noticias",
    description: "Publica novedades, eventos y logros del colegio.",
    publishedField: true,
    orderField: true,
    schema: newsSchema as unknown as z.ZodType<Record<string, unknown>>,
    listColumns: [
      { name: "title", label: "Título" },
      { name: "category", label: "Categoría" },
      { name: "sort_order", label: "Orden" },
    ],
    fields: [
      { name: "title", label: "Título", type: "text", required: true },
      {
        name: "slug",
        label: "Slug (URL)",
        type: "text",
        required: true,
        help: "Solo minúsculas, números y guiones. Ejemplo: inicio-ano-escolar-2027.",
      },
      { name: "excerpt", label: "Resumen", type: "textarea", rows: 3 },
      { name: "body_md", label: "Contenido (Markdown)", type: "markdown", rows: 10 },
      { name: "cover_image", label: "Imagen de portada", type: "text", help: "/actividad.jpg o URL https." },
      { name: "category", label: "Categoría", type: "text", required: true },
      { name: "image_url", label: "URL de imagen (opcional)", type: "text" },
      { name: "sort_order", label: "Orden", type: "number" },
      { name: "published", label: "Publicada", type: "checkbox" },
    ],
  },
  workshops: {
    key: "workshops",
    path: "talleres",
    table: "workshops",
    singular: "taller",
    plural: "Talleres",
    description: "Talleres extracurriculares que se muestran en la web.",
    publishedField: true,
    orderField: true,
    schema: workshopsSchema as unknown as z.ZodType<Record<string, unknown>>,
    listColumns: [
      { name: "name", label: "Taller" },
      { name: "schedule", label: "Horario" },
      { name: "sort_order", label: "Orden" },
    ],
    fields: [
      { name: "name", label: "Nombre", type: "text", required: true },
      { name: "description", label: "Descripción", type: "textarea", rows: 3 },
      {
        name: "icon",
        label: "Icono",
        type: "select",
        options: [
          { value: "bot", label: "Robot" },
          { value: "languages", label: "Idiomas" },
          { value: "music", label: "Música" },
          { value: "code", label: "Código" },
          { value: "sparkles", label: "Destellos" },
        ],
      },
      { name: "schedule", label: "Horario", type: "text" },
      imageField,
      { name: "sort_order", label: "Orden", type: "number" },
      { name: "published", label: "Publicado", type: "checkbox" },
    ],
  },
  team: {
    key: "team",
    path: "equipo",
    table: "team_members",
    singular: "integrante",
    plural: "Equipo",
    description: "Equipo docente y directivo. No publiques nombres sin confirmar.",
    publishedField: true,
    orderField: true,
    schema: teamSchema as unknown as z.ZodType<Record<string, unknown>>,
    listColumns: [
      { name: "name", label: "Nombre" },
      { name: "role_title", label: "Cargo" },
      { name: "sort_order", label: "Orden" },
    ],
    fields: [
      { name: "name", label: "Nombre completo", type: "text", required: true },
      { name: "role_title", label: "Cargo", type: "text" },
      { name: "bio", label: "Reseña", type: "textarea", rows: 4 },
      { name: "photo_url", label: "URL de foto", type: "text", help: "/equipo/nombre.jpg o URL https." },
      { name: "sort_order", label: "Orden", type: "number" },
      { name: "published", label: "Publicado", type: "checkbox" },
    ],
  },
  levels: {
    key: "levels",
    path: "niveles",
    table: "levels",
    singular: "nivel",
    plural: "Niveles",
    description: "Textos de las páginas de Inicial y Primaria.",
    publishedField: true,
    orderField: true,
    schema: levelsSchema as unknown as z.ZodType<Record<string, unknown>>,
    listColumns: [
      { name: "name", label: "Nivel" },
      { name: "age_range", label: "Edades" },
      { name: "sort_order", label: "Orden" },
    ],
    fields: [
      {
        name: "slug",
        label: "Nivel",
        type: "select",
        options: [
          { value: "inicial", label: "Inicial" },
          { value: "primaria", label: "Primaria" },
        ],
      },
      { name: "name", label: "Nombre", type: "text", required: true },
      { name: "age_range", label: "Edades / grados", type: "text" },
      { name: "tagline", label: "Frase principal", type: "text" },
      { name: "description", label: "Descripción", type: "textarea", rows: 5 },
      {
        name: "features",
        label: "Características",
        type: "lines",
        help: "Una característica por línea.",
      },
      imageField,
      { name: "sort_order", label: "Orden", type: "number" },
      { name: "published", label: "Publicado", type: "checkbox" },
    ],
  },
  faq: {
    key: "faq",
    path: "faq",
    table: "faq",
    singular: "pregunta",
    plural: "Preguntas frecuentes",
    description: "Preguntas y respuestas que se muestran en la web.",
    publishedField: true,
    orderField: true,
    schema: faqSchema as unknown as z.ZodType<Record<string, unknown>>,
    listColumns: [
      { name: "question", label: "Pregunta" },
      { name: "category", label: "Categoría" },
      { name: "sort_order", label: "Orden" },
    ],
    fields: [
      { name: "question", label: "Pregunta", type: "text", required: true },
      { name: "answer_md", label: "Respuesta (Markdown)", type: "markdown", rows: 6 },
      { name: "category", label: "Categoría", type: "text", required: true },
      { name: "sort_order", label: "Orden", type: "number" },
      { name: "published", label: "Publicada", type: "checkbox" },
    ],
  },
};

export function isResourceKey(value: string): value is ResourceKey {
  return value === "news" || value === "workshops" || value === "team" || value === "levels" || value === "faq";
}