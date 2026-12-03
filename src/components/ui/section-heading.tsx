import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  tone?: "light" | "dark";
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  tone = "light",
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "max-w-2xl",
        align === "center" ? "mx-auto text-center" : "text-left",
        className,
      )}
    >
      {eyebrow ? (
        <span
          className={cn(
            "mb-3 inline-block rounded-full px-4 py-1 text-xs font-extrabold uppercase tracking-[0.18em]",
            tone === "dark"
              ? "bg-white/10 text-ventura-yellow"
              : "bg-ventura-yellow/20 text-ventura-purple",
          )}
        >
          {eyebrow}
        </span>
      ) : null}
      <h2
        className={cn(
          "text-3xl font-extrabold tracking-tight sm:text-4xl",
          tone === "dark" ? "text-white" : "text-ventura-purple",
        )}
      >
        {title}
      </h2>
      <span
        className={cn(
          "mt-4 block h-1 w-20 rounded-full bg-ventura-yellow",
          align === "center" && "mx-auto",
        )}
      />
      {description ? (
        <p
          className={cn(
            "mt-5 text-base leading-relaxed",
            tone === "dark" ? "text-purple-100" : "text-slate-600",
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
