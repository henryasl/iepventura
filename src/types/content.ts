/** Tipos compartidos por la web pública y el panel. */

export interface ContactSettings {
  phoneDisplay: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  officeHours: string;
  mapUrl: string;
}

export interface SocialSettings {
  facebook: string | null;
  instagram: string | null;
  tiktok: string | null;
}

export interface AdmissionStep {
  title: string;
  detail: string;
}

export interface AdmissionCosts {
  currency: string;
  ingreso: number;
  matricula: number;
  pension: number;
  confirmed: boolean;
  note?: string;
}

export interface Promotion {
  id: string;
  title: string;
  detail: string;
  confirmed: boolean;
  expiresAt: string | null;
}

export interface AdmissionSettings {
  year: number;
  startDate: string | null;
  startDateLabel: string | null;
  requirements: string[];
  steps: AdmissionStep[];
  schedule: { inicial: string; primaria: string };
  costs: AdmissionCosts;
  promotions: Promotion[];
  activePromotionId: string | null;
  uniformNote: string;
}

export interface AboutSettings {
  methodology: string;
  methodologyBullets: string[];
  mission: string;
  vision: string;
  history: string;
  historyBullets: string[];
  commitments: string[];
  imageUrl: string;
  imageAlt: string;
}

export interface SeoSettings {
  title: string;
  description: string;
}

export interface HeroBenefit {
  title: string;
  detail: string;
}

export interface HeroSettings {
  eyebrow: string;
  title: string;
  highlight: string;
  description: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  location: string;
  imageUrl: string;
  imageAlt: string;
  benefits: HeroBenefit[];
}

export interface AnnouncementSettings {
  active: boolean;
  version: string;
  title: string;
  body: string;
  imageUrl: string | null;
  ctaLabel: string;
  ctaHref: string;
}

export interface SiteSettings {
  contact: ContactSettings;
  social: SocialSettings;
  admission: AdmissionSettings;
  about: AboutSettings;
  seo: SeoSettings;
  hero: HeroSettings;
  announcement: AnnouncementSettings;
}

export interface Level {
  id: string;
  slug: "inicial" | "primaria";
  name: string;
  ageRange: string;
  tagline: string;
  description: string;
  features: string[];
  imageUrl: string | null;
  published: boolean;
  sortOrder: number;
}

export interface Workshop {
  id: string;
  name: string;
  description: string;
  icon: string;
  schedule: string | null;
  imageUrl: string | null;
  published: boolean;
  sortOrder: number;
}

export interface NewsItem {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  bodyMd: string;
  coverImage: string | null;
  category: string;
  published: boolean;
  sortOrder: number;
  publishedAt: string | null;
  createdAt: string;
}

export interface TeamMember {
  id: string;
  name: string;
  roleTitle: string;
  bio: string;
  photoUrl: string | null;
  published: boolean;
  sortOrder: number;
}

export interface FaqItem {
  id: string;
  question: string;
  answerMd: string;
  category: string;
  imageUrl?: string | null;
  published: boolean;
  sortOrder: number;
}

export interface SiteContent {
  settings: SiteSettings;
  levels: Level[];
  workshops: Workshop[];
  news: NewsItem[];
  team: TeamMember[];
  faqs: FaqItem[];
  source: "database" | "fallback";
  fetchedAt: string;
}