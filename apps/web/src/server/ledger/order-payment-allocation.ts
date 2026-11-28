import "server-only";

export interface OrderPaymentAllocationInput {
  readonly orderId: string;
  readonly subtotalKobo: number;
  readonly deliveryFeeKobo: number;
  readonly serviceFeeKobo: number;
  readonly packagingFeeKobo: number;
  readonly tipKobo: number;
  readonly totalKobo: number;
  readonly vendorId?: string;
  readonly runnerId?: string;
}

export type LedgerAccountKind =
  | "CASH_GATEWAY_RECEIVABLE"
  | "VENDOR_PAYABLE"
  | "RUNNER_PAYABLE"
  | "PLATFORM_REVENUE";

export interface JournalLine {
  readonly account: LedgerAccountKind;
  readonly ownerId?: string;
  readonly entry: "DEBIT" | "CREDIT";
  readonly amountKobo: number;
  readonly currency: "NGN";
}

export interface OrderPaymentJournal {
  readonly lines: readonly JournalLine[];
  readonly vendorCommissionKobo: number;
  readonly platformDeliveryCutKobo: number;
  readonly unallocatedRunnerPayableKobo: number;
}

export class LedgerAllocationError extends Error {
  override readonly name = "LedgerAllocationError";
}

const VENDOR_COMMISSION_PERCENT = 0.1;
const PLATFORM_DELIVERY_CUT_PERCENT = 0.15;

function requireNonNegativeInteger(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) {
    throw new LedgerAllocationError(
      `${field} must be a non-negative safe integer.`,
    );
  }
  return value;
}

function sum(
  lines: readonly JournalLine[],
  entry: JournalLine["entry"],
): number {
  return lines
    .filter((line) => line.entry === entry)
    .reduce((total, line) => total + line.amountKobo, 0);
}

/**
 * Produces an append-only balanced journal plan. Persistence, idempotency, and
 * account locking must be performed atomically by a future ledger repository.
 * A runner's amount is accrued to an ownerless runner-payable account until an
 * assignment exists; it must never be silently absorbed as platform revenue.
 */
export function buildOrderPaymentJournal(
  input: OrderPaymentAllocationInput,
): OrderPaymentJournal {
  const subtotalKobo = requireNonNegativeInteger(
    input.subtotalKobo,
    "subtotalKobo",
  );
  const deliveryFeeKobo = requireNonNegativeInteger(
    input.deliveryFeeKobo,
    "deliveryFeeKobo",
  );
  const serviceFeeKobo = requireNonNegativeInteger(
    input.serviceFeeKobo,
    "serviceFeeKobo",
  );
  const packagingFeeKobo = requireNonNegativeInteger(
    input.packagingFeeKobo,
    "packagingFeeKobo",
  );
  const tipKobo = requireNonNegativeInteger(input.tipKobo, "tipKobo");
  const totalKobo = requireNonNegativeInteger(input.totalKobo, "totalKobo");
  const expectedTotal =
    subtotalKobo +
    deliveryFeeKobo +
    serviceFeeKobo +
    packagingFeeKobo +
    tipKobo;

  if (!Number.isSafeInteger(expectedTotal) || expectedTotal !== totalKobo) {
    throw new LedgerAllocationError(
      "totalKobo must equal the immutable order pricing components.",
    );
  }

  const vendorCommissionKobo = input.vendorId
    ? Math.round(subtotalKobo * VENDOR_COMMISSION_PERCENT)
    : 0;
  const vendorPayableKobo = input.vendorId
    ? subtotalKobo + packagingFeeKobo - vendorCommissionKobo
    : 0;
  const platformDeliveryCutKobo = Math.round(
    deliveryFeeKobo * PLATFORM_DELIVERY_CUT_PERCENT,
  );
  const runnerPayableKobo = deliveryFeeKobo - platformDeliveryCutKobo + tipKobo;
  const platformRevenueKobo =
    serviceFeeKobo +
    vendorCommissionKobo +
    platformDeliveryCutKobo +
    (input.vendorId ? 0 : subtotalKobo + packagingFeeKobo);

  const lines: JournalLine[] = [
    {
      account: "CASH_GATEWAY_RECEIVABLE",
      entry: "DEBIT",
      amountKobo: totalKobo,
      currency: "NGN",
    },
  ];

  if (vendorPayableKobo > 0) {
    lines.push({
      account: "VENDOR_PAYABLE",
      ownerId: input.vendorId,
      entry: "CREDIT",
      amountKobo: vendorPayableKobo,
      currency: "NGN",
    });
  }

  if (runnerPayableKobo > 0) {
    lines.push({
      account: "RUNNER_PAYABLE",
      ownerId: input.runnerId,
      entry: "CREDIT",
      amountKobo: runnerPayableKobo,
      currency: "NGN",
    });
  }

  if (platformRevenueKobo > 0) {
    lines.push({
      account: "PLATFORM_REVENUE",
      entry: "CREDIT",
      amountKobo: platformRevenueKobo,
      currency: "NGN",
    });
  }

  if (sum(lines, "DEBIT") !== sum(lines, "CREDIT")) {
    throw new LedgerAllocationError("Journal entries must balance exactly.");
  }

  return {
    lines,
    vendorCommissionKobo,
    platformDeliveryCutKobo,
    unallocatedRunnerPayableKobo: input.runnerId ? 0 : runnerPayableKobo,
  };
}
