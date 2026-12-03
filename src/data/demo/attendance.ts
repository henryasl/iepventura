import type { AttendanceRecord, AttendanceStatus } from "@/types/intranet";

const HOLIDAYS = new Set([
  "2027-03-26", // Viernes Santo
  "2027-05-01", // Día del Trabajo
  "2027-06-07", // Batalla de Arica y Día de la Bandera
  "2027-06-29", // San Pedro y San Pablo
]);

const EXCEPTIONS: Record<string, Record<string, { status: AttendanceStatus; note?: string }>> = {
  "student-demo-001": {
    "2027-03-17": { status: "absent", note: "Descanso por indicación médica." },
    "2027-04-21": { status: "late", note: "Ingresó 15 minutos después del inicio." },
    "2027-05-12": { status: "excused", note: "Cita médica programada." },
    "2027-06-08": { status: "absent", note: "Inasistencia justificada por la familia." },
    "2027-08-18": { status: "late", note: "Ingresó 10 minutos después del inicio." },
  },
  "student-demo-002": {
    "2027-03-19": { status: "absent", note: "Inasistencia por trámite familiar." },
    "2027-04-26": { status: "late", note: "Ingresó 12 minutos después del inicio." },
    "2027-05-20": { status: "absent", note: "Descanso por malestar." },
    "2027-06-10": { status: "excused", note: "Participó en una actividad deportiva externa." },
    "2027-07-14": { status: "absent", note: "Inasistencia justificada." },
    "2027-08-19": { status: "late", note: "Ingresó 8 minutos después del inicio." },
  },
};

function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function buildRecords(studentId: string): AttendanceRecord[] {
  const records: AttendanceRecord[] = [];
  const start = new Date("2027-03-01T12:00:00Z");
  const end = new Date("2027-08-31T12:00:00Z");
  const vacationStart = "2027-07-24";
  const vacationEnd = "2027-08-08";

  for (const cursor = new Date(start); cursor <= end; cursor.setUTCDate(cursor.getUTCDate() + 1)) {
    const date = isoDate(cursor);
    const weekday = cursor.getUTCDay();
    if (weekday === 0 || weekday === 6) continue;
    if (date >= vacationStart && date <= vacationEnd) continue;
    if (HOLIDAYS.has(date)) continue;

    const exception = EXCEPTIONS[studentId]?.[date];
    records.push({
      date,
      status: exception?.status ?? "present",
      note: exception?.note,
    });
  }

  return records;
}

export const DEMO_ATTENDANCE: Record<string, AttendanceRecord[]> = {
  "student-demo-001": buildRecords("student-demo-001"),
  "student-demo-002": buildRecords("student-demo-002"),
};

export const BIMESTER_RANGES = [
  { id: 1 as const, label: "Bimestre I", start: "2027-03-01", end: "2027-05-14" },
  { id: 2 as const, label: "Bimestre II", start: "2027-05-17", end: "2027-07-23" },
  { id: 3 as const, label: "Bimestre III", start: "2027-08-09", end: "2027-10-15" },
  { id: 4 as const, label: "Bimestre IV", start: "2027-10-18", end: "2027-12-15" },
];
