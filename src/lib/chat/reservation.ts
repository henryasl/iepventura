import { GRADES_BY_LEVEL, isValidGrade, normalizePhone, type AdmissionLevel } from "@/lib/admission";
import type { ChatReservation } from "@/types/chat";

export type ReservationField = Exclude<ChatReservation["pendingField"], "">;

export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

export function wantsReservation(message: string): boolean {
  return /\b(reservar|reserva|vacante|vacantes|separar|matricularme|inscribir|inscripcion)\b/i.test(
    message,
  );
}

export function missingField(reservation: ChatReservation): ReservationField | null {
  const name = reservation.apoderado.trim();
  if (name.length < 3 || name.length > 120) return "apoderado";
  if (!/^9[0-9]{8}$/.test(reservation.celular)) return "celular";
  if (!reservation.nivel) return "nivel";
  if (!reservation.grado || !isValidGrade(reservation.nivel, reservation.grado)) return "grado";
  if (!reservation.consent) return "consent";
  return null;
}

export function questionFor(field: ReservationField): string {
  switch (field) {
    case "apoderado":
      return "Para reservar, ¿cuál es el nombre del apoderado?";
    case "celular":
      return "Gracias. ¿Me indicas tu número de celular de 9 dígitos, por favor?";
    case "nivel":
      return "¿Deseas reservar para Inicial o Primaria?";
    case "grado":
      return "¿Qué grado deseas? En Inicial indica la edad (3, 4 o 5 años); en Primaria, de 1ro a 6to grado.";
    case "consent":
      return "Para registrar la reserva necesito tu autorización para tratar tus datos. ¿Aceptas? Responde “sí” o “no”.";
  }
}

/** Grado explícito: un número suelto NUNCA asigna grado. */
export function parseGrade(text: string, level: AdmissionLevel | ""): string | null {
  if (!level) return null;
  const normalized = normalizeText(text);

  if (level === "Inicial") {
    const withYears = normalized.match(/\b([345])\s*(anos?|anitos?)\b/);
    if (withYears) {
      const grade = `${withYears[1]} Años`;
      return GRADES_BY_LEVEL.Inicial.includes(grade) ? grade : null;
    }
    return null;
  }

  const ordinals: Record<string, string> = {
    "1ro": "1ro Grado",
    "1er": "1ro Grado",
    primero: "1ro Grado",
    "2do": "2do Grado",
    segundo: "2do Grado",
    "3ro": "3ro Grado",
    "3er": "3ro Grado",
    tercero: "3ro Grado",
    "4to": "4to Grado",
    cuarto: "4to Grado",
    "5to": "5to Grado",
    quinto: "5to Grado",
    "6to": "6to Grado",
    sexto: "6to Grado",
  };

  for (const [key, value] of Object.entries(ordinals)) {
    if (new RegExp(`\\b${key}\\b`).test(normalized)) return value;
  }

  const digitWithGrado = normalized.match(/\b([1-6])\s*(?:er|do|ro|to)?\s*grado\b/);
  if (digitWithGrado) {
    const grade = `${digitWithGrado[1]}${digitWithGrado[1] === "1" ? "ro" : digitWithGrado[1] === "2" ? "do" : digitWithGrado[1] === "3" ? "ro" : digitWithGrado[1] === "4" ? "to" : digitWithGrado[1] === "5" ? "to" : "to"} Grado`;
    return GRADES_BY_LEVEL.Primaria.includes(grade) ? grade : null;
  }

  return null;
}

export function parseLevel(text: string): AdmissionLevel | null {
  const normalized = normalizeText(text);
  if (/\binicial\b/.test(normalized)) return "Inicial";
  if (/\bprimaria\b/.test(normalized)) return "Primaria";
  return null;
}

export function parseConsent(text: string): boolean | null {
  const normalized = normalizeText(text);
  if (/^(si|sí|acepto|autorizo|de acuerdo|claro|ok)\.?$/.test(normalized)) return true;
  if (/^(no|no acepto|rechazo)\.?$/.test(normalized)) return false;
  if (/\b(acepto|autorizo)\b/.test(normalized)) return true;
  return null;
}

export interface ApplyResult {
  reservation: ChatReservation;
  accepted: boolean;
  hint?: string;
}

/** Aplica el mensaje SOLO al campo que el bot acaba de preguntar. */
export function applyAnswer(
  reservation: ChatReservation,
  field: ReservationField,
  message: string,
): ApplyResult {
  const next: ChatReservation = { ...reservation, pendingField: "" };
  const trimmed = message.trim();

  switch (field) {
    case "apoderado": {
      if (trimmed.length < 3 || trimmed.length > 120) {
        return { reservation: next, accepted: false, hint: "Escribe el nombre completo del apoderado." };
      }
      next.apoderado = trimmed;
      return { reservation: next, accepted: true };
    }
    case "celular": {
      const phone = normalizePhone(trimmed);
      if (!/^9[0-9]{8}$/.test(phone)) {
        return {
          reservation: next,
          accepted: false,
          hint: "El celular debe tener 9 dígitos y empezar con 9. Inténtalo de nuevo.",
        };
      }
      next.celular = phone;
      return { reservation: next, accepted: true };
    }
    case "nivel": {
      const level = parseLevel(trimmed);
      if (!level) {
        return { reservation: next, accepted: false, hint: "Indica Inicial o Primaria." };
      }
      next.nivel = level;
      next.grado = "";
      return { reservation: next, accepted: true };
    }
    case "grado": {
      const grade = parseGrade(trimmed, next.nivel);
      if (!grade) {
        return {
          reservation: next,
          accepted: false,
          hint:
            next.nivel === "Inicial"
              ? "Indica la edad con la palabra “años”, por ejemplo: 5 años."
              : "Indica el grado completo, por ejemplo: 3ro Grado.",
        };
      }
      next.grado = grade;
      return { reservation: next, accepted: true };
    }
    case "consent": {
      const consent = parseConsent(trimmed);
      if (consent === null) {
        return {
          reservation: next,
          accepted: false,
          hint: "Responde “sí” para autorizar el registro o “no” para cancelar.",
        };
      }
      next.consent = consent;
      if (!consent) {
        return {
          reservation: { ...next, intent: false, apoderado: "", celular: "", nivel: "", grado: "" },
          accepted: true,
        };
      }
      return { reservation: next, accepted: true };
    }
  }
}