"use client";

import React, { useState } from "react";
import { AlertTriangle, ShieldAlert } from "lucide-react";
import { AdminModal } from "./admin-modal";
import { Button } from "@/components/ui/button";

interface AdminConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  tone?: "danger" | "warning" | "action";
  requireReason?: boolean;
  reasonPlaceholder?: string;
}

export function AdminConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirm action",
  tone = "action",
  requireReason = true,
  reasonPlaceholder = "Provide an operational justification for the audit trail...",
}: AdminConfirmDialogProps) {
  const [reason, setReason] = useState("");

  const handleConfirm = () => {
    if (requireReason && !reason.trim()) return;
    onConfirm(reason.trim());
    setReason("");
    onClose();
  };

  const isConfirmDisabled = requireReason && !reason.trim();

  return (
    <AdminModal
      isOpen={isOpen}
      onClose={() => {
        setReason("");
        onClose();
      }}
      title={title}
      size="md"
      footer={
        <>
          <Button
            variant="secondary"
            onClick={() => {
              setReason("");
              onClose();
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={isConfirmDisabled}
            className={
              tone === "danger"
                ? "bg-danger hover:bg-danger/90 text-white"
                : tone === "warning"
                  ? "bg-warning hover:bg-warning/90 text-white"
                  : ""
            }
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-xl border border-border bg-surface-subtle p-3.5 text-xs text-text-muted">
          <ShieldAlert className="mt-0.5 size-4 shrink-0 text-action" />
          <div>
            <p className="font-medium text-text">Audit Invariant Enforced</p>
            <p className="mt-0.5">
              This action will be permanently recorded in the immutable administrative audit log with your actor ID, timestamp, and justification.
            </p>
          </div>
        </div>

        <p className="text-sm text-text-muted leading-relaxed">{description}</p>

        {requireReason && (
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-text">
              Operational Justification <span className="text-danger">*</span>
            </label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={reasonPlaceholder}
              className="w-full rounded-lg border border-border bg-surface p-2.5 text-xs text-text placeholder:text-text-muted/60 focus:border-action focus:outline-none focus:ring-1 focus:ring-action"
            />
            {isConfirmDisabled && (
              <p className="text-[11px] text-danger">A reason code or note is required to proceed.</p>
            )}
          </div>
        )}
      </div>
    </AdminModal>
  );
}
