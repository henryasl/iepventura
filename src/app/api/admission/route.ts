import { NextResponse } from "next/server";
import { admissionSchema } from "@/lib/validation/schemas";
import { checkRateLimit, hashRequestIp, isHoneypotFilled } from "@/lib/security/rate-limit";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { hasServiceRoleKey, isSupabaseConfigured } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Solicitud inválida." }, { status: 400 });
  }

  const parsed = admissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Revisa los datos del formulario." },
      { status: 400 },
    );
  }

  if (isHoneypotFilled(parsed.data.website)) {
    return NextResponse.json({ ok: false, error: "No se pudo procesar la solicitud." }, { status: 400 });
  }

  const rate = await checkRateLimit(request, "admission", 5);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, error: "Recibimos varias solicitudes desde tu conexión. Intenta más tarde." },
      { status: 429 },
    );
  }

  if (!isSupabaseConfigured() || !hasServiceRoleKey()) {
    return NextResponse.json(
      {
        ok: false,
        error: "El formulario no está disponible en este momento. Escríbenos por WhatsApp.",
      },
      { status: 503 },
    );
  }

  try {
    const supabase = createSupabaseAdminClient();
    const { error } = await supabase.from("admission_requests").insert({
      apoderado: parsed.data.apoderado,
      celular: parsed.data.celular,
      correo: parsed.data.correo?.trim() || null,
      nivel: parsed.data.nivel,
      grado: parsed.data.grado,
      origen: "web",
      estado: "nueva",
      consent: true,
      consent_at: new Date().toISOString(),
      ip_hash: hashRequestIp(request),
    });

    if (error) {
      console.error("[admission] No se pudo guardar:", error.message);
      return NextResponse.json(
        { ok: false, error: "No pudimos registrar tu solicitud. Intenta nuevamente." },
        { status: 500 },
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error(
      "[admission] Error inesperado:",
      error instanceof Error ? error.message : "error desconocido",
    );
    return NextResponse.json(
      { ok: false, error: "No pudimos registrar tu solicitud. Intenta nuevamente." },
      { status: 500 },
    );
  }
}
