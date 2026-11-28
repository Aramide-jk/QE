import { Info } from "lucide-react";

export function DemoNotice({ children }: { children?: React.ReactNode }) {
  return (
    <div
      className="flex gap-3 rounded-card border border-border bg-info-soft p-4 text-sm text-info"
      role="status"
    >
      <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <p>
        {children ??
          "Frontend preview only. No real order, payment, message, assignment or refund is created."}
      </p>
    </div>
  );
}
