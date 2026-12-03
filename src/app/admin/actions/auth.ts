"use server";

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { loginSchema } from "@/lib/validation/schemas";
import { logAudit } from "@/lib/security/audit";

export interface LoginState {
  error?: string;
}

export async function loginAdminAction(
  _previous: LoginState | null,
  formData: FormData,
): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa tus credenciales." };
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.signInWithPassword(parsed.data);

    if (error) {
      return { error: "Correo o contraseña incorrectos." };
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { data: profile } = await supabase
      .from("profiles")
      .select("role, active")
      .eq("id", user?.id ?? "")
      .maybeSingle();

    if (!profile?.active || !["admin", "superadmin"].includes(profile.role)) {
      await supabase.auth.signOut();
      return { error: "Esta cuenta no tiene acceso al panel de administración." };
    }

    await logAudit({
      actorId: user?.id ?? null,
      actorEmail: user?.email,
      action: "login",
      tableName: "auth",
    });

    redirect("/admin");
  } catch (error) {
    // redirect() lanza una excepción de control que no debe convertirse en error.
    if (error instanceof Error && error.message === "NEXT_REDIRECT") throw error;
    if (typeof error === "object" && error !== null && "digest" in error) throw error;
    return { error: "No pudimos iniciar sesión. Intenta nuevamente." };
  }
}

export async function logoutAdminAction() {
  try {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  } catch {
    // Si Supabase no está disponible, igual limpiamos la vista.
  }
  redirect("/admin/login");
}
