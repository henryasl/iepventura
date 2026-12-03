import { selectChildAction } from "@/app/intranet/actions/auth";
import type { Student } from "@/types/intranet";

export function StudentSwitch({
  student,
  next,
  label,
  className,
}: {
  student: Student;
  next: string;
  label: string;
  className?: string;
}) {
  return (
    <form action={selectChildAction} className={className}>
      <input type="hidden" name="studentId" value={student.id} />
      <input type="hidden" name="_next" value={next} />
      <button
        type="submit"
        className="inline-flex min-h-10 items-center justify-center rounded-full bg-ventura-purple px-4 py-2 text-sm font-bold text-white hover:bg-ventura-light"
      >
        {label}
      </button>
    </form>
  );
}
