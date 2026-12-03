import { unstable_cache } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { fallbackContent } from "@/content/fallback";
import type { SiteContent } from "@/types/content";
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from "@/lib/supabase/config";
import { fetchWithTimeout } from "@/lib/supabase/fetch-timeout";
import {
  mapFaq,
  mapLevel,
  mapNews,
  mapTeamMember,
  mapWorkshop,
  type DbRow,
} from "./mappers";
import { normalizeSettings } from "./settings";
import { SITE_CONTENT_REVALIDATE_SECONDS, SITE_CONTENT_TAG } from "./constants";

async function fetchContentFromDatabase(): Promise<SiteContent> {
  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: fetchWithTimeout(2500) },
  });

  const [settingsResult, levelsResult, newsResult, workshopsResult, teamResult, faqsResult] =
    await Promise.all([
      supabase.from("site_settings").select("key, value"),
      supabase.from("levels").select("*").eq("published", true).order("sort_order"),
      supabase.from("news").select("*").eq("published", true).order("sort_order"),
      supabase.from("workshops").select("*").eq("published", true).order("sort_order"),
      supabase.from("team_members").select("*").eq("published", true).order("sort_order"),
      supabase.from("faq").select("*").eq("published", true).order("sort_order"),
    ]);

  const firstError = [
    settingsResult.error,
    levelsResult.error,
    newsResult.error,
    workshopsResult.error,
    teamResult.error,
    faqsResult.error,
  ].find(Boolean);

  if (firstError) {
    throw new Error(firstError.message);
  }

  const settingsRows = (settingsResult.data ?? []).map((row) => ({
    key: row.key as string,
    value: row.value as unknown,
  }));

  return {
    settings: normalizeSettings(settingsRows),
    levels: ((levelsResult.data ?? []) as DbRow[]).map(mapLevel),
    news: ((newsResult.data ?? []) as DbRow[]).map(mapNews),
    workshops: ((workshopsResult.data ?? []) as DbRow[]).map(mapWorkshop),
    team: ((teamResult.data ?? []) as DbRow[]).map(mapTeamMember),
    faqs: ((faqsResult.data ?? []) as DbRow[]).map(mapFaq),
    source: "database",
    fetchedAt: new Date().toISOString(),
  };
}

/**
 * Solo se cachea el contenido que viene de la base. El respaldo se devuelve
 * directo para que un cambio en fallback.ts no quede atrapado en la caché.
 */
const getCachedContent = unstable_cache(fetchContentFromDatabase, ["site-content-db"], {
  tags: [SITE_CONTENT_TAG],
  revalidate: SITE_CONTENT_REVALIDATE_SECONDS,
});

export async function getContent(): Promise<SiteContent> {
  if (!isSupabaseConfigured()) return fallbackContent;

  try {
    return await getCachedContent();
  } catch (error) {
    // No registrar datos personales: solo el mensaje técnico.
    console.warn(
      "[content] Se usa el contenido de respaldo:",
      error instanceof Error ? error.message : "error desconocido",
    );
    return fallbackContent;
  }
}