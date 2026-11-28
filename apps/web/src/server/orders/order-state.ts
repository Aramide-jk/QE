import "server-only";

export const ORDER_STATUSES = [
  "DRAFT",
  "SUBMITTED",
  "AWAITING_VENDOR_CONFIRMATION",
  "PRICE_REVISION_REQUESTED",
  "PAYMENT_REQUIRED",
  "AWAITING_PAYMENT",
  "PAYMENT_CONFIRMED",
  "CONFIRMED",
  "PREPARING",
  "PACKING",
  "READY_FOR_PICKUP",
  "RUNNER_ASSIGNED",
  "IN_TRANSIT",
  "DELIVERED",
  "CANCELLED",
  "REJECTED",
  "EXPIRED",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export class OrderTransitionError extends Error {
  override readonly name = "OrderTransitionError";
}

const transitions: Readonly<Record<OrderStatus, readonly OrderStatus[]>> = {
  DRAFT: ["SUBMITTED", "CANCELLED"],
  SUBMITTED: ["AWAITING_VENDOR_CONFIRMATION", "AWAITING_PAYMENT", "CANCELLED"],
  AWAITING_VENDOR_CONFIRMATION: [
    "PRICE_REVISION_REQUESTED",
    "PAYMENT_REQUIRED",
    "AWAITING_PAYMENT",
    "CANCELLED",
    "REJECTED",
  ],
  PRICE_REVISION_REQUESTED: [
    "AWAITING_PAYMENT",
    "PAYMENT_REQUIRED",
    "CANCELLED",
    "REJECTED",
  ],
  PAYMENT_REQUIRED: ["AWAITING_PAYMENT", "CONFIRMED", "CANCELLED", "EXPIRED"],
  AWAITING_PAYMENT: ["CONFIRMED", "PREPARING", "CANCELLED", "EXPIRED"],
  PAYMENT_CONFIRMED: ["CONFIRMED", "PREPARING", "CANCELLED"],
  CONFIRMED: ["PREPARING", "PACKING", "READY_FOR_PICKUP", "CANCELLED"],
  PREPARING: ["PACKING", "READY_FOR_PICKUP", "CANCELLED"],
  PACKING: ["READY_FOR_PICKUP", "CANCELLED"],
  READY_FOR_PICKUP: ["RUNNER_ASSIGNED", "IN_TRANSIT", "DELIVERED", "CANCELLED"],
  RUNNER_ASSIGNED: ["IN_TRANSIT", "CANCELLED"],
  IN_TRANSIT: ["DELIVERED", "CANCELLED"],
  DELIVERED: [],
  CANCELLED: [],
  REJECTED: [],
  EXPIRED: [],
};

function isOrderStatus(value: string): value is OrderStatus {
  return (ORDER_STATUSES as readonly string[]).includes(value);
}

export function canTransitionOrder(
  current: OrderStatus,
  next: OrderStatus,
): boolean {
  return current === next || transitions[current].includes(next);
}

/**
 * Validates the lifecycle transition only. Authorization, payment evidence,
 * inventory release, audit persistence, and outbox writes remain mandatory
 * concerns of a future transactional order service.
 */
export function assertOrderTransition(
  current: string,
  next: string,
): asserts next is OrderStatus {
  if (!isOrderStatus(current) || !isOrderStatus(next)) {
    throw new OrderTransitionError("Order status is not recognized.");
  }

  if (!canTransitionOrder(current, next)) {
    throw new OrderTransitionError(
      `Invalid order transition from ${current} to ${next}.`,
    );
  }
}

export function isTerminalOrderStatus(status: OrderStatus): boolean {
  return transitions[status].length === 0;
}
