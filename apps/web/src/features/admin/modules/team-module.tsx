"use client";

import React, { useState } from "react";
import {
  ShieldCheck,
  UserPlus,
  Lock,
  Building2,
  CheckCircle,
  AlertTriangle,
  Key,
  Shield,
  Clock,
  MoreVertical,
} from "lucide-react";
import { useAdmin } from "../admin-context";
import { AdminStatusBadge } from "../components/admin-status-badge";
import { AdminModal } from "../components/admin-modal";
import { AdminConfirmDialog } from "../components/admin-confirm-dialog";
import type { AdminStaff } from "../types";

export function TeamModule() {
  const { adminTeam, updateStaffRole, notify } = useAdmin();

  const [selectedStaff, setSelectedStaff] = useState<AdminStaff | null>(null);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);

  // Invite state
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteName, setInviteName] = useState("");
  const [inviteRole, setInviteRole] = useState<AdminStaff["role"]>("Operations Manager");
  const [inviteCampus, setInviteCampus] = useState("ABU Zaria — Samaru Campus");

  const handleInviteStaff = (e: React.FormEvent) => {
    e.preventDefault();
    notify(`Administrative invitation sent to ${inviteEmail} as ${inviteRole}.`);
    setInviteModalOpen(false);
    setInviteEmail("");
    setInviteName("");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-text sm:text-2xl tracking-tight">
            Administrative Team & Permission Scopes
          </h1>
          <p className="mt-1 text-xs text-text-muted">
            Role-Based Access Control (RBAC), campus administrative scopes, and dual-authorization governance.
          </p>
        </div>

        <button
          onClick={() => setInviteModalOpen(true)}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-action px-3.5 text-xs font-semibold text-white shadow-xs hover:bg-action-hover"
        >
          <UserPlus className="size-4" />
          Invite Staff
        </button>
      </div>

      {/* RBAC Governance Invariant Notice */}
      <div className="rounded-xl border border-border bg-surface p-4 text-xs text-text-muted flex items-start gap-3 shadow-sm">
        <ShieldCheck className="size-4 shrink-0 text-action mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-text">Principle of Least Privilege:</strong> Campus Managers and Support Agents are restricted to their authorized territory and domain queue. Sensitive financial overrides, service gating, and pricing publishing require explicit Super Admin or Finance Manager authorization.
        </p>
      </div>

      {/* Staff Table */}
      <div className="overflow-hidden rounded-card border border-border bg-surface shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-surface-subtle text-text-muted font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="px-5 py-3.5">Staff Member</th>
                <th className="px-4 py-3.5">Role</th>
                <th className="px-4 py-3.5">Campus Scope</th>
                <th className="px-4 py-3.5">Granted Permissions</th>
                <th className="px-4 py-3.5">Last Login</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {adminTeam.map((staff) => (
                <tr key={staff.id} className="hover:bg-surface-subtle/60 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="font-semibold text-text">{staff.name}</div>
                    <div className="text-[11px] text-text-muted">{staff.email}</div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="rounded-md bg-surface-subtle px-2 py-0.5 text-xs font-semibold text-text">
                      {staff.role}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-text-muted">
                    {staff.assignedCampuses.join(", ")}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-wrap gap-1 max-w-[220px]">
                      {staff.permissions.map((p) => (
                        <span
                          key={p}
                          className="rounded bg-surface-subtle border border-border px-1.5 py-0.5 text-[10px] text-text-muted font-mono"
                        >
                          {p}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-text-muted">{staff.lastLogin}</td>
                  <td className="px-4 py-3.5">
                    <AdminStatusBadge tone={staff.status === "active" ? "success" : "danger"}>
                      {staff.status}
                    </AdminStatusBadge>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      onClick={() => setSelectedStaff(staff)}
                      className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-text hover:bg-surface-subtle"
                    >
                      Configure
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Staff Configure Drawer */}
      {selectedStaff && (
        <AdminModal
          isOpen={Boolean(selectedStaff)}
          onClose={() => setSelectedStaff(null)}
          title={`Staff Permissions: ${selectedStaff.name}`}
          description={`Email: ${selectedStaff.email} · Staff ID: ${selectedStaff.id}`}
          size="md"
          footer={
            <div className="flex justify-between w-full">
              <button
                onClick={() => {
                  notify(`Revoked API session tokens for ${selectedStaff.name}.`);
                  setSelectedStaff(null);
                }}
                className="rounded-lg border border-danger/30 text-danger px-3 py-1.5 text-xs font-medium hover:bg-danger-soft"
              >
                Revoke Sessions
              </button>
              <button
                onClick={() => setSelectedStaff(null)}
                className="rounded-lg bg-action px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-action-hover"
              >
                Close
              </button>
            </div>
          }
        >
          <div className="space-y-4 text-xs">
            <div className="rounded-xl border border-border p-3.5 space-y-2 bg-surface-subtle">
              <div className="flex justify-between">
                <span className="text-text-muted">Assigned Role:</span>
                <span className="font-semibold text-text">{selectedStaff.role}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">Campus Jurisdiction:</span>
                <span className="font-medium text-text">{selectedStaff.assignedCampuses.join(", ")}</span>
              </div>
            </div>

            <div className="space-y-2">
              <p className="font-semibold text-text">Granted System Capabilities:</p>
              <div className="space-y-1.5">
                {selectedStaff.permissions.map((perm) => (
                  <div
                    key={perm}
                    className="flex items-center gap-2 rounded-lg border border-border p-2.5 bg-surface text-text font-mono text-[11px]"
                  >
                    <CheckCircle className="size-3.5 text-success" />
                    <span>{perm}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </AdminModal>
      )}

      {/* Invite Modal */}
      {inviteModalOpen && (
        <AdminModal
          isOpen={inviteModalOpen}
          onClose={() => setInviteModalOpen(false)}
          title="Invite Administrative Staff Member"
          description="Grant role-based access and territorial operational scope."
          size="md"
        >
          <form onSubmit={handleInviteStaff} className="space-y-3 text-xs">
            <div>
              <label className="font-medium text-text block">Full Name</label>
              <input
                required
                type="text"
                value={inviteName}
                onChange={(e) => setInviteName(e.target.value)}
                placeholder="e.g. Fatima Mohammed"
                className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-text focus:outline-none"
              />
            </div>

            <div>
              <label className="font-medium text-text block">Institutional / Corporate Email</label>
              <input
                required
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="e.g. fatima.ops@quickerrand.ng"
                className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-text focus:outline-none"
              />
            </div>

            <div>
              <label className="font-medium text-text block">Role Assignment</label>
              <select
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as any)}
                className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-2.5 text-xs text-text focus:outline-none"
              >
                <option value="Operations Manager">Operations Manager</option>
                <option value="Vendor Manager">Vendor Manager</option>
                <option value="Runner Manager">Runner Manager</option>
                <option value="Finance Manager">Finance Manager</option>
                <option value="Support Agent">Support Agent</option>
                <option value="Compliance & Safety Officer">Compliance & Safety Officer</option>
                <option value="Campus Manager">Campus Manager</option>
                <option value="Read-only Analyst">Read-only Analyst</option>
              </select>
            </div>

            <div>
              <label className="font-medium text-text block">Campus Territorial Scope</label>
              <select
                value={inviteCampus}
                onChange={(e) => setInviteCampus(e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-2.5 text-xs text-text focus:outline-none"
              >
                <option value="All Campuses">All Campuses (Consolidated)</option>
                <option value="ABU Zaria — Samaru Campus">ABU Zaria — Samaru Campus</option>
                <option value="ABU Zaria — Kongo Campus">ABU Zaria — Kongo Campus</option>
              </select>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setInviteModalOpen(false)}
                className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-text hover:bg-surface-subtle"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-action px-4 py-1.5 text-xs font-semibold text-white hover:bg-action-hover"
              >
                Send Invite
              </button>
            </div>
          </form>
        </AdminModal>
      )}
    </div>
  );
}
