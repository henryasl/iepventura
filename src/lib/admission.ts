/** Grados válidos por nivel. Compartido por formulario, chatbot y zod. */
export const ADMISSION_LEVELS = ["Inicial", "Primaria"] as const;
export type AdmissionLevel = (typeof ADMISSION_LEVELS)[number];

export const GRADES_BY_LEVEL: Record<AdmissionLevel, readonly string[]> = {
  Inicial: ["3 Años", "4 Años", "5 Años"],
  Primaria: [
    "1ro Grado",
    "2do Grado",
    "3ro Grado",
    "4to Grado",
    "5to Grado",
    "6to Grado",
  ],
};

export function isAdmissionLevel(value: unknown): value is AdmissionLevel {
  return value === "Inicial" || value === "Primaria";
}

export function isValidGrade(level: AdmissionLevel, grade: string): boolean {
  return GRADES_BY_LEVEL[level].includes(grade);
}

/** Acepta "924 984 609", "924-984-609" y devuelve 924984609. */
export function normalizePhone(value: string): string {
  return value.replace(/[^0-9]/g, "");
}

export const MAX_CHAT_MESSAGE_LENGTH = 500;
