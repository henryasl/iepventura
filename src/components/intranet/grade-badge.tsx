import type { CompetencyLevel } from "@/types/intranet";
import { GRADE_SCALE } from "@/data/demo/curriculum";
import { cn } from "@/lib/utils";

const styles: Record<CompetencyLevel, string> = {
  AD: "bg-purple-100 text-ventura-purple border-purple-200",
  A: "bg-emerald-50 text-emerald-800 border-emerald-200",
  B: "bg-amber-50 text-amber-800 border-amber-200",
  C: "bg-red-50 text-red-800 border-red-200",
};

export function GradeBadge({
  grade,
  size = "md",
}: {
  grade: CompetencyLevel;
  size?: "sm" | "md" | "lg";
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-lg border font-extrabold",
        styles[grade],
        size === "sm" && "size-7 text-xs",
        size === "md" && "size-9 text-sm",
        size === "lg" && "size-12 text-xl",
      )}
      title={`${grade}: ${GRADE_SCALE[grade].label}`}
    >
      {grade}
      <span className="sr-only"> — {GRADE_SCALE[grade].label}</span>
    </span>
  );
}
