import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

export function FormField({
  label,
  htmlFor,
  hint,
  error,
  children,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="grid gap-1.5 text-sm font-medium text-text"
    >
      <span>{label}</span>
      {children}
      {error ? (
        <span className="text-xs font-normal text-danger" role="alert">
          {error}
        </span>
      ) : hint ? (
        <span className="text-xs font-normal text-text-muted">{hint}</span>
      ) : null}
    </label>
  );
}

export function TextInput({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      className={cn(
        "min-h-11 rounded-xl border border-border bg-surface px-3 text-sm font-normal outline-none placeholder:text-text-muted focus:border-action disabled:cursor-not-allowed disabled:bg-surface-subtle",
        className,
      )}
      {...props}
    />
  );
}

export function TextArea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(
        "min-h-28 rounded-xl border border-border bg-surface px-3 py-2.5 text-sm font-normal outline-none placeholder:text-text-muted focus:border-action",
        className,
      )}
      {...props}
    />
  );
}

export function SelectInput({ className, ...props }: ComponentProps<"select">) {
  return (
    <select
      className={cn(
        "min-h-11 rounded-xl border border-border bg-surface px-3 text-sm font-normal outline-none focus:border-action",
        className,
      )}
      {...props}
    />
  );
}
