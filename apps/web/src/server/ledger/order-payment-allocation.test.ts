import { describe, expect, it } from "vitest";

import {
  buildOrderPaymentJournal,
  LedgerAllocationError,
} from "./order-payment-allocation";

describe("buildOrderPaymentJournal", () => {
  it("creates a balanced vendor-delivery journal in integer kobo", () => {
    const journal = buildOrderPaymentJournal({
      orderId: "order-1",
      subtotalKobo: 300_000,
      deliveryFeeKobo: 50_000,
      packagingFeeKobo: 10_000,
      serviceFeeKobo: 15_000,
      tipKobo: 20_000,
      totalKobo: 395_000,
      vendorId: "vendor-1",
      runnerId: "runner-1",
    });

    const debits = journal.lines
      .filter((line) => line.entry === "DEBIT")
      .reduce((sum, line) => sum + line.amountKobo, 0);
    const credits = journal.lines
      .filter((line) => line.entry === "CREDIT")
      .reduce((sum, line) => sum + line.amountKobo, 0);

    expect(debits).toBe(395_000);
    expect(credits).toBe(debits);
    expect(journal.vendorCommissionKobo).toBe(30_000);
    expect(journal.platformDeliveryCutKobo).toBe(7_500);
  });

  it("accrues runner value instead of losing it before assignment", () => {
    const journal = buildOrderPaymentJournal({
      orderId: "order-2",
      subtotalKobo: 100_000,
      deliveryFeeKobo: 50_000,
      packagingFeeKobo: 0,
      serviceFeeKobo: 10_000,
      tipKobo: 20_000,
      totalKobo: 180_000,
      vendorId: "vendor-1",
    });

    expect(journal.unallocatedRunnerPayableKobo).toBe(62_500);
    expect(journal.lines).toContainEqual(
      expect.objectContaining({
        account: "RUNNER_PAYABLE",
        ownerId: undefined,
        amountKobo: 62_500,
      }),
    );
  });

  it("rejects a total that does not match its immutable pricing components", () => {
    expect(() =>
      buildOrderPaymentJournal({
        orderId: "order-3",
        subtotalKobo: 100,
        deliveryFeeKobo: 0,
        packagingFeeKobo: 0,
        serviceFeeKobo: 0,
        tipKobo: 0,
        totalKobo: 99,
      }),
    ).toThrow(LedgerAllocationError);
  });
});
