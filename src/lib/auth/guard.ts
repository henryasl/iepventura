import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface CurrentProfile {
  id: string;
  nombre: string;
  email: string | null;
  role: "superadmin" | "admin" | "demo_parent";
  active: boolean;
}

export class AuthError extends Error {
  constructor(
    message: string,
    readonly code: "unauthenticated" | "forbidden",
  ) {
    super(message);
    this.name = "AuthError";
  }
}

/** Perfil actual o null. No lanza si Supabase no está configurado. */
export async function getCurrentProfile(): Promise<CurrentProfile | null> {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    const { data: profile } = await supabase
      .from("profiles")
      .select("id, nombre, email, role, active")
      .eq("id", user.id)
      .maybeSingle();

    if (!profile) return null;
    return profile as CurrentProfile;
  } catch {
    return null;
  }
}

export async function requireAdmin() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new AuthError("Debes iniciar sesión.", "unauthenticated");

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, nombre, email, role, active")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile || !profile.active || !["admin", "superadmin"].includes(profile.role)) {
    throw new AuthError("No tienes permisos de administración.", "forbidden");
  }

  return { supabase, user, profile: profile as CurrentProfile };
}

export async function requireSuperadmin() {
  const context = await requireAdmin();
  if (context.profile.role !== "superadmin") {
    throw new AuthError("Esta acción requiere superadministrador.", "forbidden");
  }
  return context;
}

export async function requireDemoParent() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new AuthError("Debes iniciar sesión.", "unauthenticated");

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, nombre, email, role, active")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile || !profile.active || profile.role !== "demo_parent") {
    throw new AuthError("Esta sección es solo para la cuenta demo de apoderados.", "forbidden");
  }

  return { supabase, user, profile: profile as CurrentProfile };
}
