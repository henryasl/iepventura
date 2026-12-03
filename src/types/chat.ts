import type { AdmissionLevel } from "@/lib/admission";

/** Estado de reserva que viaja entre el navegador y /api/chat.
 * El servidor siempre vuelve a validar cada campo antes de guardar. */
export interface ChatReservation {
  intent: boolean;
  apoderado: string;
  celular: string;
  nivel: AdmissionLevel | "";
  grado: string;
  consent: boolean;
  done: boolean;
  pendingField: "apoderado" | "celular" | "nivel" | "grado" | "consent" | "";
}

export const emptyReservation: ChatReservation = {
  intent: false,
  apoderado: "",
  celular: "",
  nivel: "",
  grado: "",
  consent: false,
  done: false,
  pendingField: "",
};
