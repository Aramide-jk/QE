"use client";

import React, { useState } from "react";
import {
  Settings,
  Shield,
  Key,
  Clock,
  History,
  AlertTriangle,
  CheckCircle,
  FileText,
  Sliders,
  ShieldAlert,
  Lock,
} from "lucide-react";
import { useAdmin } from "../admin-context";
import { AdminStatusBadge } from "../components/admin-status-badge";
import { AdminModal } from "../components/admin-modal";

export function SettingsModule() {
  const { auditLogs, notify } = useAdmin();

  const [activeTab, setActiveTab] = useState<
    "general" | "order_rules" | "security" | "audit" | "safety"
  >("general");

  // General Settings State
  const [platformName, setPlatformName] = useState("QuickErrand Campus Marketplace");
  const [supportEmail, setSupportEmail] = useState("support@quickerrand.ng");
  const [maintenanceMode, setMaintenanceMode] = useState(false);

  // Order Rules State
  const [vendorTimeoutMinutes, setVendorTimeoutMinutes] = useState(10);
  const [paymentExpiryMinutes, setPaymentExpiryMinutes] = useState(15);
  const [cancellationGraceMinutes, setCancellationGraceMinutes] = useState(2);

  // Security State
  const [requireMFAForRefunds, setRequireMFAForRefunds] = useState(true);
  const [sessionTimeoutHours, setSessionTimeoutHours] = useState(12);

  const handleSaveSettings = () => {
    notify("System configuration and security policies updated.");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold text-text sm:text-2xl tracking-tight">
          Platform Settings, Security & Governance
        </h1>
        <p className="mt-1 text-xs text-text-muted">
          Global platform parameters, order timeout thresholds, multi-factor security rules, and immutable audit logs.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border overflow-x-auto">
        {[
          { id: "general", label: "General Platform" },
          { id: "order_rules", label: "Order & Dispatch Rules" },
          { id: "security", label: "Security & MFA" },
          { id: "audit", label: `Audit Log (${auditLogs.length} Entries)` },
          { id: "safety", label: "Safety & Prohibited Goods" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`border-b-2 px-3.5 py-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
              activeTab === tab.id
                ? "border-action text-action font-semibold"
                : "border-transparent text-text-muted hover:text-text"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab: General */}
      {activeTab === "general" && (
        <div className="max-w-2xl rounded-card border border-border bg-surface p-6 shadow-sm space-y-4 text-xs">
          <div>
            <h2 className="font-semibold text-sm text-text">Platform Metadata & Support</h2>
            <p className="text-text-muted">Campus identity and operational contact information.</p>
          </div>

          <div className="space-y-3">
            <div>
              <label className="font-medium text-text block">Platform Display Name</label>
              <input
                type="text"
                value={platformName}
                onChange={(e) => setPlatformName(e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-text focus:outline-none"
              />
            </div>

            <div>
              <label className="font-medium text-text block">Official Support Contact Email</label>
              <input
                type="email"
                value={supportEmail}
                onChange={(e) => setSupportEmail(e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-text focus:outline-none"
              />
            </div>

            <div className="pt-2">
              <label className="flex items-center gap-3 rounded-xl border border-border p-3.5 cursor-pointer hover:bg-surface-subtle">
                <input
                  type="checkbox"
                  checked={maintenanceMode}
                  onChange={(e) => setMaintenanceMode(e.target.checked)}
                  className="rounded text-danger focus:ring-danger"
                />
                <div>
                  <span className="font-semibold text-danger block">
                    Enable Campus Emergency Maintenance Mode
                  </span>
                  <span className="text-[11px] text-text-muted">
                    Temporarily pauses student cart creation while preserving active in-transit errand deliveries.
                  </span>
                </div>
              </label>
            </div>
          </div>

          <button
            onClick={handleSaveSettings}
            className="rounded-lg bg-action px-4 py-2 text-xs font-semibold text-white hover:bg-action-hover"
          >
            Save General Settings
          </button>
        </div>
      )}

      {/* Tab: Order Rules */}
      {activeTab === "order_rules" && (
        <div className="max-w-2xl rounded-card border border-border bg-surface p-6 shadow-sm space-y-4 text-xs">
          <div>
            <h2 className="font-semibold text-sm text-text">Order & Matching Thresholds</h2>
            <p className="text-text-muted">Timeout limits for kitchens, payment captures, and cancellation rules.</p>
          </div>

          <div className="space-y-3">
            <div>
              <label className="font-medium text-text block">Vendor Confirmation Timeout (Minutes)</label>
              <input
                type="number"
                value={vendorTimeoutMinutes}
                onChange={(e) => setVendorTimeoutMinutes(Number(e.target.value))}
                className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-text focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-text-muted">
                If kitchen does not confirm within this limit, the request auto-expires and releases student authorization.
              </p>
            </div>

            <div>
              <label className="font-medium text-text block">Buyer Payment Window (Minutes)</label>
              <input
                type="number"
                value={paymentExpiryMinutes}
                onChange={(e) => setPaymentExpiryMinutes(Number(e.target.value))}
                className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-text focus:outline-none"
              />
            </div>

            <div>
              <label className="font-medium text-text block">Post-Confirmation Cancellation Grace Window (Minutes)</label>
              <input
                type="number"
                value={cancellationGraceMinutes}
                onChange={(e) => setCancellationGraceMinutes(Number(e.target.value))}
                className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-text focus:outline-none"
              />
            </div>
          </div>

          <button
            onClick={handleSaveSettings}
            className="rounded-lg bg-action px-4 py-2 text-xs font-semibold text-white hover:bg-action-hover"
          >
            Save Order Rules
          </button>
        </div>
      )}

      {/* Tab: Security */}
      {activeTab === "security" && (
        <div className="max-w-2xl rounded-card border border-border bg-surface p-6 shadow-sm space-y-4 text-xs">
          <div>
            <h2 className="font-semibold text-sm text-text">Administrative Security & MFA Controls</h2>
            <p className="text-text-muted">Hardware token requirements and dual control policies.</p>
          </div>

          <div className="space-y-3">
            <label className="flex items-start gap-3 rounded-xl border border-border p-3.5 cursor-pointer hover:bg-surface-subtle">
              <input
                type="checkbox"
                checked={requireMFAForRefunds}
                onChange={(e) => setRequireMFAForRefunds(e.target.checked)}
                className="mt-0.5 rounded text-action focus:ring-action"
              />
              <div>
                <span className="font-semibold text-text block">
                  Enforce Multi-Factor Step-Up for Financial Overrides & Refunds
                </span>
                <span className="text-[11px] text-text-muted">
                  Requires Time-based One-Time Password (TOTP) verification for refund releases exceeding ₦5,000.
                </span>
              </div>
            </label>

            <div>
              <label className="font-medium text-text block">Admin Idle Session Timeout (Hours)</label>
              <input
                type="number"
                value={sessionTimeoutHours}
                onChange={(e) => setSessionTimeoutHours(Number(e.target.value))}
                className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-text focus:outline-none"
              />
            </div>
          </div>

          <button
            onClick={handleSaveSettings}
            className="rounded-lg bg-action px-4 py-2 text-xs font-semibold text-white hover:bg-action-hover"
          >
            Update Security Policy
          </button>
        </div>
      )}

      {/* Tab: Audit Log */}
      {activeTab === "audit" && (
        <div className="overflow-hidden rounded-card border border-border bg-surface shadow-sm text-xs">
          <div className="p-4 border-b border-border bg-surface-subtle">
            <h2 className="font-semibold text-text">Immutable Administrative Audit Log</h2>
            <p className="text-text-muted text-[11px] mt-0.5">
              Append-only cryptographically referenced register of every administrative intervention, reason code, and outcome.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="border-b border-border bg-surface text-text-muted font-semibold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-5 py-3.5">Timestamp</th>
                  <th className="px-4 py-3.5">Actor & Role</th>
                  <th className="px-4 py-3.5">Action Executed</th>
                  <th className="px-4 py-3.5">Target Record</th>
                  <th className="px-4 py-3.5">Documented Reason</th>
                  <th className="px-5 py-3.5 text-right">Outcome</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-surface-subtle/60 transition-colors">
                    <td className="px-5 py-3.5 text-text-muted font-mono text-[11px]">
                      {log.timestamp}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-text">{log.actorName}</div>
                      <div className="text-[11px] text-text-muted">{log.actorRole}</div>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-text">
                      {log.action}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[11px] text-action">
                      {log.targetRecord}
                    </td>
                    <td className="px-4 py-3.5 text-text-muted max-w-xs">
                      {log.reason}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <AdminStatusBadge
                        tone={
                          log.outcome === "success"
                            ? "success"
                            : log.outcome === "flagged"
                              ? "warning"
                              : "danger"
                        }
                      >
                        {log.outcome}
                      </AdminStatusBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: Safety */}
      {activeTab === "safety" && (
        <div className="rounded-card border border-border bg-surface p-6 shadow-sm space-y-4 text-xs">
          <h2 className="font-semibold text-sm text-text">Prohibited Item Categories & Campus Rules</h2>
          <div className="space-y-2">
            {[
              "Illegal substances, narcotics, and non-prescribed controlled medications",
              "Alcoholic beverages in prohibited university student hostels",
              "Weapons, fireworks, ammunition, or hazardous combustible chemicals",
              "Uninspected pressurized gas cylinders transported on unauthorized bicycles",
            ].map((rule, idx) => (
              <div key={idx} className="flex items-center gap-2 rounded-xl border border-border p-3 text-text">
                <ShieldAlert className="size-4 text-danger shrink-0" />
                <span>{rule}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
