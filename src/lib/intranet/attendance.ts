import type { AttendanceRecord, AttendanceStatus } from "@/types/intranet";
import { BIMESTER_RANGES } from "@/data/demo/attendance";

export interface AttendanceCounts {
  total: number;
  present: number;
  absent: number;
  late: number;
  excused: number;
  rate: number;
}

export function countAttendance(records: AttendanceRecord[]): AttendanceCounts {
  const counts = {
    total: records.length,
    present: 0,
    absent: 0,
    late: 0,
    excused: 0,
  };

  for (const record of records) {
    counts[record.status] += 1;
  }

  const attended = counts.present + counts.late;
  return {
    ...counts,
    rate: counts.total ? Math.round((attended / counts.total) * 100) : 0,
  };
}

export function monthKey(date: string): string {
  return date.slice(0, 7);
}

export function monthLabel(key: string): string {
  const [year, month] = key.split("-").map(Number);
  return new Intl.DateTimeFormat("es-PE", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(year, month - 1, 1)),
  );
}

export function availableMonths(records: AttendanceRecord[]): string[] {
  return [...new Set(records.map((record) => monthKey(record.date)))].sort();
}

export function filterByMonth(records: AttendanceRecord[], key: string): AttendanceRecord[] {
  return records.filter((record) => monthKey(record.date) === key);
}

export function groupByMonth(records: AttendanceRecord[]) {
  return availableMonths(records).map((key) => ({
    key,
    label: monthLabel(key),
    counts: countAttendance(filterByMonth(records, key)),
  }));
}

export function groupByBimester(records: AttendanceRecord[]) {
  return BIMESTER_RANGES.filter((range) => range.id <= 3).map((range) => {
    const filtered = records.filter((record) => record.date >= range.start && record.date <= range.end);
    return {
      ...range,
      counts: countAttendance(filtered),
    };
  });
}

export interface CalendarDay {
  date: string;
  day: number;
  status: AttendanceStatus | "none";
  note?: string;
}

/** Matriz semanal (lunes a domingo) para el calendario del mes. */
export function buildMonthCalendar(records: AttendanceRecord[], key: string): (CalendarDay | null)[][] {
  const [year, month] = key.split("-").map(Number);
  const first = new Date(Date.UTC(year, month - 1, 1));
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const mondayOffset = (first.getUTCDay() + 6) % 7;
  const byDate = new Map(records.map((record) => [record.date, record]));

  const cells: (CalendarDay | null)[] = Array.from({ length: mondayOffset }, () => null);

  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = `${key}-${String(day).padStart(2, "0")}`;
    const record = byDate.get(date);
    cells.push({
      date,
      day,
      status: record?.status ?? "none",
      note: record?.note,
    });
  }

  while (cells.length % 7 !== 0) cells.push(null);

  const weeks: (CalendarDay | null)[][] = [];
  for (let index = 0; index < cells.length; index += 7) {
    weeks.push(cells.slice(index, index + 7));
  }

  return weeks;
}

export const ATTENDANCE_LABELS: Record<AttendanceStatus, string> = {
  present: "Asistió",
  absent: "Faltó",
  late: "Tardanza",
  excused: "Falta justificada",
};
