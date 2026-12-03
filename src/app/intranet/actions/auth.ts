"use server";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { loginSchema } from "@/lib/validation/schemas";
import { DEMO_STUDENTS } from "@/data/demo";
import { DEMO_CHILD_COOKIE, resolveActiveStudent } from "@/lib/intranet/active-student";

export interface ParentLoginState {
  error?: string;
}

async function signInAndCheck(email: string, password: string): Promise<ParentLoginState> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) return { error: "Correo o contraseña incorrectos." };

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, active")
    .eq("id", user?.id ?? "")
    .maybeSingle();

  if (!profile?.active || profile.role !== "demo_parent") {
    await supabase.auth.signOut();
    return { error: "Esta cuenta no tiene acceso a la intranet de apoderados." };
  }

  return {};
}

export async function loginParentAction(
  _previous: ParentLoginState | null,
  formData: FormData,
): Promise<ParentLoginState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa tus datos." };
  }

  try {
    const result = await signInAndCheck(parsed.data.email, parsed.data.password);
    if (result.error) return result;
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) throw error;
    return { error: "No pudimos iniciar sesión. Intenta nuevamente." };
  }

  redirect("/intranet/panel");
}

export async function demoLoginAction(): Promise<ParentLoginState> {
  const email = process.env.DEMO_PARENT_EMAIL?.trim();
  const password = process.env.DEMO_PARENT_PASSWORD?.trim();

  if (!email || !password) {
    return {
      error:
        "La demo todavía no está configurada. El administrador debe crear la cuenta demo (scripts/create-users.mjs).",
    };
  }

  try {
    const result = await signInAndCheck(email, password);
    if (result.error) return result;
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) throw error;
    return { error: "No pudimos iniciar la demo. Intenta nuevamente." };
  }

  redirect("/intranet/panel");
}

export async function selectChildAction(formData: FormData) {
  const requested = String(formData.get("studentId") ?? "");
  const next = String(formData.get("_next") ?? "/intranet/panel");
  const student = DEMO_STUDENTS.find((item) => item.id === requested);

  if (!student) redirect("/intranet/panel");

  const store = await cookies();
  store.set(DEMO_CHILD_COOKIE, student.id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/intranet",
    maxAge: 60 * 60 * 24 * 30,
  });

  redirect(next.startsWith("/intranet") ? next : "/intranet/panel");
}

export async function logoutParentAction() {
  try {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  } catch {
    // Sesión no disponible; igual volvemos al login.
  }
  const store = await cookies();
  store.delete(DEMO_CHILD_COOKIE);
  redirect("/intranet/login");
}

/** Evita que un valor raro de cookie rompa la vista. */
export async function getSelectedStudentId(): Promise<string> {
  const store = await cookies();
  return resolveActiveStudent(store.get(DEMO_CHILD_COOKIE)?.value).id;
}