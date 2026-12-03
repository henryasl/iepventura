import { NextResponse } from "next/server";
import { contactSchema } from "@/lib/validation/schemas";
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

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Revisa los datos del formulario." },
      { status: 400 },
    );
  }

  if (isHoneypotFilled(parsed.data.website)) {
    return NextResponse.json({ ok: false, error: "No se pudo procesar el mensaje." }, { status: 400 });
  }

  const rate = await checkRateLimit(request, "message", 5);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, error: "Recibimos varios mensajes desde tu conexión. Intenta más tarde." },
      { status: 429 },
    );
  }

  if (!isSupabaseConfigured() || !hasServiceRoleKey()) {
    return NextResponse.json(
      { ok: false, error: "El formulario no está disponible en este momento." },
      { status: 503 },
    );
  }

  try {
    const supabase = createSupabaseAdminClient();
    const { error } = await supabase.from("contact_messages").insert({
      nombre: parsed.data.nombre,
      correo: parsed.data.correo,
      mensaje: parsed.data.mensaje,
      estado: "nuevo",
      consent: true,
      consent_at: new Date().toISOString(),
      ip_hash: hashRequestIp(request),
    });

    if (error) {
      console.error("[message] No se pudo guardar:", error.message);
      return NextResponse.json(
        { ok: false, error: "No pudimos enviar el mensaje. Intenta nuevamente." },
        { status: 500 },
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error(
      "[message] Error inesperado:",
      error instanceof Error ? error.message : "error desconocido",
    );
    return NextResponse.json(
      { ok: false, error: "No pudimos enviar el mensaje. Intenta nuevamente." },
      { status: 500 },
    );
  }
}
