import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL, hasServiceRoleKey } from "./config";
import "server-only";

/**
 * Cliente con service_role. SOLO servidor: scripts, cron y operaciones que
 * requieren saltar RLS (insertar solicitudes ya validadas, crear usuarios).
 * Nunca importar desde un Client Component.
 */
export function createSupabaseAdminClient() {
  if (typeof window !== "undefined") {
    throw new Error("service_role no puede usarse en el navegador");
  }
  if (!SUPABASE_URL || !hasServiceRoleKey()) {
    throw new Error("Falta NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY.");
  }

  return createClient(SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
