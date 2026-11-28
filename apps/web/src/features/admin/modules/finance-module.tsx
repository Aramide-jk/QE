"use client";

import React, { useState } from "react";
import {
  Banknote,
  DollarSign,
  CreditCard,
  RotateCcw,
  AlertTriangle,
  CheckCircle,
  FileText,
  ShieldCheck,
  Search,
  ExternalLink,
  ChevronRight,
} from "lucide-react";
import { useAdmin } from "../admin-context";
import { AdminStatsCard } from "../components/admin-stats-card";
import { AdminStatusBadge } from "../components/admin-status-badge";
import { AdminModal } from "../components/admin-modal";
import { AdminConfirmDialog } from "../components/admin-confirm-dialog";
import { formatNaira } from "@/lib/buyer/format";
import type { Transaction } from "../types";

export function FinanceModule() {
  const {
    financials,
    transactions,
    reconcileRefund,
    notify,
  } = useAdmin();

  const [activeTab, setActiveTab] = useState<
    "transactions" | "settlements" | "payouts" | "refunds" | "reconciliation"
  >("transactions");

  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const [reconcileState, setReconcileState] = useState<{
    isOpen: boolean;
    tx: Transaction | null;
  }>({
    isOpen: false,
    tx: null,
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold text-text sm:text-2xl tracking-tight">
          Financial Management, Payouts & Settlement
        </h1>
        <p className="mt-1 text-xs text-text-muted">
          Multi-party settlement ledger, Payment Service Provider (Paystack/Flutterwave) logs, runner payouts, and refund audits.
        </p>
      </div>

      {/* Financial Accounting Boundary Invariant */}
      <div className="rounded-xl border border-border bg-surface p-4 text-xs text-text-muted flex items-start gap-3 shadow-sm">
        <ShieldCheck className="size-4 shrink-0 text-action mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-text">Multi-Party Ledger Invariant:</strong> Vendor product payments, delivery runner earnings, customer tips, and QuickErrand platform commissions are accounted for in separate ledger buckets. QuickErrand does not commingle third-party vendor sales with platform revenues.
        </p>
      </div>

      {/* Metrics Row */}
      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <AdminStatsCard
          label="Gross Merchandise Value (GMV)"
          value={formatNaira(financials.gmv)}
          subtitle="Total platform gross volume"
          icon={Banknote}
        />
        <AdminStatsCard
          label="Platform Net Revenue"
          value={formatNaira(financials.platformRevenue)}
          subtitle="Commissions & platform fees"
          icon={DollarSign}
        />
        <AdminStatsCard
          label="Runner Earnings Payable"
          value={formatNaira(financials.runnerPayable)}
          subtitle="Available for bank payout"
          icon={CreditCard}
        />
        <AdminStatsCard
          label="Settlement Discrepancies"
          value={financials.discrepanciesCount}
          subtitle="Unmatched bank receipts"
          icon={AlertTriangle}
          trend={financials.discrepanciesCount > 0 ? "down" : "neutral"}
          change={financials.discrepanciesCount > 0 ? "Audit required" : "Reconciled"}
        />
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border overflow-x-auto">
        {[
          { id: "transactions", label: `Transactions (${transactions.length})` },
          { id: "settlements", label: "Vendor Settlements" },
          { id: "payouts", label: "Runner Payouts" },
          { id: "refunds", label: "Refunds Audit" },
          { id: "reconciliation", label: "PSP Reconciliation" },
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

      {/* Tab: Transactions */}
      {activeTab === "transactions" && (
        <div className="overflow-hidden rounded-card border border-border bg-surface shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-surface-subtle text-text-muted font-semibold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-5 py-3.5">Provider Reference</th>
                  <th className="px-4 py-3.5">Order Ref</th>
                  <th className="px-4 py-3.5">Payer Name</th>
                  <th className="px-4 py-3.5">Beneficiary / Type</th>
                  <th className="px-4 py-3.5">Provider</th>
                  <th className="px-4 py-3.5">Amount</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-surface-subtle/60 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="font-mono text-[11px] font-semibold text-text">
                        {tx.reference}
                      </div>
                      <div className="text-[10px] text-text-muted">{tx.createdAt}</div>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-text">
                      {tx.orderId || "—"}
                    </td>
                    <td className="px-4 py-3.5 text-text-muted">{tx.payerName}</td>
                    <td className="px-4 py-3.5 text-text-muted">
                      <div className="font-medium text-text">{tx.beneficiary}</div>
                      <div className="text-[10px] uppercase">{tx.type}</div>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-text">
                      {tx.provider}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-text">
                      {formatNaira(tx.amount)}
                    </td>
                    <td className="px-4 py-3.5">
                      <AdminStatusBadge
                        tone={
                          tx.status === "captured"
                            ? "success"
                            : tx.status === "authorized"
                              ? "info"
                              : tx.status === "refunded"
                                ? "neutral"
                                : "danger"
                        }
                      >
                        {tx.status}
                      </AdminStatusBadge>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => setSelectedTx(tx)}
                        className="rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-text hover:bg-surface-subtle"
                      >
                        Audit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: Settlements */}
      {activeTab === "settlements" && (
        <div className="rounded-card border border-border bg-surface p-5 shadow-sm space-y-4 text-xs">
          <h2 className="font-semibold text-sm text-text">Campus Vendor Batch Settlements</h2>
          <p className="text-text-muted">
            Vendor food & provisions earnings aggregated from captured student checkouts. Direct disbursement follows agreed settlement schedules.
          </p>

          <div className="divide-y divide-border">
            {[
              { vendor: "MamaT Kitchen", orders: 28, amount: 64200, bank: "First Bank (3091823901)", status: "Queued for night batch" },
              { vendor: "Campus Corner Bistro", orders: 19, amount: 48500, bank: "GTBank (0192837461)", status: "Queued for night batch" },
              { vendor: "Danfodio Mart & Provisions", orders: 14, amount: 39100, bank: "Zenith Bank (1029384756)", status: "Queued for night batch" },
            ].map((v, idx) => (
              <div key={idx} className="py-3.5 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-text">{v.vendor}</p>
                  <p className="text-[11px] text-text-muted">
                    {v.orders} orders fulfilled · Account: {v.bank}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-text">{formatNaira(v.amount)}</p>
                  <span className="text-[10px] text-action">{v.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: Refunds */}
      {activeTab === "refunds" && (
        <div className="rounded-card border border-border bg-surface p-5 shadow-sm space-y-4 text-xs">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-sm text-text">Original-Method Refund Queue</h2>
              <p className="text-text-muted">
                Student reimbursements for out-of-stock items or cancelled pre-pickup requests.
              </p>
            </div>
            <button
              onClick={() => notify("Refund batch audit initiated with payment gateway.")}
              className="rounded-lg border border-border px-3 py-1.5 font-medium text-text hover:bg-surface-subtle"
            >
              Reconcile With Gateway
            </button>
          </div>

          <div className="rounded-xl border border-border p-4 space-y-2 bg-surface-subtle">
            <div className="flex justify-between font-medium">
              <span>TX-903 · Farouk Aliyu (QE-24011)</span>
              <AdminStatusBadge tone="success">Refunded to Card</AdminStatusBadge>
            </div>
            <p className="text-text-muted">
              Amount: {formatNaira(1400)} · Gateway Ref: flw_ref_2091823901 · Reason: Vendor out of stock before preparation.
            </p>
          </div>
        </div>
      )}

      {/* Tab: Reconciliation */}
      {activeTab === "reconciliation" && (
        <div className="rounded-card border border-border bg-surface p-5 shadow-sm space-y-4 text-xs">
          <h2 className="font-semibold text-sm text-text">Payment Gateway Webhook & Settlement Audit</h2>
          <div className="space-y-3">
            <div className="rounded-xl border border-warning/30 bg-warning-soft p-4 text-warning space-y-1">
              <p className="font-semibold">Unmatched Settlement Discrepancy (1 Flagged):</p>
              <p className="text-xs">
                Transaction TX-905 (₦2,800) failed due to issuing bank 3DS timeout. Student cart was released without order confirmation. No internal ledger mismatch detected.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Transaction Details Modal */}
      {selectedTx && (
        <AdminModal
          isOpen={Boolean(selectedTx)}
          onClose={() => setSelectedTx(null)}
          title={`Transaction Audit: ${selectedTx.reference}`}
          description={`Logged at ${selectedTx.createdAt} via ${selectedTx.provider}`}
          size="md"
        >
          <div className="space-y-3 text-xs">
            <div className="rounded-xl border border-border p-3.5 space-y-2 bg-surface-subtle">
              <div className="flex justify-between">
                <span className="text-text-muted">Transaction ID:</span>
                <span className="font-mono text-text">{selectedTx.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">Payer:</span>
                <span className="font-medium text-text">{selectedTx.payerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">Beneficiary:</span>
                <span className="font-medium text-text">{selectedTx.beneficiary}</span>
              </div>
              <div className="flex justify-between font-bold text-sm text-text pt-2 border-t border-border">
                <span>Amount:</span>
                <span>{formatNaira(selectedTx.amount)}</span>
              </div>
            </div>

            {selectedTx.failureReason && (
              <div className="rounded-xl border border-danger/30 bg-danger-soft p-3 text-danger">
                <p className="font-semibold">Failure Diagnostic:</p>
                <p className="mt-0.5">{selectedTx.failureReason}</p>
              </div>
            )}
          </div>
        </AdminModal>
      )}
    </div>
  );
}
