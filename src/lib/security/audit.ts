import { createSupabaseAdminClient } from "@/lib/supabase/admin";

interface AuditInput {
  actorId: string | null;
  actorEmail?: string | null;
  action: "create" | "update" | "delete" | "login" | "status_change";
  tableName: string;
  rowId?: string | null;
  metadata?: Record<string, unknown>;
}

/** Registro de auditoría del panel. Si falla, no se interrumpe la operación. */
export async function logAudit(input: AuditInput): Promise<void> {
  try {
    const supabase = createSupabaseAdminClient();
    const { error } = await supabase.from("audit_log").insert({
      actor_id: input.actorId,
      actor_email: input.actorEmail ?? null,
      action: input.action,
      table_name: input.tableName,
      row_id: input.rowId ?? null,
      metadata: input.metadata ?? {},
    });
    if (error) console.warn("[audit] No se pudo registrar:", error.message);
  } catch (error) {
    console.warn(
      "[audit] No se pudo registrar:",
      error instanceof Error ? error.message : "error",
    );
  }
}
