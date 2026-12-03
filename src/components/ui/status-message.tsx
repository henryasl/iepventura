import { AlertCircle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function StatusMessage({
  tone,
  children,
  className,
}: {
  tone: "success" | "error" | "info";
  children: React.ReactNode;
  className?: string;
}) {
  const isError = tone === "error";
  return (
    <p
      role={isError ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2 rounded-2xl border px-4 py-3 text-sm font-semibold",
        isError
          ? "border-red-200 bg-red-50 text-red-800"
          : tone === "success"
            ? "border-emerald-200 bg-emerald-50 text-emerald-800"
            : "border-ventura-border bg-white text-ventura-purple",
        className,
      )}
    >
      {isError ? (
        <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
      ) : (
        <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0" />
      )}
      <span>{children}</span>
    </p>
  );
}
