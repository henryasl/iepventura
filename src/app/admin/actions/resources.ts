"use server";

import { redirect } from "next/navigation";
import { revalidateTag } from "next/cache";
import { requireAdmin, AuthError } from "@/lib/auth/guard";
import { RESOURCES, isResourceKey, type ResourceConfig } from "@/lib/admin/resources";
import { logAudit } from "@/lib/security/audit";
import { SITE_CONTENT_TAG } from "@/lib/content/constants";

export interface ResourceActionState {
  ok: boolean;
  message?: string;
}

function buildPayload(config: ResourceConfig, formData: FormData): Record<string, unknown> {
  const payload: Record<string, unknown> = {};

  for (const field of config.fields) {
    const raw = formData.get(field.name);

    if (field.type === "checkbox") {
      payload[field.name] = raw === "on";
    } else if (field.type === "number") {
      payload[field.name] = raw === null || raw === "" ? 0 : Number(raw);
    } else if (field.type === "lines") {
      payload[field.name] = String(raw ?? "")
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);
    } else {
      payload[field.name] = String(raw ?? "").trim();
    }
  }

  return payload;
}

function friendlyDbError(message: string): string {
  if (message.includes("duplicate key")) return "Ya existe un registro con ese slug o identificador.";
  return "No se pudo guardar. Revisa los datos e intenta nuevamente.";
}

export async function saveResourceAction(
  _previous: ResourceActionState,
  formData: FormData,
): Promise<ResourceActionState> {
  const resource = String(formData.get("_resource") ?? "");
  if (!isResourceKey(resource)) return { ok: false, message: "Recurso no válido." };

  const config = RESOURCES[resource];
  const id = String(formData.get("_id") ?? "").trim();
  const payload = buildPayload(config, formData);

  const parsed = config.schema.safeParse(payload);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Revisa los campos marcados.",
    };
  }

  try {
    const { supabase, profile } = await requireAdmin();
    const values = { ...parsed.data };

    if (config.key === "news") {
      if (id) {
        const { data: existing } = await supabase
          .from("news")
          .select("published_at")
          .eq("id", id)
          .maybeSingle();
        if (values.published && !existing?.published_at) {
          values.published_at = new Date().toISOString();
        }
      } else if (values.published) {
        values.published_at = new Date().toISOString();
      }
    }

    if (id) {
      const { error } = await supabase.from(config.table).update(values).eq("id", id);
      if (error) return { ok: false, message: friendlyDbError(error.message) };

      await logAudit({
        actorId: profile.id,
        actorEmail: profile.email,
        action: "update",
        tableName: config.table,
        rowId: id,
        metadata: { title: payload.title ?? payload.name ?? payload.question ?? null },
      });
    } else {
      const { data, error } = await supabase
        .from(config.table)
        .insert(values)
        .select("id")
        .single();
      if (error) return { ok: false, message: friendlyDbError(error.message) };

      await logAudit({
        actorId: profile.id,
        actorEmail: profile.email,
        action: "create",
        tableName: config.table,
        rowId: data?.id ?? null,
        metadata: { title: payload.title ?? payload.name ?? payload.question ?? null },
      });
    }
  } catch (error) {
    if (error instanceof AuthError) return { ok: false, message: error.message };
    return { ok: false, message: "No se pudo guardar el contenido." };
  }

  revalidateTag(SITE_CONTENT_TAG, { expire: 0 });
  redirect(`/admin/${config.path}?ok=${id ? "updated" : "created"}`);
}

export async function deleteResourceAction(formData: FormData) {
  const resource = String(formData.get("_resource") ?? "");
  const id = String(formData.get("_id") ?? "").trim();
  if (!isResourceKey(resource) || !id) redirect("/admin");

  const config = RESOURCES[resource];

  try {
    const { supabase, profile } = await requireAdmin();
    const { error } = await supabase.from(config.table).delete().eq("id", id);
    if (error) throw new Error(error.message);

    await logAudit({
      actorId: profile.id,
      actorEmail: profile.email,
      action: "delete",
      tableName: config.table,
      rowId: id,
    });
  } catch {
    redirect(`/admin/${config.path}?error=delete`);
  }

  revalidateTag(SITE_CONTENT_TAG, { expire: 0 });
  redirect(`/admin/${config.path}?ok=deleted`);
}

export async function toggleResourceAction(formData: FormData) {
  const resource = String(formData.get("_resource") ?? "");
  const id = String(formData.get("_id") ?? "").trim();
  const current = String(formData.get("_published") ?? "false") === "true";
  if (!isResourceKey(resource) || !id) redirect("/admin");

  const config = RESOURCES[resource];

  try {
    const { supabase, profile } = await requireAdmin();
    const { error } = await supabase
      .from(config.table)
      .update({ published: !current })
      .eq("id", id);
    if (error) throw new Error(error.message);

    await logAudit({
      actorId: profile.id,
      actorEmail: profile.email,
      action: "status_change",
      tableName: config.table,
      rowId: id,
      metadata: { published: !current },
    });
  } catch {
    redirect(`/admin/${config.path}?error=toggle`);
  }

  revalidateTag(SITE_CONTENT_TAG, { expire: 0 });
  redirect(`/admin/${config.path}?ok=toggled`);
}