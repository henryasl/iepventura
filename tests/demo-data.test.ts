import { describe, expect, it } from "vitest";
import { DEMO_STUDENTS, DEMO_COURSES, DEMO_OBSERVATIONS, DEMO_RESOURCES } from "@/data/demo";

describe("familia demo", () => {
  it("tiene dos hijos ficticios: Inicial 5 y Primaria 3ro", () => {
    expect(DEMO_STUDENTS).toHaveLength(2);
    expect(DEMO_STUDENTS[0].level).toBe("Inicial");
    expect(DEMO_STUDENTS[0].grade).toBe("5 años");
    expect(DEMO_STUDENTS[1].level).toBe("Primaria");
    expect(DEMO_STUDENTS[1].grade).toBe("3er Grado");
  });

  it("no usa los nombres de ejemplo de la web pública", () => {
    const forbidden = ["Maria Lopez", "Carlos Ruiz", "Elena Gomez", "Juan Perez"];
    for (const student of DEMO_STUDENTS) {
      expect(forbidden).not.toContain(student.tutor);
    }
  });
});

describe("cursos e bimestres", () => {
  it("tiene áreas CNEB y talleres separados", () => {
    const courses = DEMO_COURSES.filter((course) => course.studentId === DEMO_STUDENTS[1].id);
    const areas = courses.filter((course) => course.kind === "area");
    const workshops = courses.filter((course) => course.kind === "workshop");
    expect(areas.map((course) => course.name)).toEqual(
      expect.arrayContaining(["Comunicación", "Matemática", "Ciencia y Tecnología", "Inglés"]),
    );
    expect(workshops.map((course) => course.name)).toContain("Taller de Robótica");
  });

  it("cierra B1 y B2, deja B3 en curso y B4 pendiente", () => {
    const course = DEMO_COURSES.find(
      (item) => item.studentId === DEMO_STUDENTS[1].id && item.name === "Matemática",
    );
    expect(course?.bimesters.map((bimester) => bimester.status)).toEqual([
      "closed",
      "closed",
      "in_progress",
      "pending",
    ]);
    expect(course?.bimesters[0].finalGrade).toBeDefined();
    expect(course?.bimesters[1].finalGrade).toBeDefined();
    expect(course?.bimesters[2].finalGrade).toBeUndefined();
  });
});

describe("observaciones y recursos", () => {
  it("tiene observaciones para los dos hijos", () => {
    expect(DEMO_OBSERVATIONS[DEMO_STUDENTS[0].id].length).toBe(4);
    expect(DEMO_OBSERVATIONS[DEMO_STUDENTS[1].id].length).toBe(4);
  });

  it("solo usa URLs https verificadas o deja el enlace pendiente", () => {
    for (const resource of DEMO_RESOURCES) {
      if (resource.status === "ok") {
        expect(resource.url).toMatch(/^https:\/\//);
      } else {
        expect(resource.url).toBeNull();
        expect(resource.title.length).toBeGreaterThan(0);
      }
    }
  });
});
