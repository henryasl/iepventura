"use server";

import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { AuthError, requireSuperadmin } from "@/lib/auth/guard";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { hasServiceRoleKey } from "@/lib/supabase/config";
import { logAudit } from "@/lib/security/audit";

export interface CreateUserState {
  ok: boolean;
  message?: string;
  email?: string;
  password?: string;
}

const createUserSchema = z.object({
  nombre: z.string().trim().min(3, "Escribe el nombre.").max(120),
  email: z.string().trim().email("Ingresa un correo válido.").max(120),
  role: z.enum(["admin", "superadmin"]),
});

function generatePassword(): string {
  return `Vt-${randomBytes(12).toString("base64url")}`;
}

export async function createAdminUserAction(
  _previous: CreateUserState,
  formData: FormData,
): Promise<CreateUserState> {
  const parsed = createUserSchema.safeParse({
    nombre: formData.get("nombre"),
    email: formData.get("email"),
    role: formData.get("role"),
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Revisa los datos." };
  }

  if (!hasServiceRoleKey()) {
    return { ok: false, message: "Falta SUPABASE_SERVICE_ROLE_KEY en el servidor." };
  }

  try {
    const { profile } = await requireSuperadmin();
    const admin = createSupabaseAdminClient();
    const password = generatePassword();

    const { data, error } = await admin.auth.admin.createUser({
      email: parsed.data.email,
      password,
      email_confirm: true,
      user_metadata: { nombre: parsed.data.nombre },
    });

    if (error || !data.user) {
      return { ok: false, message: "No se pudo crear el usuario. ¿El correo ya existe?" };
    }

    const { error: profileError } = await admin.from("profiles").upsert({
      id: data.user.id,
      nombre: parsed.data.nombre,
      email: parsed.data.email,
      role: parsed.data.role,
      active: true,
    });

    if (profileError) {
      await admin.auth.admin.deleteUser(data.user.id).catch(() => undefined);
      return { ok: false, message: "No se pudo asignar el rol al usuario." };
    }

    await logAudit({
      actorId: profile.id,
      actorEmail: profile.email,
      action: "create",
      tableName: "profiles",
      rowId: data.user.id,
      metadata: { email: parsed.data.email, role: parsed.data.role },
    });

    revalidatePath("/admin/usuarios");
    return {
      ok: true,
      message: "Usuario creado. Guarda la contraseña ahora: no se volverá a mostrar.",
      email: parsed.data.email,
      password,
    };
  } catch (error) {
    if (error instanceof AuthError) return { ok: false, message: error.message };
    return { ok: false, message: "No se pudo crear el usuario." };
  }
}

export async function setUserRoleAction(formData: FormData) {
  const id = String(formData.get("_id") ?? "");
  const role = String(formData.get("role") ?? "");

  if (!id || (role !== "admin" && role !== "superadmin" && role !== "demo_parent")) {
    redirect("/admin/usuarios?error=invalid");
  }

  try {
    const { profile, supabase } = await requireSuperadmin();
    if (profile.id === id) redirect("/admin/usuarios?error=self");

    const { error } = await supabase.from("profiles").update({ role }).eq("id", id);
    if (error) throw new Error(error.message);

    await logAudit({
      actorId: profile.id,
      actorEmail: profile.email,
      action: "update",
      tableName: "profiles",
      rowId: id,
      metadata: { role },
    });
  } catch (error) {
    if (error instanceof AuthError) redirect("/admin/login");
    redirect("/admin/usuarios?error=role");
  }

  revalidatePath("/admin/usuarios");
  redirect("/admin/usuarios?ok=role");
}

export async function toggleUserActiveAction(formData: FormData) {
  const id = String(formData.get("_id") ?? "");
  const current = String(formData.get("_active") ?? "false") === "true";

  if (!id) redirect("/admin/usuarios?error=invalid");

  try {
    const { profile, supabase } = await requireSuperadmin();
    if (profile.id === id) redirect("/admin/usuarios?error=self");

    const { error } = await supabase
      .from("profiles")
      .update({ active: !current })
      .eq("id", id);
    if (error) throw new Error(error.message);

    await logAudit({
      actorId: profile.id,
      actorEmail: profile.email,
      action: "status_change",
      tableName: "profiles",
      rowId: id,
      metadata: { active: !current },
    });
  } catch (error) {
    if (error instanceof AuthError) redirect("/admin/login");
    redirect("/admin/usuarios?error=active");
  }

  revalidatePath("/admin/usuarios");
  redirect("/admin/usuarios?ok=active");
}