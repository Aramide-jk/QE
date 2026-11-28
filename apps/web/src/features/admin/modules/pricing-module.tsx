"use client";

import React, { useState } from "react";
import {
  Sliders,
  Calculator,
  History,
  CheckCircle,
  AlertCircle,
  DollarSign,
  Percent,
  Layers,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { useAdmin } from "../admin-context";
import { AdminStatusBadge } from "../components/admin-status-badge";
import { formatNaira } from "@/lib/buyer/format";
import { useBuyerDemo } from "@/features/buyer-state/buyer-demo-provider";
import { calculateRunnerPayoutBreakdown } from "@/lib/buyer/reducer";
import type { RunnerPayoutFeePolicy } from "@/lib/buyer/types";
import type { PricingPolicy } from "../types";

export function PricingModule() {
  const { pricingPolicies, savePricingPolicy, notify } = useAdmin();
  const { state: buyerState, dispatch: dispatchBuyerState } = useBuyerDemo();
  const activePayoutFeePolicy = buyerState.runnerPayoutFeePolicy;

  const [activeTab, setActiveTab] = useState<
    | "delivery"
    | "service_fees"
    | "runner_earnings"
    | "urgent"
    | "zone"
    | "discounts"
    | "runner_payout_fees"
    | "simulator"
    | "history"
  >("simulator");

  // Simulator State
  const [simService, setSimService] = useState<string>("food");
  const [simCampus, setSimCampus] = useState<string>("ABU Zaria — Samaru Campus");
  const [simDistanceKm, setSimDistanceKm] = useState<number>(2.5);
  const [simUrgent, setSimUrgent] = useState<boolean>(false);
  const [simTip, setSimTip] = useState<number>(100);
  const [simGoodsSubtotal, setSimGoodsSubtotal] = useState<number>(2500);

  // Active Policy Form State (for delivery tab)
  const activePolicy = pricingPolicies[0];
  const [formBaseFee, setFormBaseFee] = useState(activePolicy?.baseFee || 500);
  const [formDistanceRate, setFormDistanceRate] = useState(activePolicy?.distanceRatePerKm || 150);
  const [formMinimumFee, setFormMinimumFee] = useState(activePolicy?.minimumFee || 400);
  const [formUrgentFee, setFormUrgentFee] = useState(activePolicy?.urgentFee || 200);
  const [formPlatformFee, setFormPlatformFee] = useState(activePolicy?.platformFee || 100);
  const [formRunnerShare, setFormRunnerShare] = useState(activePolicy?.runnerSharePercent || 80);

  // Runner payout fee preview form. Monetary values are displayed in naira,
  // converted to minor units only when a new policy snapshot is dispatched.
  const [payoutFeeEnabled, setPayoutFeeEnabled] = useState(activePayoutFeePolicy.enabled);
  const [payoutPercentage, setPayoutPercentage] = useState(activePayoutFeePolicy.percentageBasisPoints / 100);
  const [payoutMinimumFee, setPayoutMinimumFee] = useState(activePayoutFeePolicy.minimumFeeMinor / 100);
  const [payoutMaximumFee, setPayoutMaximumFee] = useState(activePayoutFeePolicy.maximumFeeMinor / 100);
  const [minimumCashout, setMinimumCashout] = useState(activePayoutFeePolicy.minimumWithdrawalMinor / 100);
  const [payoutEffectiveDate, setPayoutEffectiveDate] = useState(activePayoutFeePolicy.effectiveAt.slice(0, 10));
  const [payoutCalculatorAmount, setPayoutCalculatorAmount] = useState(10000);
  const [payoutPolicyError, setPayoutPolicyError] = useState("");

  // Live Simulator Calculations
  const calculatedDeliveryFee = Math.max(
    formMinimumFee,
    formBaseFee + Math.round(simDistanceKm * formDistanceRate)
  );
  const calculatedUrgentFee = simUrgent ? formUrgentFee : 0;
  const calculatedBuyerTotal =
    simGoodsSubtotal + calculatedDeliveryFee + calculatedUrgentFee + simTip + formPlatformFee;
  const runnerEarnings =
    Math.round((calculatedDeliveryFee + calculatedUrgentFee) * (formRunnerShare / 100)) + simTip;
  const platformRevenue = calculatedBuyerTotal - simGoodsSubtotal - runnerEarnings;

  const payoutPreviewPolicy: RunnerPayoutFeePolicy = {
    ...activePayoutFeePolicy,
    enabled: payoutFeeEnabled,
    percentageBasisPoints: Math.round(Math.max(0, payoutPercentage) * 100),
    minimumFeeMinor: Math.round(Math.max(0, payoutMinimumFee) * 100),
    maximumFeeMinor: Math.round(Math.max(0, payoutMaximumFee) * 100),
    minimumWithdrawalMinor: Math.round(Math.max(0, minimumCashout) * 100),
    effectiveAt: payoutEffectiveDate ? `${payoutEffectiveDate}T00:00:00.000Z` : "",
  };
  const payoutBreakdown = calculateRunnerPayoutBreakdown(
    Math.round(Math.max(0, payoutCalculatorAmount) * 100),
    payoutPreviewPolicy,
  );

  const handlePublishPolicy = () => {
    const updatedPolicy: PricingPolicy = {
      ...activePolicy,
      baseFee: formBaseFee,
      distanceRatePerKm: formDistanceRate,
      minimumFee: formMinimumFee,
      urgentFee: formUrgentFee,
      platformFee: formPlatformFee,
      runnerSharePercent: formRunnerShare,
      version: activePolicy.version + 1,
      effectiveDate: "2026-11-01",
    };
    savePricingPolicy(updatedPolicy, "Updated standard delivery fee rates for campus pilot.");
  };

  const handleSaveRunnerPayoutPolicy = () => {
    const percentageBasisPoints = Math.round(payoutPercentage * 100);
    const minimumFeeMinor = Math.round(payoutMinimumFee * 100);
    const maximumFeeMinor = Math.round(payoutMaximumFee * 100);
    const minimumWithdrawalMinor = Math.round(minimumCashout * 100);
    const effectiveAt = payoutEffectiveDate
      ? `${payoutEffectiveDate}T00:00:00.000Z`
      : "";

    if (
      !Number.isFinite(percentageBasisPoints) ||
      percentageBasisPoints < 0 ||
      percentageBasisPoints > 10_000 ||
      !Number.isFinite(minimumFeeMinor) ||
      minimumFeeMinor < 0 ||
      !Number.isFinite(maximumFeeMinor) ||
      maximumFeeMinor < 0 ||
      (maximumFeeMinor > 0 && maximumFeeMinor < minimumFeeMinor) ||
      !Number.isFinite(minimumWithdrawalMinor) ||
      minimumWithdrawalMinor <= 0 ||
      Number.isNaN(Date.parse(effectiveAt))
    ) {
      setPayoutPolicyError(
        "Use a percentage from 0–100%, non-negative fee values, a maximum no lower than the minimum, a positive cash-out minimum and a valid effective date.",
      );
      return;
    }

    const policy: RunnerPayoutFeePolicy = {
      id: `runner-payout-fee-v${activePayoutFeePolicy.version + 1}`,
      version: activePayoutFeePolicy.version + 1,
      enabled: payoutFeeEnabled,
      percentageBasisPoints,
      minimumFeeMinor,
      maximumFeeMinor,
      minimumWithdrawalMinor,
      transferChargePolicy: "absorbed_by_platform",
      effectiveAt,
    };
    dispatchBuyerState({
      type: "UPDATE_RUNNER_PAYOUT_FEE_POLICY",
      policy,
      changedAt: new Date().toISOString(),
    });
    setPayoutPolicyError("");
    notify("Runner payout fee policy saved for future simulated cash-outs.");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold text-text sm:text-2xl tracking-tight">
          Central Pricing Engine & Fee Policies
        </h1>
        <p className="mt-1 text-xs text-text-muted">
          Define automated delivery tariff formulas, platform fee splits, and preview new rate quotes with the live simulator.
        </p>
      </div>

      {/* Invariant Banner */}
      <div className="rounded-xl border border-border bg-surface p-4 text-xs text-text-muted flex items-start gap-3 shadow-sm">
        <ShieldCheck className="size-4 shrink-0 text-action mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-text">Immutability Contract:</strong> Rates configured here strictly apply to <em>future, newly requested quotes</em>. Existing accepted orders and historical settlement snapshots remain completely unchanged.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border overflow-x-auto">
        {[
          { id: "simulator", label: "Interactive Quote Simulator" },
          { id: "delivery", label: "Delivery Pricing" },
          { id: "runner_earnings", label: "Runner Earnings" },
          { id: "runner_payout_fees", label: "Runner Payout Fees" },
          { id: "service_fees", label: "Service Fees" },
          { id: "urgent", label: "Urgent Fees" },
          { id: "zone", label: "Zone Pricing" },
          { id: "history", label: "Policy History" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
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

      {/* Tab: Simulator */}
      {activeTab === "simulator" && (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Simulator Inputs Card */}
          <div className="rounded-card border border-border bg-surface p-5 shadow-sm space-y-4 text-xs">
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <Calculator className="size-4 text-action" />
              <h2 className="font-semibold text-sm text-text">Simulator Parameters</h2>
            </div>

            <div className="space-y-3">
              <div>
                <label className="font-medium text-text block">Service Category</label>
                <select
                  value={simService}
                  onChange={(e) => setSimService(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-2.5 text-xs text-text focus:outline-none"
                >
                  <option value="food">Food & Drinks</option>
                  <option value="groceries">Groceries & Shops</option>
                  <option value="package">Send Package</option>
                  <option value="errand">Custom Errand</option>
                </select>
              </div>

              <div>
                <label className="font-medium text-text block">Estimated Corridor Distance (km)</label>
                <input
                  type="number"
                  step="0.5"
                  value={simDistanceKm}
                  onChange={(e) => setSimDistanceKm(Number(e.target.value))}
                  className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-text focus:outline-none"
                />
              </div>

              <div>
                <label className="font-medium text-text block">Cart / Goods Value (₦)</label>
                <input
                  type="number"
                  step="100"
                  value={simGoodsSubtotal}
                  onChange={(e) => setSimGoodsSubtotal(Number(e.target.value))}
                  className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-text focus:outline-none"
                />
              </div>

              <div>
                <label className="font-medium text-text block">Optional Runner Tip (₦)</label>
                <input
                  type="number"
                  step="50"
                  value={simTip}
                  onChange={(e) => setSimTip(Number(e.target.value))}
                  className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-text focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="sim-urgent"
                  checked={simUrgent}
                  onChange={(e) => setSimUrgent(e.target.checked)}
                  className="rounded text-action focus:ring-action"
                />
                <label htmlFor="sim-urgent" className="font-medium text-text cursor-pointer">
                  Apply Urgent Errand Priority Fee (+{formatNaira(formUrgentFee)})
                </label>
              </div>
            </div>
          </div>

          {/* Simulator Real-Time Quote Outcome */}
          <div className="rounded-card border border-action/30 bg-surface p-5 shadow-sm space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="font-semibold text-sm text-text">Simulated Fee & Split Output</h2>
              <AdminStatusBadge tone="success">Calculated Live</AdminStatusBadge>
            </div>

            <div className="space-y-3">
              {/* Buyer Facing */}
              <div className="rounded-xl border border-border bg-surface-subtle p-3.5 space-y-1.5">
                <span className="text-[11px] font-semibold text-text uppercase tracking-wider block">
                  Buyer Checkout Quote
                </span>
                <div className="flex justify-between text-text-muted">
                  <span>Goods Subtotal:</span>
                  <span>{formatNaira(simGoodsSubtotal)}</span>
                </div>
                <div className="flex justify-between text-text-muted">
                  <span>Calculated Delivery Fee:</span>
                  <span>{formatNaira(calculatedDeliveryFee)}</span>
                </div>
                {simUrgent && (
                  <div className="flex justify-between text-text-muted">
                    <span>Urgent Errand Fee:</span>
                    <span>{formatNaira(calculatedUrgentFee)}</span>
                  </div>
                )}
                {simTip > 0 && (
                  <div className="flex justify-between text-text-muted">
                    <span>Runner Tip:</span>
                    <span>{formatNaira(simTip)}</span>
                  </div>
                )}
                <div className="flex justify-between text-text-muted">
                  <span>Platform Service Fee:</span>
                  <span>{formatNaira(formPlatformFee)}</span>
                </div>
                <div className="flex justify-between font-bold text-text text-base pt-2 border-t border-border">
                  <span>Total Payable:</span>
                  <span className="text-action">{formatNaira(calculatedBuyerTotal)}</span>
                </div>
              </div>

              {/* Settlement Split */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="rounded-xl border border-border p-3 space-y-1">
                  <span className="text-text-muted text-[11px] block">Runner Expected Payout</span>
                  <p className="text-lg font-bold text-text">{formatNaira(runnerEarnings)}</p>
                  <p className="text-[10px] text-text-muted">
                    {formRunnerShare}% delivery share + 100% tip
                  </p>
                </div>

                <div className="rounded-xl border border-border p-3 space-y-1">
                  <span className="text-text-muted text-[11px] block">Platform Net Commission</span>
                  <p className="text-lg font-bold text-text">{formatNaira(platformRevenue)}</p>
                  <p className="text-[10px] text-text-muted">
                    Platform fee + delivery retained split
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Delivery Pricing Policy Form */}
      {activeTab === "delivery" && (
        <div className="max-w-2xl rounded-card border border-border bg-surface p-6 shadow-sm space-y-5 text-xs">
          <div>
            <h2 className="text-sm font-semibold text-text">Standard Campus Delivery Tariff</h2>
            <p className="mt-1 text-text-muted">
              Configure baseline charges, per-kilometer rates, and platform commission shares.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="font-medium text-text block">Base Delivery Fee (₦)</label>
              <input
                type="number"
                value={formBaseFee}
                onChange={(e) => setFormBaseFee(Number(e.target.value))}
                className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-text focus:outline-none"
              />
            </div>

            <div>
              <label className="font-medium text-text block">Rate per Kilometer (₦)</label>
              <input
                type="number"
                value={formDistanceRate}
                onChange={(e) => setFormDistanceRate(Number(e.target.value))}
                className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-text focus:outline-none"
              />
            </div>

            <div>
              <label className="font-medium text-text block">Minimum Delivery Floor (₦)</label>
              <input
                type="number"
                value={formMinimumFee}
                onChange={(e) => setFormMinimumFee(Number(e.target.value))}
                className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-text focus:outline-none"
              />
            </div>

            <div>
              <label className="font-medium text-text block">Urgent Surcharge (₦)</label>
              <input
                type="number"
                value={formUrgentFee}
                onChange={(e) => setFormUrgentFee(Number(e.target.value))}
                className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-text focus:outline-none"
              />
            </div>

            <div>
              <label className="font-medium text-text block">Platform Base Fee (₦)</label>
              <input
                type="number"
                value={formPlatformFee}
                onChange={(e) => setFormPlatformFee(Number(e.target.value))}
                className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-text focus:outline-none"
              />
            </div>

            <div>
              <label className="font-medium text-text block">Runner Fee Share (%)</label>
              <input
                type="number"
                value={formRunnerShare}
                onChange={(e) => setFormRunnerShare(Number(e.target.value))}
                className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-text focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              onClick={handlePublishPolicy}
              className="rounded-lg bg-action px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-action-hover"
            >
              Publish Updated Policy (v{activePolicy.version + 1})
            </button>
          </div>
        </div>
      )}

      {activeTab === "runner_payout_fees" && (
        <section className="space-y-5">
          <div className="rounded-card border border-border bg-surface p-5 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="text-sm font-semibold text-text">Runner payout fees</h2>
                <p className="mt-1 max-w-2xl text-xs leading-5 text-text-muted">
                  This policy applies only to future simulated cash-out requests. It does not move funds or rewrite fee snapshots on previously confirmed payout records.
                </p>
              </div>
              <AdminStatusBadge tone="warning">Frontend preview</AdminStatusBadge>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 text-xs">
              <label className="flex min-h-11 items-center gap-3 rounded-xl border border-border px-3 font-medium text-text">
                <input
                  type="checkbox"
                  checked={payoutFeeEnabled}
                  onChange={(event) => setPayoutFeeEnabled(event.target.checked)}
                  className="size-4 accent-action"
                />
                Enable platform cash-out charge
              </label>
              <PayoutFeeInput
                label="Platform fee (%)"
                id="runner-payout-fee-percentage"
                value={payoutPercentage}
                min={0}
                max={100}
                step="0.01"
                onChange={setPayoutPercentage}
              />
              <PayoutFeeInput
                label="Minimum cash-out (₦)"
                id="runner-payout-minimum-cashout"
                value={minimumCashout}
                min={1}
                onChange={setMinimumCashout}
              />
              <PayoutFeeInput
                label="Minimum platform fee (₦; 0 for none)"
                id="runner-payout-minimum-fee"
                value={payoutMinimumFee}
                min={0}
                onChange={setPayoutMinimumFee}
              />
              <PayoutFeeInput
                label="Maximum platform fee (₦; 0 for none)"
                id="runner-payout-maximum-fee"
                value={payoutMaximumFee}
                min={0}
                onChange={setPayoutMaximumFee}
              />
              <label className="block font-medium text-text">
                Effective date
                <input
                  id="runner-payout-effective-date"
                  type="date"
                  value={payoutEffectiveDate}
                  onChange={(event) => setPayoutEffectiveDate(event.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-2.5 text-xs text-text focus:outline-none"
                />
              </label>
            </div>

            <p className="mt-4 rounded-xl border border-border bg-surface-subtle p-3 text-xs leading-5 text-text-muted">
              Transfer-charge policy: <span className="font-medium text-text">QuickErrand absorbs provider transfer charges</span> in this simulated preview. No provider-determined charge is assumed before an approved integration exists.
            </p>
            {payoutPolicyError && (
              <p role="alert" className="mt-3 text-xs text-danger">{payoutPolicyError}</p>
            )}
            <button
              type="button"
              onClick={handleSaveRunnerPayoutPolicy}
              className="mt-5 min-h-11 rounded-lg bg-action px-4 text-xs font-semibold text-on-action hover:bg-action-hover"
            >
              Save runner payout fee policy
            </button>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <section className="rounded-card border border-border bg-surface p-5 shadow-sm">
              <div className="flex items-center gap-2">
                <Calculator className="size-4 text-action" />
                <h2 className="text-sm font-semibold text-text">Live cash-out calculator</h2>
              </div>
              <label className="mt-4 block text-xs font-medium text-text" htmlFor="runner-payout-calculator">
                Withdrawal amount (₦)
              </label>
              <input
                id="runner-payout-calculator"
                type="number"
                min="1"
                step="1"
                value={payoutCalculatorAmount}
                onChange={(event) => setPayoutCalculatorAmount(Number(event.target.value))}
                className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-2.5 text-xs text-text focus:outline-none"
              />
              <dl className="mt-4 space-y-2 text-xs">
                <PayoutFeeLine label="Withdrawal amount" value={payoutBreakdown.grossAmountMinor} />
                <PayoutFeeLine label="Platform cash-out charge" value={-payoutBreakdown.platformFeeMinor} />
                <PayoutFeeLine label="Other applicable charges" value={-payoutBreakdown.otherChargesMinor} />
                <div className="flex justify-between border-t border-border pt-2 text-sm font-semibold text-text">
                  <dt>Net bank payout</dt>
                  <dd>{formatNaira(payoutBreakdown.netAmountMinor)}</dd>
                </div>
              </dl>
              {payoutBreakdown.netAmountMinor <= 0 && (
                <p role="alert" className="mt-3 text-xs text-danger">
                  This amount is not payable after the configured charge. Increase the withdrawal amount or adjust the preview policy.
                </p>
              )}
            </section>

            <section className="rounded-card border border-border bg-surface p-5 shadow-sm">
              <div className="flex items-center gap-2">
                <History className="size-4 text-action" />
                <h2 className="text-sm font-semibold text-text">Runner payout fee history</h2>
              </div>
              <div className="mt-4 divide-y divide-border text-xs">
                {buyerState.runnerPayoutFeePolicyHistory.map(({ policy, changedAt }) => (
                  <div key={`${policy.id}-${policy.version}`} className="py-3">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-medium text-text">Policy v{policy.version}</span>
                      <span className="text-text-muted">Effective {policy.effectiveAt.slice(0, 10)}</span>
                    </div>
                    <p className="mt-1 text-text-muted">
                      {policy.enabled ? `${policy.percentageBasisPoints / 100}%` : "Disabled"} · Min {formatNaira(policy.minimumFeeMinor)} · {policy.maximumFeeMinor > 0 ? `Max ${formatNaira(policy.maximumFeeMinor)}` : "No maximum"} · Changed {changedAt.slice(0, 10)}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </section>
      )}

      {/* Tab: History */}
      {activeTab === "history" && (
        <div className="rounded-card border border-border bg-surface p-5 shadow-sm space-y-3 text-xs">
          <h2 className="font-semibold text-sm text-text">Historical Policy Snapshots</h2>
          <div className="divide-y divide-border">
            {pricingPolicies.map((p) => (
              <div key={p.id} className="py-3 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-text">{p.name}</span>
                    <span className="text-[11px] text-text-muted">v{p.version}</span>
                    <AdminStatusBadge tone={p.status === "active" ? "success" : "neutral"}>
                      {p.status}
                    </AdminStatusBadge>
                  </div>
                  <p className="mt-1 text-[11px] text-text-muted">
                    Base: {formatNaira(p.baseFee)} · Per km: {formatNaira(p.distanceRatePerKm)} · Runner Share: {p.runnerSharePercent}%
                  </p>
                </div>
                <span className="text-text-muted text-[11px]">Effective: {p.effectiveDate}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function PayoutFeeInput({
  label,
  id,
  value,
  min,
  max,
  step = "1",
  onChange,
}: {
  label: string;
  id: string;
  value: number;
  min: number;
  max?: number;
  step?: string;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block font-medium text-text">
      {label}
      <input
        id={id}
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-2.5 text-xs text-text focus:outline-none"
      />
    </label>
  );
}

function PayoutFeeLine({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex justify-between gap-3 text-text-muted">
      <dt>{label}</dt>
      <dd>{value < 0 ? "−" : ""}{formatNaira(Math.abs(value))}</dd>
    </div>
  );
}
