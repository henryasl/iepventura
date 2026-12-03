import { createHash } from "node:crypto";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { hasServiceRoleKey, isSupabaseConfigured } from "@/lib/supabase/config";

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
}

interface MemoryEntry {
  hits: number;
  windowStart: number;
}

const memoryStore = (() => {
  const globalState = globalThis as typeof globalThis & {
    __venturaRateLimit?: Map<string, MemoryEntry>;
  };
  globalState.__venturaRateLimit ??= new Map<string, MemoryEntry>();
  return globalState.__venturaRateLimit;
})();

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

/** Hash con sal: nunca se guarda la IP en claro. */
export function hashIp(ip: string): string {
  const salt = process.env.CRON_SECRET?.trim() || "ventura-local-salt";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}

function currentWindowStart(): Date {
  const now = new Date();
  now.setUTCMinutes(0, 0, 0);
  return now;
}

function checkMemory(key: string, limit: number): RateLimitResult {
  const windowStart = currentWindowStart().getTime();
  const entry = memoryStore.get(key);

  if (!entry || entry.windowStart !== windowStart) {
    memoryStore.set(key, { hits: 1, windowStart });
    return { allowed: true, remaining: limit - 1 };
  }

  entry.hits += 1;
  return { allowed: entry.hits <= limit, remaining: Math.max(0, limit - entry.hits) };
}

/**
 * Límite por IP (hash) y ruta. Usa Postgres si service_role está configurado;
 * si no, memoria del proceso (suficiente para desarrollo, no para producción).
 */
export async function checkRateLimit(
  request: Request,
  route: string,
  limit: number,
): Promise<RateLimitResult> {
  const ipHash = hashIp(getClientIp(request));
  const windowStart = currentWindowStart();

  if (isSupabaseConfigured() && hasServiceRoleKey()) {
    try {
      const supabase = createSupabaseAdminClient();
      const { data, error } = await supabase.rpc("consume_rate_limit", {
        p_ip_hash: ipHash,
        p_route: route,
        p_window_start: windowStart.toISOString(),
        p_limit: limit,
      });

      if (!error && Array.isArray(data) && data[0]) {
        return {
          allowed: Boolean(data[0].allowed),
          remaining: Number(data[0].remaining ?? 0),
        };
      }
      if (error) {
        console.warn("[rate-limit] RPC no disponible:", error.message);
      }
    } catch (error) {
      console.warn(
        "[rate-limit] Sin Supabase, se usa memoria:",
        error instanceof Error ? error.message : "error",
      );
    }
  }

  return checkMemory(`${ipHash}:${route}`, limit);
}

export function hashRequestIp(request: Request): string {
  return hashIp(getClientIp(request));
}

export function isHoneypotFilled(value: string | undefined): boolean {
  return Boolean(value && value.trim().length > 0);
}
