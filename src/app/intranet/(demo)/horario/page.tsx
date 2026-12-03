import { getActiveStudent } from "@/lib/intranet/active-student";
import { DEMO_SCHEDULES } from "@/data/demo";
import { PageHeader } from "@/components/intranet/page-header";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = { title: "Horario" };

const DAYS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"] as const;

export default async function SchedulePage() {
  const student = await getActiveStudent();
  const slots = DEMO_SCHEDULES[student.id] ?? [];
  const times = [...new Set(slots.map((slot) => `${slot.start}-${slot.end}`))];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Horario semanal"
        description={`${student.fullName} · ${student.level} · ${student.grade} “${student.section}” · Año 2027`}
      />

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="min-w-[760px] w-full table-fixed border-collapse text-sm">
          <caption className="sr-only">Horario semanal de clases</caption>
          <thead>
            <tr className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <th scope="col" className="w-24 px-3 py-3 font-bold">Hora</th>
              {DAYS.map((day) => (
                <th key={day} scope="col" className="px-3 py-3 font-bold">{day}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {times.map((time) => {
              const [start, end] = time.split("-");
              return (
                <tr key={time} className="border-t border-slate-100">
                  <th scope="row" className="px-3 py-2 text-left text-xs font-bold text-slate-500">
                    {start}
                    <br />
                    {end}
                  </th>
                  {DAYS.map((day) => {
                    const slot = slots.find(
                      (item) => item.day === day && item.start === start && item.end === end,
                    );
                    if (!slot) {
                      return <td key={day} className="px-2 py-2" />;
                    }
                    if (slot.kind !== "class") {
                      return (
                        <td key={day} className="px-2 py-2">
                          <div className="rounded-lg bg-amber-50 px-2 py-2 text-center text-xs font-bold text-amber-800">
                            {slot.course}
                          </div>
                        </td>
                      );
                    }
                    return (
                      <td key={day} className="px-2 py-2 align-top">
                        <div
                          className={cn(
                            "rounded-lg border border-slate-200 bg-white px-2 py-2",
                            slot.course.includes("Educación Física") && "border-emerald-200 bg-emerald-50/40",
                          )}
                        >
                          <p className="text-xs font-bold text-slate-800">{slot.course}</p>
                          <p className="mt-0.5 text-[10px] text-slate-500">{slot.teacher}</p>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-slate-500">
        Horario de demostración. Los talleres extracurriculares se coordinan por separado.
      </p>
    </div>
  );
}
