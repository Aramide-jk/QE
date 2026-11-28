import { cn } from "@/lib/cn";
export function StatusPill({
  children,
  tone = "success",
}: {
  children: React.ReactNode;
  tone?: "success" | "warning" | "info" | "neutral";
}) {
  const tones = {
    success: "bg-success-soft text-success",
    warning: "bg-warning-soft text-warning",
    info: "bg-info-soft text-info",
    neutral: "bg-surface-subtle text-text-muted",
  };
  return (
    <span
      className={cn(
        "inline-flex min-h-6 items-center rounded-full px-2.5 text-xs font-medium",
        tones[tone],
      )}
    >
      {children}
    </span>
  );
}
