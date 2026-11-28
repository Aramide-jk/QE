"use client";

import React, { useState } from "react";
import {
  Users,
  Search,
  CheckCircle,
  AlertTriangle,
  Ban,
  ShieldAlert,
  Clock,
  Wallet,
  ShoppingBag,
  ExternalLink,
  ChevronRight,
  Filter,
} from "lucide-react";
import { useAdmin } from "../admin-context";
import { AdminFilterBar } from "../components/admin-filter-bar";
import { AdminStatusBadge } from "../components/admin-status-badge";
import { AdminModal } from "../components/admin-modal";
import { AdminConfirmDialog } from "../components/admin-confirm-dialog";
import { formatNaira } from "@/lib/buyer/format";
import type { BuyerUser, AccountStatus } from "../types";

export function UsersModule() {
  const { buyers, orders, tickets, updateBuyerStatus, selectedCampus } = useAdmin();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedBuyer, setSelectedBuyer] = useState<BuyerUser | null>(null);
  const [activeTab, setActiveTab] = useState<
    "profile" | "orders" | "wallet" | "support" | "activity"
  >("profile");

  // Confirm dialog state for suspension/restriction
  const [confirmState, setConfirmState] = useState<{
    isOpen: boolean;
    buyer: BuyerUser | null;
    targetStatus: AccountStatus;
  }>({
    isOpen: false,
    buyer: null,
    targetStatus: "active",
  });

  const filteredBuyers = buyers.filter((b) => {
    const matchesSearch =
      b.name.toLowerCase().includes(search.toLowerCase()) ||
      b.email.toLowerCase().includes(search.toLowerCase()) ||
      b.phone.includes(search) ||
      (b.matricNumber && b.matricNumber.toLowerCase().includes(search.toLowerCase()));

    const matchesStatus =
      statusFilter === "all" || b.status === statusFilter;

    const matchesCampus =
      selectedCampus === "all" || b.campus.includes(selectedCampus);

    return matchesSearch && matchesStatus && matchesCampus;
  });

  // Buyer orders and complaints
  const buyerOrders = selectedBuyer
    ? orders.filter((o) => o.buyer.id === selectedBuyer.id)
    : [];
  const buyerTickets = selectedBuyer
    ? tickets.filter((t) => t.reporterName === selectedBuyer.name)
    : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold text-text sm:text-2xl tracking-tight">
          Buyer Management
        </h1>
        <p className="mt-1 text-xs text-text-muted">
          User directory, contact verification, order histories, refund credits, and role-specific account restrictions.
        </p>
      </div>

      {/* Filter Bar */}
      <AdminFilterBar
        searchQuery={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by name, email, phone, matric number..."
        primaryFilter={{
          label: "Account Status",
          value: statusFilter,
          options: [
            { label: "All Account Statuses", value: "all" },
            { label: "Active", value: "active" },
            { label: "Flagged", value: "flagged" },
            { label: "Suspended", value: "suspended" },
          ],
          onChange: setStatusFilter,
        }}
        totalCount={buyers.length}
        filteredCount={filteredBuyers.length}
        onReset={() => {
          setSearch("");
          setStatusFilter("all");
        }}
      />

      {/* Buyers Data Table */}
      <div className="overflow-hidden rounded-card border border-border bg-surface shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-surface-subtle text-text-muted font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="px-5 py-3.5">Buyer & Matric</th>
                <th className="px-4 py-3.5">Contact Details</th>
                <th className="px-4 py-3.5">Campus</th>
                <th className="px-4 py-3.5">Roles</th>
                <th className="px-4 py-3.5">Orders</th>
                <th className="px-4 py-3.5">Wallet / Credits</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredBuyers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-text-muted">
                    No buyers matched the filter criteria.
                  </td>
                </tr>
              ) : (
                filteredBuyers.map((buyer) => (
                  <tr
                    key={buyer.id}
                    className="hover:bg-surface-subtle/60 transition-colors"
                  >
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-text">{buyer.name}</div>
                      <div className="text-[11px] text-text-muted">
                        ID: {buyer.id} {buyer.matricNumber ? `· ${buyer.matricNumber}` : ""}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-text-muted">
                      <div>{buyer.phone}</div>
                      <div className="text-[11px]">{buyer.email}</div>
                    </td>
                    <td className="px-4 py-3.5 text-text-muted">
                      <span className="truncate block max-w-[150px]" title={buyer.campus}>
                        {buyer.campus.split("—")[1]?.trim() || buyer.campus}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex gap-1">
                        {buyer.roles.map((r) => (
                          <span
                            key={r}
                            className={`rounded px-1.5 py-0.5 text-[10px] font-medium capitalize ${
                              r === "runner"
                                ? "bg-purple-100 text-purple-700"
                                : "bg-surface-subtle text-text-muted"
                            }`}
                          >
                            {r}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-text">
                      {buyer.orderCount}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-medium text-text">
                        {formatNaira(buyer.walletBalance)}
                      </div>
                      {buyer.refundCredits > 0 && (
                        <div className="text-[10px] text-action">
                          +{formatNaira(buyer.refundCredits)} refund
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <AdminStatusBadge
                        tone={
                          buyer.status === "active"
                            ? "success"
                            : buyer.status === "flagged"
                              ? "warning"
                              : "danger"
                        }
                      >
                        {buyer.status}
                      </AdminStatusBadge>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => {
                          setSelectedBuyer(buyer);
                          setActiveTab("profile");
                        }}
                        className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-text hover:bg-surface-subtle"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Buyer Detail Drawer */}
      {selectedBuyer && (
        <AdminModal
          isOpen={Boolean(selectedBuyer)}
          onClose={() => setSelectedBuyer(null)}
          title={`Buyer Profile: ${selectedBuyer.name}`}
          description={`Registered on ${selectedBuyer.registeredAt} · Account ID: ${selectedBuyer.id}`}
          size="drawer"
          footer={
            <div className="flex items-center justify-between w-full">
              <div className="text-xs text-text-muted">
                Status: <span className="font-medium capitalize text-text">{selectedBuyer.status}</span>
              </div>
              <div className="flex items-center gap-2">
                {selectedBuyer.status === "active" ? (
                  <>
                    <button
                      onClick={() =>
                        setConfirmState({
                          isOpen: true,
                          buyer: selectedBuyer,
                          targetStatus: "flagged",
                        })
                      }
                      className="rounded-lg border border-warning/40 bg-warning-soft px-3 py-1.5 text-xs font-medium text-warning hover:bg-warning/20"
                    >
                      Flag Account
                    </button>
                    <button
                      onClick={() =>
                        setConfirmState({
                          isOpen: true,
                          buyer: selectedBuyer,
                          targetStatus: "suspended",
                        })
                      }
                      className="rounded-lg bg-danger px-3 py-1.5 text-xs font-medium text-white hover:bg-danger/90"
                    >
                      Suspend Buyer Access
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() =>
                      setConfirmState({
                        isOpen: true,
                        buyer: selectedBuyer,
                        targetStatus: "active",
                      })
                    }
                    className="rounded-lg bg-success px-3.5 py-1.5 text-xs font-medium text-white hover:bg-success/90"
                  >
                    Restore Active Status
                  </button>
                )}
              </div>
            </div>
          }
        >
          <div className="space-y-5">
            {/* Tab Navigation */}
            <div className="flex border-b border-border">
              {[
                { id: "profile", label: "Profile & Identity" },
                { id: "orders", label: `Orders (${buyerOrders.length})` },
                { id: "wallet", label: "Wallet & Credits" },
                { id: "support", label: `Complaints (${buyerTickets.length})` },
                { id: "activity", label: "Restrictions & Audit" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`border-b-2 px-3 py-2 text-xs font-medium transition-colors ${
                    activeTab === tab.id
                      ? "border-action text-action font-semibold"
                      : "border-transparent text-text-muted hover:text-text"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab: Profile */}
            {activeTab === "profile" && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 rounded-xl border border-border p-4 text-xs">
                  <div>
                    <span className="text-text-muted block">Full Legal Name</span>
                    <span className="font-semibold text-text mt-0.5 block">{selectedBuyer.name}</span>
                  </div>
                  <div>
                    <span className="text-text-muted block">Matriculation Number</span>
                    <span className="font-semibold text-text mt-0.5 block">
                      {selectedBuyer.matricNumber || "Not recorded"}
                    </span>
                  </div>
                  <div>
                    <span className="text-text-muted block">Phone Number</span>
                    <span className="font-semibold text-text mt-0.5 block">{selectedBuyer.phone}</span>
                  </div>
                  <div>
                    <span className="text-text-muted block">Institutional Email</span>
                    <span className="font-semibold text-text mt-0.5 block">{selectedBuyer.email}</span>
                  </div>
                  <div>
                    <span className="text-text-muted block">Primary Campus</span>
                    <span className="font-semibold text-text mt-0.5 block">{selectedBuyer.campus}</span>
                  </div>
                  <div>
                    <span className="text-text-muted block">Last Active</span>
                    <span className="font-semibold text-text mt-0.5 block">{selectedBuyer.lastActive}</span>
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-surface-subtle p-4">
                  <h3 className="font-semibold text-xs text-text">Platform Roles</h3>
                  <p className="mt-1 text-xs text-text-muted">
                    QuickErrand supports single-identity accounts. A user may operate as both a Buyer and Runner under separate eligibility rules.
                  </p>
                  <div className="mt-3 flex gap-2">
                    {selectedBuyer.roles.map((r) => (
                      <span
                        key={r}
                        className="rounded-lg bg-surface border border-border px-3 py-1 text-xs font-semibold uppercase tracking-wide"
                      >
                        {r}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Tab: Orders */}
            {activeTab === "orders" && (
              <div className="space-y-3">
                {buyerOrders.length === 0 ? (
                  <p className="py-6 text-center text-xs text-text-muted">
                    No orders placed under this buyer account.
                  </p>
                ) : (
                  buyerOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="rounded-xl border border-border p-3.5 space-y-1.5 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-text">{ord.id}</span>
                        <AdminStatusBadge tone={ord.status === "delivered" ? "success" : "info"}>
                          {ord.status.replace(/_/g, " ")}
                        </AdminStatusBadge>
                      </div>
                      <p className="text-text-muted">{ord.itemsDescription}</p>
                      <div className="flex items-center justify-between text-[11px] text-text-muted pt-1 border-t border-border">
                        <span>Fulfillment: {ord.fulfillmentType} · {ord.campus}</span>
                        <span className="font-semibold text-text">
                          {formatNaira(ord.financialBreakdown.total)}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Tab: Wallet & Refunds */}
            {activeTab === "wallet" && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3.5">
                  <div className="rounded-xl border border-border bg-surface-subtle p-3.5">
                    <span className="text-xs text-text-muted">Wallet Balance</span>
                    <p className="mt-1 text-lg font-semibold text-text">
                      {formatNaira(selectedBuyer.walletBalance)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-border bg-surface-subtle p-3.5">
                    <span className="text-xs text-text-muted">Refund Credits</span>
                    <p className="mt-1 text-lg font-semibold text-action">
                      {formatNaira(selectedBuyer.refundCredits)}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-border p-4 text-xs space-y-2">
                  <p className="font-semibold text-text">Legal & Financial Model Note</p>
                  <p className="text-text-muted leading-relaxed">
                    Buyer wallet records are non-stored-value ledgers strictly reserved for approved original-method refunds or pre-paid order escrow. Unregulated buyer cash-out or peer-to-peer balance transfer is disabled by platform policy.
                  </p>
                </div>
              </div>
            )}

            {/* Tab: Support */}
            {activeTab === "support" && (
              <div className="space-y-3">
                {buyerTickets.length === 0 ? (
                  <p className="py-6 text-center text-xs text-text-muted">
                    No support disputes or complaints filed by this user.
                  </p>
                ) : (
                  buyerTickets.map((t) => (
                    <div
                      key={t.id}
                      className="rounded-xl border border-border p-3.5 space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-text">{t.reference} · {t.subject}</span>
                        <AdminStatusBadge tone={t.status === "resolved" ? "success" : "warning"}>
                          {t.status}
                        </AdminStatusBadge>
                      </div>
                      <p className="text-text-muted">{t.description}</p>
                      <span className="text-[11px] text-text-muted block">
                        Priority: {t.priority.toUpperCase()} · Reported: {t.createdAt}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Tab: Activity */}
            {activeTab === "activity" && (
              <div className="space-y-3">
                {selectedBuyer.restrictions && selectedBuyer.restrictions.length > 0 ? (
                  <div className="rounded-xl border border-warning/30 bg-warning-soft p-3.5 text-xs text-warning space-y-1">
                    <p className="font-semibold">Active Account Flags / Restrictions:</p>
                    {selectedBuyer.restrictions.map((r, i) => (
                      <p key={i}>• {r}</p>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl border border-border bg-surface-subtle p-3.5 text-xs text-text-muted">
                    No active administrative restrictions placed on this account.
                  </div>
                )}
              </div>
            )}
          </div>
        </AdminModal>
      )}

      {/* Confirmation Dialog */}
      <AdminConfirmDialog
        isOpen={confirmState.isOpen}
        onClose={() => setConfirmState({ isOpen: false, buyer: null, targetStatus: "active" })}
        title={`Confirm Buyer ${confirmState.targetStatus === "suspended" ? "Suspension" : "Status Change"}`}
        description={`You are changing the account status of ${confirmState.buyer?.name} to "${confirmState.targetStatus}". If suspended, the user will be blocked from creating new errands.`}
        confirmLabel={`Set to ${confirmState.targetStatus}`}
        tone={confirmState.targetStatus === "suspended" ? "danger" : "warning"}
        onConfirm={(reason) => {
          if (confirmState.buyer) {
            updateBuyerStatus(confirmState.buyer.id, confirmState.targetStatus, reason);
            if (selectedBuyer?.id === confirmState.buyer.id) {
              setSelectedBuyer({ ...selectedBuyer, status: confirmState.targetStatus });
            }
          }
        }}
      />
    </div>
  );
}
