import type { CompetencyLevel } from "@/types/intranet";

/**
 * Áreas y competencias del Currículo Nacional de la Educación Básica (CNEB).
 *
 * Fuente consultada: Ministerio de Educación del Perú (MINEDU),
 * "Currículo Nacional de la Educación Básica" (minedu.gob.pe/curriculo) y
 * "Programa Curricular de Educación Primaria" (2016) / "Programa Curricular de
 * Educación Inicial" (2016). En Inicial, la competencia "Crea proyectos desde
 * los lenguajes artísticos" pertenece al área de Comunicación; en Primaria,
 * Arte y Cultura es un área propia.
 *
 * Escala literal vigente para Inicial y Primaria: AD, A, B, C.
 * No se usa escala vigesimal (0-20).
 */

export interface CompetencyDefinition {
  id: string;
  name: string;
}

export interface AreaDefinition {
  id: string;
  name: string;
  competencies: CompetencyDefinition[];
  weights: number[];
}

const competency = (id: string, name: string): CompetencyDefinition => ({ id, name });

export const INICIAL_AREAS: AreaDefinition[] = [
  {
    id: "personal-social",
    name: "Personal Social",
    weights: [0.6, 0.4],
    competencies: [
      competency("ps-identidad", "Construye su identidad"),
      competency("ps-convive", "Convive y participa democráticamente en la búsqueda del bien común"),
    ],
  },
  {
    id: "psicomotriz",
    name: "Psicomotriz",
    weights: [1],
    competencies: [
      competency("psi-motricidad", "Se desenvuelve de manera autónoma a través de su motricidad"),
    ],
  },
  {
    id: "comunicacion",
    name: "Comunicación",
    weights: [0.3, 0.25, 0.15, 0.3],
    competencies: [
      competency("com-oral", "Se comunica oralmente en su lengua materna"),
      competency("com-lectura", "Lee diversos tipos de textos escritos en su lengua materna"),
      competency("com-escritura", "Escribe diversos tipos de textos en su lengua materna"),
      competency("com-arte", "Crea proyectos desde los lenguajes artísticos"),
    ],
  },
  {
    id: "matematica",
    name: "Matemática",
    weights: [0.6, 0.4],
    competencies: [
      competency("mat-cantidad", "Resuelve problemas de cantidad"),
      competency("mat-forma", "Resuelve problemas de forma, movimiento y localización"),
    ],
  },
  {
    id: "ciencia-tecnologia",
    name: "Ciencia y Tecnología",
    weights: [0.55, 0.45],
    competencies: [
      competency("cyt-indaga", "Indaga mediante métodos científicos para construir sus conocimientos"),
      competency("cyt-explica", "Explica el mundo físico basándose en conocimientos sobre los seres vivos, materia y energía, biodiversidad, Tierra y universo"),
    ],
  },
];

export const PRIMARIA_AREAS: AreaDefinition[] = [
  {
    id: "personal-social",
    name: "Personal Social",
    weights: [0.2, 0.2, 0.2, 0.2, 0.2],
    competencies: [
      competency("ps-identidad", "Construye su identidad"),
      competency("ps-convive", "Convive y participa democráticamente en la búsqueda del bien común"),
      competency("ps-historia", "Construye interpretaciones históricas"),
      competency("ps-ambiente", "Gestiona responsablemente el espacio y el ambiente"),
      competency("ps-economia", "Gestiona responsablemente los recursos económicos"),
    ],
  },
  {
    id: "educacion-fisica",
    name: "Educación Física",
    weights: [0.4, 0.3, 0.3],
    competencies: [
      competency("ef-motricidad", "Se desenvuelve de manera autónoma a través de su motricidad"),
      competency("ef-saludable", "Asume una vida saludable"),
      competency("ef-sociomotrices", "Interactúa a través de sus habilidades sociomotrices"),
    ],
  },
  {
    id: "arte-cultura",
    name: "Arte y Cultura",
    weights: [0.4, 0.6],
    competencies: [
      competency("arte-aprecia", "Aprecia de manera crítica manifestaciones artístico-culturales"),
      competency("arte-crea", "Crea proyectos desde los lenguajes artísticos"),
    ],
  },
  {
    id: "comunicacion",
    name: "Comunicación",
    weights: [0.3, 0.4, 0.3],
    competencies: [
      competency("com-oral", "Se comunica oralmente en su lengua materna"),
      competency("com-lectura", "Lee diversos tipos de textos escritos en su lengua materna"),
      competency("com-escritura", "Escribe diversos tipos de textos en su lengua materna"),
    ],
  },
  {
    id: "ingles",
    name: "Inglés",
    weights: [0.4, 0.3, 0.3],
    competencies: [
      competency("ing-oral", "Se comunica oralmente en inglés como lengua extranjera"),
      competency("ing-lectura", "Lee diversos tipos de textos escritos en inglés como lengua extranjera"),
      competency("ing-escritura", "Escribe diversos tipos de textos en inglés como lengua extranjera"),
    ],
  },
  {
    id: "matematica",
    name: "Matemática",
    weights: [0.3, 0.25, 0.2, 0.25],
    competencies: [
      competency("mat-cantidad", "Resuelve problemas de cantidad"),
      competency("mat-regularidad", "Resuelve problemas de regularidad, equivalencia y cambio"),
      competency("mat-datos", "Resuelve problemas de gestión de datos e incertidumbre"),
      competency("mat-forma", "Resuelve problemas de forma, movimiento y localización"),
    ],
  },
  {
    id: "ciencia-tecnologia",
    name: "Ciencia y Tecnología",
    weights: [0.4, 0.3, 0.3],
    competencies: [
      competency("cyt-indaga", "Indaga mediante métodos científicos para construir sus conocimientos"),
      competency("cyt-explica", "Explica el mundo físico basándose en conocimientos sobre los seres vivos, materia y energía, biodiversidad, Tierra y universo"),
      competency("cyt-disena", "Diseña y construye soluciones tecnológicas para resolver problemas de su entorno"),
    ],
  },
];

/** Competencias transversales: se evalúan de forma transversal, no como área. */
export const TRANSVERSAL_COMPETENCIES = [
  "Se desenvuelve en los entornos virtuales generados por las TIC",
  "Gestiona su aprendizaje de manera autónoma",
] as const;

export const GRADE_SCALE: Record<
  CompetencyLevel,
  { label: string; description: string; numeric: number }
> = {
  AD: { label: "Logro destacado", description: "Evidencia un nivel superior a lo esperado.", numeric: 4 },
  A: { label: "Logro esperado", description: "Evidencia el nivel esperado para el grado.", numeric: 3 },
  B: { label: "En proceso", description: "Está próximo a lograr el nivel esperado.", numeric: 2 },
  C: { label: "En inicio", description: "Muestra avances mínimos respecto de lo esperado.", numeric: 1 },
};

export const GRADE_ORDER: CompetencyLevel[] = ["AD", "A", "B", "C"];

export function computeFinalGrade(
  grades: { grade: CompetencyLevel; weight: number }[],
): CompetencyLevel | null {
  const valid = grades.filter((item) => item.weight > 0);
  if (!valid.length) return null;

  const totalWeight = valid.reduce((sum, item) => sum + item.weight, 0);
  if (totalWeight <= 0) return null;

  const score =
    valid.reduce((sum, item) => sum + GRADE_SCALE[item.grade].numeric * item.weight, 0) /
    totalWeight;

  if (score >= 3.5) return "AD";
  if (score >= 2.5) return "A";
  if (score >= 1.5) return "B";
  return "C";
}
