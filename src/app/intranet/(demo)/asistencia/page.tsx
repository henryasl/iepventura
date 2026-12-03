import Link from "next/link";
import { CalendarCheck, CalendarX, Clock, Percent } from "lucide-react";
import { getActiveStudent } from "@/lib/intranet/active-student";
import { DEMO_ATTENDANCE, BIMESTER_RANGES } from "@/data/demo";
import {
  ATTENDANCE_LABELS,
  availableMonths,
  buildMonthCalendar,
  countAttendance,
  filterByMonth,
  groupByBimester,
  monthLabel,
} from "@/lib/intranet/attendance";
import { PageHeader } from "@/components/intranet/page-header";
import { StatCard } from "@/components/intranet/stat-card";
import { cn, formatDateEs } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = { title: "Asistencia" };

const statusStyles: Record<string, string> = {
  present: "bg-emerald-50 text-emerald-800 border-emerald-200",
  absent: "bg-red-50 text-red-800 border-red-200",
  late: "bg-amber-50 text-amber-800 border-amber-200",
  excused: "bg-sky-50 text-sky-800 border-sky-200",
  none: "bg-slate-50 text-slate-300 border-transparent",
};

export default async function AttendancePage({
  searchParams,
}: {
  searchParams: Promise<{ mes?: string }>;
}) {
  const student = await getActiveStudent();
  const records = DEMO_ATTENDANCE[student.id] ?? [];
  const months = availableMonths(records);
  const params = await searchParams;
  const requested = params.mes;
  const selectedMonth =
    requested && months.includes(requested) ? requested : months[months.length - 1];

  const monthRecords = filterByMonth(records, selectedMonth);
  const counts = countAttendance(monthRecords);
  const calendar = buildMonthCalendar(records, selectedMonth);
  const monthIndex = months.indexOf(selectedMonth);
  const previous = months[monthIndex - 1];
  const next = months[monthIndex + 1];
  const incidents = monthRecords.filter((record) => record.status !== "present");
  const bimesters = groupByBimester(records);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Asistencia"
        description={`Registro de ${student.fullName} · ${student.grade} “${student.section}”`}
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Asistencia" value={`${counts.rate}%`} detail={monthLabel(selectedMonth)} icon={Percent} tone="green" />
        <StatCard label="Días registrados" value={counts.total} detail="Días con clase" icon={CalendarCheck} />
        <StatCard label="Faltas" value={counts.absent} detail="No justificadas" icon={CalendarX} tone="red" />
        <StatCard label="Tardanzas" value={counts.late} detail="Ingresos tarde" icon={Clock} tone="amber" />
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-heading text-lg font-bold capitalize text-slate-800">
            {monthLabel(selectedMonth)}
          </h2>
          <div className="flex items-center gap-2">
            {previous ? (
              <Link
                href={`?mes=${previous}`}
                className="rounded-full border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700"
              >
                ← {monthLabel(previous)}
              </Link>
            ) : null}
            {next ? (
              <Link
                href={`?mes=${next}`}
                className="rounded-full border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700"
              >
                {monthLabel(next)} →
              </Link>
            ) : null}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[10px] font-bold uppercase text-slate-500 sm:gap-2 sm:text-xs">
          {["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"].map((day) => (
            <div key={day} className="py-1">{day}</div>
          ))}
          {calendar.flat().map((cell, index) =>
            cell ? (
              <div
                key={cell.date}
                className={cn(
                  "flex min-h-16 flex-col items-center justify-center rounded-lg border p-1 sm:min-h-20",
                  statusStyles[cell.status],
                )}
                title={`${formatDateEs(cell.date)}: ${
                  cell.status === "none" ? "Sin clase" : ATTENDANCE_LABELS[cell.status]
                }${cell.note ? ` — ${cell.note}` : ""}`}
              >
                <span className="text-sm font-bold">{cell.day}</span>
                <span className="text-[9px] font-semibold uppercase sm:text-[10px]">
                  {cell.status === "none"
                    ? "—"
                    : cell.status === "present"
                      ? "Asistió"
                      : cell.status === "absent"
                        ? "Faltó"
                        : cell.status === "late"
                          ? "Tarde"
                          : "Justif."}
                </span>
              </div>
            ) : (
              <div key={`empty-${index}`} aria-hidden className="min-h-16 sm:min-h-20" />
            ),
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-600">
          {(["present", "absent", "late", "excused"] as const).map((status) => (
            <span key={status} className="inline-flex items-center gap-1.5">
              <span className={cn("size-3 rounded border", statusStyles[status])} aria-hidden />
              {ATTENDANCE_LABELS[status]}
            </span>
          ))}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="font-heading text-lg font-bold text-slate-800">Resumen por bimestre</h2>
          <div className="mt-3 overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-sm">
              <thead className="text-left text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th scope="col" className="py-2 font-bold">Bimestre</th>
                  <th scope="col" className="py-2 font-bold">Días</th>
                  <th scope="col" className="py-2 font-bold">Asistió</th>
                  <th scope="col" className="py-2 font-bold">Faltas</th>
                  <th scope="col" className="py-2 font-bold">Tardanzas</th>
                  <th scope="col" className="py-2 font-bold">%</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bimesters.map((item) => (
                  <tr key={item.id}>
                    <td className="py-2 font-semibold text-slate-700">{item.label}</td>
                    <td className="py-2 text-slate-600">{item.counts.total}</td>
                    <td className="py-2 text-slate-600">{item.counts.present}</td>
                    <td className="py-2 text-slate-600">{item.counts.absent}</td>
                    <td className="py-2 text-slate-600">{item.counts.late}</td>
                    <td className="py-2 font-bold text-slate-800">{item.counts.rate}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            El Bimestre III está en curso; el resumen se actualiza con los días registrados.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="font-heading text-lg font-bold text-slate-800">
            Ausencias y tardanzas del mes
          </h2>
          {incidents.length ? (
            <ul className="mt-3 divide-y divide-slate-100">
              {incidents.map((record) => (
                <li key={record.date} className="flex items-start justify-between gap-3 py-2.5">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{formatDateEs(record.date)}</p>
                    <p className="text-xs text-slate-500">{record.note ?? "Sin detalle."}</p>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-2 py-1 text-[10px] font-bold uppercase",
                      record.status === "absent" && "bg-red-50 text-red-700",
                      record.status === "late" && "bg-amber-50 text-amber-700",
                      record.status === "excused" && "bg-sky-50 text-sky-700",
                    )}
                  >
                    {ATTENDANCE_LABELS[record.status]}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-slate-600">Sin ausencias ni tardanzas este mes.</p>
          )}
        </div>
      </section>

      <p className="text-xs text-slate-500">
        Año académico 2027 (demostración). Los rangos de bimestres son de referencia:{" "}
        {BIMESTER_RANGES.map((range) => `${range.label} ${range.start}–${range.end}`).join(" · ")}.
      </p>
    </div>
  );
}
