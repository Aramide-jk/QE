import { describe, expect, it } from "vitest";
import { initialBuyerDemoState } from "./fixtures";
import {
  buyerDemoReducer,
  calculateRunnerPayoutBreakdown,
} from "./reducer";

function payoutReadyState() {
  return {
    ...initialBuyerDemoState,
    runnerProfile: {
      ...initialBuyerDemoState.runnerProfile,
      wallet: { ...initialBuyerDemoState.runnerProfile.wallet, payouts: [] },
    },
  };
}

describe("buyerDemoReducer", () => {
  it("keeps carts single-vendor", () => {
    const first = buyerDemoReducer(initialBuyerDemoState, {
      type: "ADD_CART_ITEM",
      item: {
        id: "one",
        productId: "one",
        vendorId: "vendor-one",
        vendorName: "Vendor One",
        name: "One",
        image: "/one.webp",
        unitPriceMinor: 10000,
        quantity: 1,
        options: [],
      },
    });
    const second = buyerDemoReducer(first, {
      type: "ADD_CART_ITEM",
      item: {
        id: "two",
        productId: "two",
        vendorId: "vendor-two",
        vendorName: "Vendor Two",
        name: "Two",
        image: "/two.webp",
        unitPriceMinor: 20000,
        quantity: 1,
        options: [],
      },
    });
    expect(second.cart).toHaveLength(1);
    expect(second.cart[0].vendorId).toBe("vendor-two");
  });

  it("creates a pending original-method refund when an order is cancelled", () => {
    const baseState = {
      ...initialBuyerDemoState,
      orders: initialBuyerDemoState.orders.map((order) =>
        order.id === "QE-23984"
          ? {
              ...order,
              status: "active" as const,
              lifecycleStage: "payment_confirmed" as const,
            }
          : order,
      ),
    };
    const next = buyerDemoReducer(baseState, {
      type: "CANCEL_ORDER",
      orderId: "QE-23984",
      occurredAt: "2026-10-24T12:00:00.000Z",
    });
    expect(next.orders.find((order) => order.id === "QE-23984")?.status).toBe(
      "cancelled",
    );
    expect(next.walletActivities[0]).toMatchObject({
      kind: "refund",
      orderId: "QE-23984",
      status: "pending",
    });
  });

  it("keeps gas eligibility separate from standard runner services", () => {
    const updated = buyerDemoReducer(initialBuyerDemoState, {
      type: "UPDATE_RUNNER_WORK",
      work: { services: ["food", "package"] },
    });
    expect(updated.runnerProfile.work.services).toEqual(["food", "package"]);
    expect(updated.runnerProfile.work.gasStatus).toBe("not_qualified");

    const requested = buyerDemoReducer(updated, {
      type: "REQUEST_GAS_ELIGIBILITY",
    });
    expect(requested.runnerProfile.work.gasStatus).toBe("pending");
  });

  it("masks an edited payout destination and requires verification again", () => {
    const next = buyerDemoReducer(initialBuyerDemoState, {
      type: "UPDATE_RUNNER_PAYOUT",
      payout: {
        bank: "Access Bank",
        accountName: "AMINA YUSUF",
        last4: "4321",
        schedule: "weekly",
      },
    });
    expect(next.runnerProfile.payout).toMatchObject({
      bank: "Access Bank",
      last4: "4321",
      status: "pending",
    });
    expect(JSON.stringify(next.runnerProfile.payout)).not.toContain(
      "1234564321",
    );

    const verified = buyerDemoReducer(next, {
      type: "VERIFY_RUNNER_PAYOUT",
    });
    expect(verified.runnerProfile.payout.status).toBe("verified");
  });

  it("reserves a partial payout with an immutable fee snapshot", () => {
    const next = buyerDemoReducer(payoutReadyState(), {
      type: "REQUEST_RUNNER_PAYOUT",
      id: "payout-test",
      amountMinor: 100000,
      requestedAt: "2026-10-27T09:00:00.000Z",
    });
    expect(next.runnerProfile.wallet.availableMinor).toBe(580000);
    expect(next.runnerProfile.wallet.payouts[0]).toMatchObject({
      id: "payout-test",
      amountMinor: 100000,
      grossAmountMinor: 100000,
      platformFeeMinor: 5000,
      otherChargesMinor: 0,
      netAmountMinor: 95000,
      status: "pending",
      feePolicySnapshot: { policyVersion: 1, percentageBasisPoints: 300 },
    });
  });

  it("applies configured fee floors and caps using integer minor units", () => {
    const policy = initialBuyerDemoState.runnerPayoutFeePolicy;
    expect(calculateRunnerPayoutBreakdown(50000, policy)).toMatchObject({
      platformFeeMinor: 5000,
      netAmountMinor: 45000,
    });
    expect(calculateRunnerPayoutBreakdown(3000000, policy)).toMatchObject({
      platformFeeMinor: 50000,
      netAmountMinor: 2950000,
    });
    expect(calculateRunnerPayoutBreakdown(100, policy)).toMatchObject({
      platformFeeMinor: 100,
      netAmountMinor: 0,
    });
  });

  it("records a future policy without applying it before its effective time", () => {
    const futureEffectiveAt = "2026-11-01T00:00:00.000Z";
    const scheduled = buyerDemoReducer(payoutReadyState(), {
      type: "UPDATE_RUNNER_PAYOUT_FEE_POLICY",
      policy: {
        ...initialBuyerDemoState.runnerPayoutFeePolicy,
        id: "runner-payout-fee-v2",
        version: 2,
        percentageBasisPoints: 500,
        effectiveAt: futureEffectiveAt,
      },
      changedAt: "2026-10-30T09:00:00.000Z",
    });
    expect(scheduled.runnerPayoutFeePolicy.version).toBe(1);

    const beforeEffective = buyerDemoReducer(scheduled, {
      type: "REQUEST_RUNNER_PAYOUT",
      id: "before-effective",
      amountMinor: 100000,
      requestedAt: "2026-10-30T10:00:00.000Z",
    });
    expect(beforeEffective.runnerProfile.wallet.payouts[0].feePolicySnapshot)
      .toMatchObject({ policyVersion: 1, percentageBasisPoints: 300 });

    const afterEffective = buyerDemoReducer(scheduled, {
      type: "REQUEST_RUNNER_PAYOUT",
      id: "after-effective",
      amountMinor: 100000,
      requestedAt: "2026-11-01T10:00:00.000Z",
    });
    expect(afterEffective.runnerProfile.wallet.payouts[0].feePolicySnapshot)
      .toMatchObject({ policyVersion: 2, percentageBasisPoints: 500 });
  });

  it("allows a full payout but rejects invalid, insufficient and duplicate requests", () => {
    const ready = payoutReadyState();
    const full = buyerDemoReducer(ready, {
      type: "REQUEST_RUNNER_PAYOUT",
      id: "full-payout",
      amountMinor: ready.runnerProfile.wallet.availableMinor,
      requestedAt: "2026-10-27T09:00:00.000Z",
    });
    expect(full.runnerProfile.wallet.availableMinor).toBe(0);

    const belowMinimum = buyerDemoReducer(ready, {
      type: "REQUEST_RUNNER_PAYOUT",
      id: "below-minimum",
      amountMinor: 49999,
      requestedAt: "2026-10-27T09:00:00.000Z",
    });
    const insufficient = buyerDemoReducer(ready, {
      type: "REQUEST_RUNNER_PAYOUT",
      id: "insufficient",
      amountMinor: 680001,
      requestedAt: "2026-10-27T09:00:00.000Z",
    });
    expect(belowMinimum).toBe(ready);
    expect(insufficient).toBe(ready);

    const duplicate = buyerDemoReducer(full, {
      type: "REQUEST_RUNNER_PAYOUT",
      id: "second-payout",
      amountMinor: 50000,
      requestedAt: "2026-10-27T09:01:00.000Z",
    });
    expect(duplicate).toBe(full);
  });

  it("retains the confirmed policy snapshot after an Admin policy change", () => {
    const requested = buyerDemoReducer(payoutReadyState(), {
      type: "REQUEST_RUNNER_PAYOUT",
      id: "snapshot-payout",
      amountMinor: 100000,
      requestedAt: "2026-10-27T09:00:00.000Z",
    });
    const updated = buyerDemoReducer(requested, {
      type: "UPDATE_RUNNER_PAYOUT_FEE_POLICY",
      policy: {
        ...requested.runnerPayoutFeePolicy,
        id: "runner-payout-fee-v2",
        version: 2,
        percentageBasisPoints: 500,
        effectiveAt: "2026-10-28T00:00:00.000Z",
      },
      changedAt: "2026-10-28T00:00:00.000Z",
    });
    expect(updated.runnerPayoutFeePolicy.version).toBe(2);
    expect(updated.runnerPayoutFeePolicyHistory).toHaveLength(2);
    expect(updated.runnerProfile.wallet.payouts[0].feePolicySnapshot).toMatchObject({
      policyId: "runner-payout-fee-v1",
      policyVersion: 1,
      percentageBasisPoints: 300,
    });
  });

  it("restores a failed or reversed payout gross amount exactly once", () => {
    const requested = buyerDemoReducer(payoutReadyState(), {
      type: "REQUEST_RUNNER_PAYOUT",
      id: "recovery-payout",
      amountMinor: 100000,
      requestedAt: "2026-10-27T09:00:00.000Z",
    });
    const processing = buyerDemoReducer(requested, {
      type: "SET_RUNNER_PAYOUT_STATUS",
      payoutId: "recovery-payout",
      status: "processing",
      occurredAt: "2026-10-27T09:01:00.000Z",
    });
    const failed = buyerDemoReducer(processing, {
      type: "SET_RUNNER_PAYOUT_STATUS",
      payoutId: "recovery-payout",
      status: "failed",
      occurredAt: "2026-10-27T09:02:00.000Z",
    });
    expect(failed.runnerProfile.wallet.availableMinor).toBe(680000);
    expect(failed.runnerProfile.wallet.payouts[0]).toMatchObject({
      status: "failed",
      restoredAt: "2026-10-27T09:02:00.000Z",
      platformFeeMinor: 5000,
    });
    expect(
      buyerDemoReducer(failed, {
        type: "SET_RUNNER_PAYOUT_STATUS",
        payoutId: "recovery-payout",
        status: "failed",
        occurredAt: "2026-10-27T09:03:00.000Z",
      }),
    ).toBe(failed);

    const paid = buyerDemoReducer(processing, {
      type: "SET_RUNNER_PAYOUT_STATUS",
      payoutId: "recovery-payout",
      status: "paid",
      occurredAt: "2026-10-27T09:02:00.000Z",
    });
    const reversed = buyerDemoReducer(paid, {
      type: "SET_RUNNER_PAYOUT_STATUS",
      payoutId: "recovery-payout",
      status: "reversed",
      occurredAt: "2026-10-27T09:03:00.000Z",
    });
    expect(reversed.runnerProfile.wallet.availableMinor).toBe(680000);
    expect(reversed.runnerProfile.wallet.payouts[0].status).toBe("reversed");
  });

  it("does not create payouts to an unverified destination", () => {
    const pending = buyerDemoReducer(initialBuyerDemoState, {
      type: "UPDATE_RUNNER_PAYOUT",
      payout: {
        bank: "UBA",
        accountName: "AMINA YUSUF",
        last4: "9876",
        schedule: "daily",
      },
    });
    const next = buyerDemoReducer(pending, {
      type: "REQUEST_RUNNER_PAYOUT",
      id: "blocked",
      amountMinor: 100000,
      requestedAt: "2026-10-27T09:00:00.000Z",
    });
    expect(next).toBe(pending);
  });

  it("rejects non-finite payout amounts", () => {
    const next = buyerDemoReducer(initialBuyerDemoState, {
      type: "REQUEST_RUNNER_PAYOUT",
      id: "invalid",
      amountMinor: Number.NaN,
      requestedAt: "2026-10-27T09:00:00.000Z",
    });
    expect(next).toBe(initialBuyerDemoState);
  });
});
