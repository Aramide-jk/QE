"use client";

import React, { useState } from "react";
import {
  WalletCards,
  User,
  Bike,
  Lock,
  Unlock,
  AlertTriangle,
  History,
  ShieldAlert,
  Search,
  DollarSign,
  ArrowRight,
} from "lucide-react";
import { useAdmin } from "../admin-context";
import { AdminStatusBadge } from "../components/admin-status-badge";
import { AdminModal } from "../components/admin-modal";
import { AdminConfirmDialog } from "../components/admin-confirm-dialog";
import { formatNaira } from "@/lib/buyer/format";
import type { BuyerUser, Runner } from "../types";

export function WalletsModule() {
  const { buyers, runners, notify, addAuditLog } = useAdmin();

  const [activeTab, setActiveTab] = useState<"buyers" | "runners">("runners");
  const [search, setSearch] = useState("");

  const [freezeDialogState, setFreezeDialogState] = useState<{
    isOpen: boolean;
    targetName: string;
    targetId: string;
    isFrozen: boolean;
  }>({
    isOpen: false,
    targetName: "",
    targetId: "",
    isFrozen: false,
  });

  const filteredBuyers = buyers.filter(
    (b) =>
      b.name.toLowerCase().includes(search.toLowerCase()) ||
      b.phone.includes(search)
  );

  const filteredRunners = runners.filter(
    (r) =>
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.matricNumber.toLowerCase().includes(search.toLowerCase()) ||
      r.phone.includes(search)
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold text-text sm:text-2xl tracking-tight">
          Wallet Ledgers & Balance Oversight
        </h1>
        <p className="mt-1 text-xs text-text-muted">
          Segregated buyer refund balances, runner delivery earnings ledgers, payout freezes, and ledger discrepancy controls.
        </p>
      </div>

      {/* Regulatory Invariant */}
      <div className="rounded-xl border border-border bg-surface p-4 text-xs text-text-muted flex items-start gap-3 shadow-sm">
        <ShieldAlert className="size-4 shrink-0 text-action mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-text">Non-Banking Wallet Invariant:</strong> QuickErrand wallet records are append-only transaction ledgers, not banking deposits or stored-value accounts. Buyer refund credits and runner delivery earnings remain strictly separated.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border">
        <button
          onClick={() => setActiveTab("runners")}
          className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-medium transition-colors ${
            activeTab === "runners"
              ? "border-action text-action font-semibold"
              : "border-transparent text-text-muted hover:text-text"
          }`}
        >
          <Bike className="size-4" />
          Runner Earnings Wallets ({runners.length})
        </button>
        <button
          onClick={() => setActiveTab("buyers")}
          className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-medium transition-colors ${
            activeTab === "buyers"
              ? "border-action text-action font-semibold"
              : "border-transparent text-text-muted hover:text-text"
          }`}
        >
          <User className="size-4" />
          Buyer Refund Ledgers ({buyers.length})
        </button>
      </div>

      {/* Search Input */}
      <div className="max-w-md">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={`Search ${activeTab === "runners" ? "runners" : "buyers"}...`}
          className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-text focus:outline-none focus:border-action"
        />
      </div>

      {/* Tab: Runner Wallets */}
      {activeTab === "runners" && (
        <div className="overflow-hidden rounded-card border border-border bg-surface shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-surface-subtle text-text-muted font-semibold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-5 py-3.5">Runner & Matric</th>
                  <th className="px-4 py-3.5">Campus</th>
                  <th className="px-4 py-3.5">Available Balance</th>
                  <th className="px-4 py-3.5">Pending Delivery Pay</th>
                  <th className="px-4 py-3.5">Tips Collected</th>
                  <th className="px-4 py-3.5">Total Paid Out</th>
                  <th className="px-4 py-3.5">Payout Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredRunners.map((runner) => (
                  <tr key={runner.id} className="hover:bg-surface-subtle/60 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-text">{runner.name}</div>
                      <div className="text-[11px] text-text-muted">
                        ID: {runner.id} · {runner.matricNumber}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-text-muted">{runner.campus.split("—")[1]?.trim() || runner.campus}</td>
                    <td className="px-4 py-3.5 font-bold text-text">
                      {formatNaira(runner.availableEarnings)}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-action">
                      {formatNaira(runner.pendingEarnings)}
                    </td>
                    <td className="px-4 py-3.5 text-text-muted">
                      {formatNaira(runner.tips)}
                    </td>
                    <td className="px-4 py-3.5 text-text-muted">
                      {formatNaira(runner.totalPaidOut)}
                    </td>
                    <td className="px-4 py-3.5">
                      <AdminStatusBadge tone={runner.status === "suspended" ? "danger" : "success"}>
                        {runner.status === "suspended" ? "Payout Frozen" : "Eligible"}
                      </AdminStatusBadge>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() =>
                          setFreezeDialogState({
                            isOpen: true,
                            targetName: runner.name,
                            targetId: runner.id,
                            isFrozen: runner.status === "suspended",
                          })
                        }
                        className={`rounded-lg px-2.5 py-1 text-xs font-medium border ${
                          runner.status === "suspended"
                            ? "border-success text-success hover:bg-success-soft"
                            : "border-border text-danger hover:bg-danger-soft"
                        }`}
                      >
                        {runner.status === "suspended" ? "Unfreeze" : "Freeze Payouts"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: Buyer Wallets */}
      {activeTab === "buyers" && (
        <div className="overflow-hidden rounded-card border border-border bg-surface shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-surface-subtle text-text-muted font-semibold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-5 py-3.5">Buyer Name & ID</th>
                  <th className="px-4 py-3.5">Contact</th>
                  <th className="px-4 py-3.5">Escrow Balance</th>
                  <th className="px-4 py-3.5">Approved Refund Credits</th>
                  <th className="px-4 py-3.5">Account Status</th>
                  <th className="px-5 py-3.5 text-right">Audit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredBuyers.map((buyer) => (
                  <tr key={buyer.id} className="hover:bg-surface-subtle/60 transition-colors">
                    <td className="px-5 py-3.5 font-semibold text-text">
                      <div>{buyer.name}</div>
                      <div className="text-[11px] font-normal text-text-muted">{buyer.id}</div>
                    </td>
                    <td className="px-4 py-3.5 text-text-muted">
                      <div>{buyer.phone}</div>
                      <div className="text-[11px]">{buyer.email}</div>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-text">
                      {formatNaira(buyer.walletBalance)}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-action">
                      {formatNaira(buyer.refundCredits)}
                    </td>
                    <td className="px-4 py-3.5">
                      <AdminStatusBadge tone={buyer.status === "active" ? "success" : "warning"}>
                        {buyer.status}
                      </AdminStatusBadge>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => notify(`Ledger balance verified for buyer ${buyer.id}.`)}
                        className="rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-text hover:bg-surface-subtle"
                      >
                        Verify Ledger
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Freeze Confirmation Dialog */}
      <AdminConfirmDialog
        isOpen={freezeDialogState.isOpen}
        onClose={() =>
          setFreezeDialogState({ isOpen: false, targetName: "", targetId: "", isFrozen: false })
        }
        title={`${freezeDialogState.isFrozen ? "Unfreeze" : "Freeze"} Payouts for ${
          freezeDialogState.targetName
        }`}
        description={`Applying an administrative financial hold will ${
          freezeDialogState.isFrozen ? "restore" : "block"
        } bank payout disbursements for ${freezeDialogState.targetName}.`}
        confirmLabel={freezeDialogState.isFrozen ? "Unfreeze Payouts" : "Enforce Financial Hold"}
        tone={freezeDialogState.isFrozen ? "action" : "danger"}
        onConfirm={(reason) => {
          notify(
            `Financial hold ${
              freezeDialogState.isFrozen ? "lifted" : "enforced"
            } on ${freezeDialogState.targetName}.`
          );
          addAuditLog({
            actorName: "Super Admin",
            actorRole: "Finance & Compliance Officer",
            action: `${freezeDialogState.isFrozen ? "Lifted" : "Enforced"} financial payout hold`,
            targetRecord: `${freezeDialogState.targetName} (${freezeDialogState.targetId})`,
            targetType: "Wallet Ledger",
            reason,
            outcome: "success",
          });
        }}
      />
    </div>
  );
}
