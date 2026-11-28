"use client";

import React, { useState } from "react";
import {
  Tag,
  Plus,
  Percent,
  Calendar,
  CheckCircle,
  AlertCircle,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { useAdmin } from "../admin-context";
import { AdminStatusBadge } from "../components/admin-status-badge";
import { AdminModal } from "../components/admin-modal";
import { formatNaira } from "@/lib/buyer/format";
import type { Promotion } from "../types";

export function PromotionsModule() {
  const { promotions, togglePromotion, notify } = useAdmin();

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newPromo, setNewPromo] = useState({
    code: "",
    title: "",
    type: "first_order",
    service: "Food & Drinks",
    campus: "ABU Zaria — Samaru Campus",
    discountValue: "₦300 Off Delivery",
    fundedBy: "platform",
    budget: 150000,
    maxRedemptions: 300,
    startDate: "2026-11-01",
    endDate: "2026-11-30",
  });

  const handleCreatePromo = (e: React.FormEvent) => {
    e.preventDefault();
    notify(`New marketing promotion campaign registered: ${newPromo.code}.`);
    setCreateModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-text sm:text-2xl tracking-tight">
            Promotions & Growth Campaigns
          </h1>
          <p className="mt-1 text-xs text-text-muted">
            Configure student discount vouchers, campus first-order incentives, and track promotion budget expenditure.
          </p>
        </div>

        <button
          onClick={() => setCreateModalOpen(true)}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-action px-3.5 text-xs font-semibold text-white shadow-xs hover:bg-action-hover"
        >
          <Plus className="size-4" />
          Create Campaign
        </button>
      </div>

      {/* Financial Protection Notice */}
      <div className="rounded-xl border border-border bg-surface p-4 text-xs text-text-muted flex items-start gap-3 shadow-sm">
        <ShieldCheck className="size-4 shrink-0 text-action mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-text">Runner Protection Invariant:</strong> Promotions and delivery discounts are funded strictly by QuickErrand platform growth budgets or voluntary vendor agreements. Platform discounts <em>never reduce runner delivery earnings</em>.
        </p>
      </div>

      {/* Campaigns Table */}
      <div className="overflow-hidden rounded-card border border-border bg-surface shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-surface-subtle text-text-muted font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="px-5 py-3.5">Campaign & Code</th>
                <th className="px-4 py-3.5">Type & Service</th>
                <th className="px-4 py-3.5">Discount Offer</th>
                <th className="px-4 py-3.5">Funded By</th>
                <th className="px-4 py-3.5">Redemptions</th>
                <th className="px-4 py-3.5">Budget Spent</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Toggle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {promotions.map((promo) => (
                <tr key={promo.id} className="hover:bg-surface-subtle/60 transition-colors">
                  <td className="px-5 py-3.5 font-semibold text-text">
                    <div>{promo.title}</div>
                    <span className="font-mono text-[11px] font-normal text-action">
                      {promo.code}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-text-muted">
                    <span className="capitalize">{promo.type.replace(/_/g, " ")}</span>
                    <div className="text-[11px]">{promo.service}</div>
                  </td>
                  <td className="px-4 py-3.5 font-medium text-text">
                    {promo.discountValue}
                  </td>
                  <td className="px-4 py-3.5 capitalize text-text-muted">
                    {promo.fundedBy} budget
                  </td>
                  <td className="px-4 py-3.5 text-text-muted">
                    <span className="font-semibold text-text">{promo.currentRedemptions}</span> / {promo.maxRedemptions}
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-text">
                    {formatNaira(promo.spent)}
                    <span className="text-[11px] text-text-muted font-normal block">
                      of {formatNaira(promo.budget)}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <AdminStatusBadge tone={promo.active ? "success" : "neutral"}>
                      {promo.active ? "Active" : "Paused"}
                    </AdminStatusBadge>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      onClick={() => togglePromotion(promo.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium border ${
                        promo.active
                          ? "border-border text-text-muted hover:bg-surface-subtle hover:text-text"
                          : "bg-action text-white hover:bg-action-hover border-action"
                      }`}
                    >
                      {promo.active ? "Pause" : "Activate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Promotion Modal */}
      {createModalOpen && (
        <AdminModal
          isOpen={createModalOpen}
          onClose={() => setCreateModalOpen(false)}
          title="Create New Promotion Campaign"
          description="Define voucher codes, student eligibility rules, and budget limits."
          size="md"
        >
          <form onSubmit={handleCreatePromo} className="space-y-3 text-xs">
            <div>
              <label className="font-medium text-text block">Voucher Code</label>
              <input
                required
                type="text"
                value={newPromo.code}
                onChange={(e) => setNewPromo({ ...newPromo, code: e.target.value.toUpperCase() })}
                placeholder="e.g. EXAM-SPECIAL"
                className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs font-mono uppercase text-text focus:outline-none"
              />
            </div>

            <div>
              <label className="font-medium text-text block">Campaign Title</label>
              <input
                required
                type="text"
                value={newPromo.title}
                onChange={(e) => setNewPromo({ ...newPromo, title: e.target.value })}
                placeholder="e.g. End of Semester Meal Discount"
                className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-text focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-medium text-text block">Funding Source</label>
                <select
                  value={newPromo.fundedBy}
                  onChange={(e) => setNewPromo({ ...newPromo, fundedBy: e.target.value as any })}
                  className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-2.5 text-xs text-text focus:outline-none"
                >
                  <option value="platform">QuickErrand Platform Growth</option>
                  <option value="vendor">Vendor Co-Funded</option>
                </select>
              </div>

              <div>
                <label className="font-medium text-text block">Budget Ceiling (₦)</label>
                <input
                  type="number"
                  value={newPromo.budget}
                  onChange={(e) => setNewPromo({ ...newPromo, budget: Number(e.target.value) })}
                  className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-text focus:outline-none"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-text hover:bg-surface-subtle"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-action px-4 py-1.5 text-xs font-semibold text-white hover:bg-action-hover"
              >
                Save Campaign
              </button>
            </div>
          </form>
        </AdminModal>
      )}
    </div>
  );
}
