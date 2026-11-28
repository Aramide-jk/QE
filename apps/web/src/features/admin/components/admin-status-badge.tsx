import React from "react";

export type StatusTone =
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "neutral"
  | "brand";

interface AdminStatusBadgeProps {
  children: React.ReactNode;
  tone?: StatusTone;
  dot?: boolean;
  className?: string;
}

const toneStyles: Record<StatusTone, { badge: string; dot: string }> = {
  success: {
    badge: "bg-success-soft text-success border-success/20",
    dot: "bg-success",
  },
  warning: {
    badge: "bg-warning-soft text-warning border-warning/25",
    dot: "bg-warning",
  },
  danger: {
    badge: "bg-danger-soft text-danger border-danger/25",
    dot: "bg-danger",
  },
  info: {
    badge: "bg-info-soft text-info border-info/20",
    dot: "bg-info",
  },
  neutral: {
    badge: "bg-surface-subtle text-text-muted border-border",
    dot: "bg-text-muted",
  },
  brand: {
    badge: "bg-surface-brand-soft text-action border-action/20",
    dot: "bg-action",
  },
};

export function AdminStatusBadge({
  children,
  tone = "neutral",
  dot = true,
  className = "",
}: AdminStatusBadgeProps) {
  const styles = toneStyles[tone];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-tight ${styles.badge} ${className}`}
    >
      {dot && <span className={`size-1.5 rounded-full ${styles.dot}`} />}
      {children}
    </span>
  );
}
