"use server";

import { redirect } from "next/navigation";
import { requireAdmin, AuthError } from "@/lib/auth/guard";
import { logAudit } from "@/lib/security/audit";

const ADMISSION_STATUSES = ["nueva", "contactada", "matriculada"] as const;
const MESSAGE_STATUSES = ["nuevo", "leido", "respondido"] as const;

export async function updateAdmissionStatusAction(formData: FormData) {
  const id = String(formData.get("_id") ?? "");
  const status = String(formData.get("estado") ?? "");
  const filter = String(formData.get("_filter") ?? "");

  if (!id || !ADMISSION_STATUSES.includes(status as (typeof ADMISSION_STATUSES)[number])) {
    redirect("/admin/admisiones?error=invalid");
  }

  try {
    const { supabase, profile } = await requireAdmin();
    const { error } = await supabase
      .from("admission_requests")
      .update({ estado: status })
      .eq("id", id);
    if (error) throw new Error(error.message);

    await logAudit({
      actorId: profile.id,
      actorEmail: profile.email,
      action: "status_change",
      tableName: "admission_requests",
      rowId: id,
      metadata: { estado: status },
    });
  } catch (error) {
    if (error instanceof AuthError) redirect("/admin/login");
    redirect(`/admin/admisiones?error=update${filter ? `&estado=${filter}` : ""}`);
  }

  redirect(`/admin/admisiones?ok=updated${filter ? `&estado=${filter}` : ""}`);
}

export async function updateMessageStatusAction(formData: FormData) {
  const id = String(formData.get("_id") ?? "");
  const status = String(formData.get("estado") ?? "");
  const filter = String(formData.get("_filter") ?? "");

  if (!id || !MESSAGE_STATUSES.includes(status as (typeof MESSAGE_STATUSES)[number])) {
    redirect("/admin/mensajes?error=invalid");
  }

  try {
    const { supabase, profile } = await requireAdmin();
    const { error } = await supabase
      .from("contact_messages")
      .update({ estado: status })
      .eq("id", id);
    if (error) throw new Error(error.message);

    await logAudit({
      actorId: profile.id,
      actorEmail: profile.email,
      action: "status_change",
      tableName: "contact_messages",
      rowId: id,
      metadata: { estado: status },
    });
  } catch (error) {
    if (error instanceof AuthError) redirect("/admin/login");
    redirect(`/admin/mensajes?error=update${filter ? `&estado=${filter}` : ""}`);
  }

  redirect(`/admin/mensajes?ok=updated${filter ? `&estado=${filter}` : ""}`);
}
