import type {
  Bimester,
  BimesterStatus,
  CompetencyLevel,
  Course,
} from "@/types/intranet";
import {
  INICIAL_AREAS,
  PRIMARIA_AREAS,
  computeFinalGrade,
  type AreaDefinition,
} from "./curriculum";
import { DEMO_STUDENTS, DEMO_TEACHERS, DEMO_WORKSHOPS, DEMO_YEAR } from "./people";

const PATTERNS: CompetencyLevel[][] = [
  ["AD", "A", "A", "A", "A"],
  ["A", "A", "AD", "A", "A"],
  ["A", "B", "A", "A", "AD"],
  ["AD", "A", "B", "A", "A"],
  ["A", "AD", "A", "B", "A"],
  ["A", "A", "A", "AD", "B"],
];

const COMMENTS: Record<CompetencyLevel, string> = {
  AD: "Demuestra dominio y aplica lo aprendido en nuevas situaciones.",
  A: "Alcanza el nivel esperado para el grado.",
  B: "Está en proceso; requiere acompañamiento puntual.",
  C: "Muestra avances iniciales; se recomienda refuerzo.",
};

const OBSERVATIONS: Record<number, string> = {
  1: "Se adaptó al grupo, participa con entusiasmo y cumple con sus responsabilidades.",
  2: "Consolidó hábitos de trabajo y mejora su expresión oral. Continúa practicando la lectura diaria.",
  3: "Muestra avances sostenidos; se sugiere acompañar la organización de sus materiales.",
  4: "",
};

function gradeFor(courseIndex: number, competencyIndex: number, bimester: number): CompetencyLevel {
  const pattern = PATTERNS[(courseIndex + competencyIndex + bimester) % PATTERNS.length];
  return pattern[competencyIndex % pattern.length];
}

function buildBimesters(area: AreaDefinition, courseIndex: number): Bimester[] {
  return [1, 2, 3, 4].map((number) => {
    const id = number as 1 | 2 | 3 | 4;
    const status: BimesterStatus =
      id <= 2 ? "closed" : id === 3 ? "in_progress" : "pending";

    if (id === 4) {
      return {
        id,
        label: "Bimestre IV",
        status,
        competencies: [],
      };
    }

    const included =
      id === 3
        ? area.competencies.slice(0, Math.max(1, Math.ceil(area.competencies.length / 2)))
        : area.competencies;

    const competencies = included.map((competency, index) => {
      const grade = gradeFor(courseIndex, index, id);
      return {
        competencyId: competency.id,
        competency: competency.name,
        grade,
        weight: area.weights[index] ?? 0,
        comment: COMMENTS[grade],
      };
    });

    return {
      id,
      label: `Bimestre ${["I", "II", "III", "IV"][id - 1]}`,
      status,
      competencies,
      finalGrade: id === 3 ? undefined : (computeFinalGrade(competencies) ?? undefined),
      teacherObservation: OBSERVATIONS[id],
    };
  });
}

function workshopCourse(
  studentId: string,
  level: "Inicial" | "Primaria",
  grade: string,
  section: string,
  name: string,
): Course {
  return {
    id: `${studentId}-taller-${name.toLowerCase()}`,
    studentId,
    name: `Taller de ${name}`,
    area: "Taller",
    teacher: DEMO_TEACHERS[name.toLowerCase()] ?? "Docente de taller",
    level,
    grade,
    section,
    period: String(DEMO_YEAR),
    kind: "workshop",
    bimesters: [1, 2, 3, 4].map((number) => ({
      id: number as 1 | 2 | 3 | 4,
      label: `Bimestre ${["I", "II", "III", "IV"][number - 1]}`,
      status: number <= 2 ? "closed" : number === 3 ? "in_progress" : "pending",
      competencies: [],
      teacherObservation:
        number === 1
          ? "Participa con entusiasmo y colabora con sus compañeros."
          : number === 2
            ? "Cumple con los materiales y muestra creatividad."
            : number === 3
              ? "En curso."
              : undefined,
    })),
  };
}

function buildCoursesForStudent(studentIndex: number): Course[] {
  const student = DEMO_STUDENTS[studentIndex];
  const areas = student.level === "Inicial" ? INICIAL_AREAS : PRIMARIA_AREAS;

  const areaCourses: Course[] = areas.map((area, index) => ({
    id: `${student.id}-${area.id}`,
    studentId: student.id,
    name: area.name,
    area: area.name,
    teacher: DEMO_TEACHERS[area.id] ?? student.tutor,
    level: student.level,
    grade: student.grade,
    section: student.section,
    period: String(DEMO_YEAR),
    kind: "area",
    bimesters: buildBimesters(area, index + studentIndex),
  }));

  const workshops = DEMO_WORKSHOPS[student.level].map((name) =>
    workshopCourse(
      student.id,
      student.level,
      student.grade,
      student.section,
      name,
    ),
  );

  return [...areaCourses, ...workshops];
}

export const DEMO_COURSES: Course[] = DEMO_STUDENTS.flatMap((_, index) =>
  buildCoursesForStudent(index),
);

export function getCoursesForStudent(studentId: string): Course[] {
  return DEMO_COURSES.filter((course) => course.studentId === studentId);
}

export function getCourse(studentId: string, courseId: string): Course | undefined {
  return DEMO_COURSES.find(
    (course) => course.studentId === studentId && course.id === courseId,
  );
}