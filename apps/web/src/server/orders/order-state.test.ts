import { describe, expect, it } from "vitest";

import {
  assertOrderTransition,
  canTransitionOrder,
  isTerminalOrderStatus,
  OrderTransitionError,
} from "./order-state";

describe("order lifecycle state machine", () => {
  it("allows the documented commerce progression", () => {
    expect(
      canTransitionOrder("SUBMITTED", "AWAITING_VENDOR_CONFIRMATION"),
    ).toBe(true);
    expect(
      canTransitionOrder("PRICE_REVISION_REQUESTED", "AWAITING_PAYMENT"),
    ).toBe(true);
    expect(canTransitionOrder("READY_FOR_PICKUP", "RUNNER_ASSIGNED")).toBe(
      true,
    );
    expect(canTransitionOrder("IN_TRANSIT", "DELIVERED")).toBe(true);
  });

  it("permits an idempotent request for the current state", () => {
    expect(canTransitionOrder("PREPARING", "PREPARING")).toBe(true);
  });

  it("rejects skipped and terminal-state transitions", () => {
    expect(() => assertOrderTransition("SUBMITTED", "DELIVERED")).toThrow(
      OrderTransitionError,
    );
    expect(() => assertOrderTransition("DELIVERED", "PREPARING")).toThrow(
      OrderTransitionError,
    );
    expect(() => assertOrderTransition("UNKNOWN", "SUBMITTED")).toThrow(
      OrderTransitionError,
    );
  });

  it("identifies terminal states", () => {
    expect(isTerminalOrderStatus("DELIVERED")).toBe(true);
    expect(isTerminalOrderStatus("CANCELLED")).toBe(true);
    expect(isTerminalOrderStatus("PREPARING")).toBe(false);
  });
});
