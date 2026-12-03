import type { ScheduleSlot } from "@/types/intranet";
import { getCoursesForStudent } from "./courses";
import { DEMO_STUDENTS } from "./people";

const DAYS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"] as const;

const PRIMARIA_PLAN: Record<(typeof DAYS)[number], string[]> = {
  Lunes: ["Comunicación", "Matemática", "Ciencia y Tecnología", "Personal Social"],
  Martes: ["Matemática", "Comunicación", "Inglés", "Arte y Cultura"],
  Miércoles: ["Ciencia y Tecnología", "Personal Social", "Matemática", "Educación Física"],
  Jueves: ["Comunicación", "Inglés", "Matemática", "Ciencia y Tecnología"],
  Viernes: ["Personal Social", "Arte y Cultura", "Educación Física", "Comunicación"],
};

const INICIAL_PLAN: Record<(typeof DAYS)[number], string[]> = {
  Lunes: ["Comunicación", "Matemática", "Personal Social", "Psicomotriz"],
  Martes: ["Matemática", "Comunicación", "Ciencia y Tecnología", "Psicomotriz"],
  Miércoles: ["Comunicación", "Ciencia y Tecnología", "Matemática", "Personal Social"],
  Jueves: ["Personal Social", "Comunicación", "Matemática", "Psicomotriz"],
  Viernes: ["Ciencia y Tecnología", "Comunicación", "Personal Social", "Psicomotriz"],
};

const PRIMARIA_TIMES = [
  { start: "07:30", end: "08:50", kind: "class" as const },
  { start: "08:50", end: "10:10", kind: "class" as const },
  { start: "10:10", end: "10:40", kind: "break" as const },
  { start: "10:40", end: "12:00", kind: "class" as const },
  { start: "12:00", end: "12:45", kind: "lunch" as const },
  { start: "12:45", end: "14:30", kind: "class" as const },
];

const INICIAL_TIMES = [
  { start: "08:00", end: "09:20", kind: "class" as const },
  { start: "09:20", end: "10:40", kind: "class" as const },
  { start: "10:40", end: "11:10", kind: "break" as const },
  { start: "11:10", end: "12:30", kind: "class" as const },
  { start: "12:30", end: "13:15", kind: "lunch" as const },
  { start: "13:15", end: "14:00", kind: "class" as const },
];

function buildSchedule(studentId: string): ScheduleSlot[] {
  const student = DEMO_STUDENTS.find((item) => item.id === studentId);
  if (!student) return [];

  const courses = getCoursesForStudent(studentId);
  const plan = student.level === "Inicial" ? INICIAL_PLAN : PRIMARIA_PLAN;
  const times = student.level === "Inicial" ? INICIAL_TIMES : PRIMARIA_TIMES;
  const slots: ScheduleSlot[] = [];

  for (const day of DAYS) {
    const classNames = plan[day];
    let classIndex = 0;

    for (const time of times) {
      if (time.kind === "break") {
        slots.push({ day, start: time.start, end: time.end, course: "Recreo", teacher: "", kind: "break" });
        continue;
      }
      if (time.kind === "lunch") {
        slots.push({ day, start: time.start, end: time.end, course: "Almuerzo", teacher: "", kind: "lunch" });
        continue;
      }

      const courseName = classNames[classIndex] ?? "";
      classIndex += 1;
      const course = courses.find((item) => item.name === courseName);
      slots.push({
        day,
        start: time.start,
        end: time.end,
        course: courseName,
        teacher: course?.teacher ?? "",
        kind: "class",
      });
    }
  }

  return slots;
}

export const DEMO_SCHEDULES: Record<string, ScheduleSlot[]> = Object.fromEntries(
  DEMO_STUDENTS.map((student) => [student.id, buildSchedule(student.id)]),
);
