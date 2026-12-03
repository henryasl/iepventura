import { describe, expect, it } from "vitest";
import { DEMO_ATTENDANCE } from "@/data/demo/attendance";
import {
  buildMonthCalendar,
  countAttendance,
  groupByBimester,
  groupByMonth,
} from "@/lib/intranet/attendance";

describe("asistencia demo", () => {
  it("calcula el resumen y la tasa", () => {
    const counts = countAttendance([
      { date: "2027-03-01", status: "present" },
      { date: "2027-03-02", status: "late" },
      { date: "2027-03-03", status: "absent" },
      { date: "2027-03-04", status: "excused" },
    ]);
    expect(counts.total).toBe(4);
    expect(counts.rate).toBe(50);
    expect(counts.absent).toBe(1);
  });

  it("genera un calendario semanal completo para agosto 2027", () => {
    const weeks = buildMonthCalendar(DEMO_ATTENDANCE["student-demo-002"], "2027-08");
    expect(weeks).toHaveLength(6);
    expect(weeks[0]).toHaveLength(7);
    expect(weeks.flat().filter(Boolean).length).toBe(31);
    expect(weeks[0][6]?.day).toBe(1);
  });

  it("agrupa por mes y bimestre", () => {
    const records = DEMO_ATTENDANCE["student-demo-001"];
    expect(groupByMonth(records).length).toBeGreaterThanOrEqual(5);
    const bimesters = groupByBimester(records);
    expect(bimesters.map((item) => item.id)).toEqual([1, 2, 3]);
    expect(bimesters.every((item) => item.counts.total > 0)).toBe(true);
  });

  it("incluye ausencias y tardanzas en los datos ficticios", () => {
    const statuses = new Set(DEMO_ATTENDANCE["student-demo-002"].map((item) => item.status));
    expect(statuses.has("absent")).toBe(true);
    expect(statuses.has("late")).toBe(true);
  });
});
