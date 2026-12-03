import { describe, expect, it } from "vitest";
import { computeFinalGrade, GRADE_SCALE } from "@/data/demo/curriculum";

describe("escala literal CNEB", () => {
  it("define AD, A, B y C sin notas vigesimales", () => {
    expect(Object.keys(GRADE_SCALE)).toEqual(["AD", "A", "B", "C"]);
    expect(Object.values(GRADE_SCALE).every((item) => item.numeric <= 4)).toBe(true);
  });
});

describe("nota final configurable", () => {
  it("respeta pesos distintos de los iguales", () => {
    const weighted = computeFinalGrade([
      { grade: "AD", weight: 0.8 },
      { grade: "B", weight: 0.2 },
    ]);
    expect(weighted).toBe("AD");

    const equal = computeFinalGrade([
      { grade: "AD", weight: 0.5 },
      { grade: "B", weight: 0.5 },
    ]);
    expect(equal).toBe("A");
  });

  it("devuelve null sin calificaciones", () => {
    expect(computeFinalGrade([])).toBeNull();
  });
});