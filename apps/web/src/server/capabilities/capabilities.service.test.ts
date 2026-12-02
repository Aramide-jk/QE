import { describe, expect, it } from "vitest";

import { getPrototypeCapabilities } from "./capabilities.service";

describe("getPrototypeCapabilities", () => {
  it("reports only reviewed, bounded prototype capabilities as limited", () => {
    const capabilities = getPrototypeCapabilities();

    expect(capabilities.mode).toBe("prototype");
    expect(capabilities.operations).toEqual({
      payment: expect.objectContaining({ state: "unavailable" }),
      settlement: expect.objectContaining({ state: "unavailable" }),
      payout: expect.objectContaining({ state: "unavailable" }),
      gasOrdering: expect.objectContaining({ state: "unavailable" }),
      orderMutation: expect.objectContaining({ state: "limited" }),
      inquiryMutation: expect.objectContaining({ state: "limited" }),
      orderChatPersistence: expect.objectContaining({ state: "unavailable" }),
      pushNotificationDelivery: expect.objectContaining({ state: "unavailable" }),
      dispatchMutation: expect.objectContaining({ state: "unavailable" }),
      storageMutation: expect.objectContaining({ state: "unavailable" }),
    });
  });
});
