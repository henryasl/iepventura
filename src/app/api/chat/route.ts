import { NextResponse } from "next/server";
import { chatSchema } from "@/lib/validation/schemas";
import { checkRateLimit, hashRequestIp } from "@/lib/security/rate-limit";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { hasServiceRoleKey, isSupabaseConfigured } from "@/lib/supabase/config";
import { emptyReservation, type ChatReservation } from "@/types/chat";
import { buildKnowledgeBase } from "@/lib/chat/knowledge";
import { askGroq } from "@/lib/chat/groq";
import {
  applyAnswer,
  missingField,
  questionFor,
  wantsReservation,
  type ReservationField,
} from "@/lib/chat/reservation";

export const dynamic = "force-dynamic";

async function saveReservation(reservation: ChatReservation, request: Request) {
  if (!isSupabaseConfigured() || !hasServiceRoleKey()) {
    return { ok: false as const };
  }

  try {
    const supabase = createSupabaseAdminClient();
    const { error } = await supabase.from("admission_requests").insert({
      apoderado: reservation.apoderado,
      celular: reservation.celular,
      correo: null,
      nivel: reservation.nivel,
      grado: reservation.grado,
      origen: "chatbot",
      estado: "nueva",
      consent: true,
      consent_at: new Date().toISOString(),
      ip_hash: hashRequestIp(request),
    });
    if (error) {
      console.error("[chat] No se pudo guardar la reserva:", error.message);
      return { ok: false as const };
    }
    return { ok: true as const };
  } catch (error) {
    console.error(
      "[chat] Error al guardar la reserva:",
      error instanceof Error ? error.message : "error desconocido",
    );
    return { ok: false as const };
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Solicitud inválida." }, { status: 400 });
  }

  const parsed = chatSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Revisa tu mensaje." },
      { status: 400 },
    );
  }

  const rate = await checkRateLimit(request, "chat", 30);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, error: "Enviaste muchos mensajes seguidos. Espera unos minutos." },
      { status: 429 },
    );
  }

  const message = parsed.data.message;
  let reservation: ChatReservation = parsed.data.reservation
    ? { ...parsed.data.reservation }
    : { ...emptyReservation };

  if (wantsReservation(message) && !reservation.intent && !reservation.done) {
    reservation = { ...emptyReservation, intent: true };
  }

  if (reservation.intent && !reservation.done) {
    const field = reservation.pendingField;

    if (field) {
      const applied = applyAnswer(reservation, field as ReservationField, message);
      reservation = applied.reservation;

      if (!applied.accepted) {
        reservation.pendingField = field;
        return NextResponse.json({
          ok: true,
          answer: `${applied.hint ?? ""} ${questionFor(field as ReservationField)}`.trim(),
          reservation,
        });
      }

      if (field === "consent" && !reservation.consent) {
        reservation = { ...emptyReservation };
        return NextResponse.json({
          ok: true,
          answer:
            "Entiendo. No registraré la reserva ni guardaré tus datos. Si cambias de opinión, puedo ayudarte a reservar una vacante.",
          reservation,
        });
      }
    }

    const missing = missingField(reservation);
    if (missing) {
      reservation.pendingField = missing;
      return NextResponse.json({
        ok: true,
        answer: questionFor(missing),
        reservation,
      });
    }

    const saved = await saveReservation(reservation, request);
    if (!saved.ok) {
      return NextResponse.json({
        ok: true,
        answer:
          "No pude registrar la reserva en este momento. Por favor, escríbenos por WhatsApp o completa el formulario de admisión.",
        reservation: { ...reservation, done: false },
      });
    }

    reservation = { ...reservation, done: true, pendingField: "" };
    return NextResponse.json({
      ok: true,
      answer:
        "Listo, registré tu solicitud de reserva. El colegio se comunicará contigo. ¿Deseas consultar horarios o requisitos?",
      reservation,
    });
  }

  try {
    const kb = await buildKnowledgeBase();
    const answer = await askGroq(message, kb);
    return NextResponse.json({ ok: true, answer, reservation });
  } catch (error) {
    console.error(
      "[chat] Error al responder:",
      error instanceof Error ? error.message : "error desconocido",
    );
    return NextResponse.json({
      ok: true,
      answer:
        "No pude responder en este momento. Escríbenos por WhatsApp o completa el formulario de admisión.",
      reservation,
    });
  }
}
