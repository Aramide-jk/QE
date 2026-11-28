import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function SegmentedTabs({
  children,
  label,
  className,
}: {
  children: ReactNode;
  label: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex max-w-full gap-1 overflow-x-auto rounded-xl border border-border bg-surface p-1",
        className,
      )}
      role="group"
      aria-label={label}
    >
      {children}
    </div>
  );
}

export function SegmentedTab({
  active,
  children,
  onClick,
  compact = false,
}: {
  active: boolean;
  children: ReactNode;
  onClick: () => void;
  compact?: boolean;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        compact
          ? "min-h-9 shrink-0 rounded-lg px-3 text-[13px] font-medium lg:min-h-10 lg:px-4 lg:text-sm"
          : "min-h-10 shrink-0 rounded-lg px-4 text-sm font-medium",
        active
          ? "bg-surface-brand-soft text-action"
          : "text-text-muted hover:bg-surface-subtle hover:text-text",
      )}
    >
      {children}
    </button>
  );
}
