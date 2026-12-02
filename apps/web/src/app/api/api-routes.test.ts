import { describe, expect, it } from "vitest";

import { GET as getCapabilities } from "./capabilities/route";
import { GET as getHealth } from "./health/route";

describe("prototype API routes", () => {
  it("returns a non-cacheable application liveness response", async () => {
    const response = await getHealth();

    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("no-store, max-age=0");
    await expect(response.json()).resolves.toEqual({
      status: "ok",
      service: "quickerrand-web-api",
      mode: "prototype",
    });
  });

  it("reports sensitive marketplace operations as unavailable", async () => {
    const response = await getCapabilities();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("no-store, max-age=0");
    expect(body.mode).toBe("prototype");
    expect(body.operations.payment.state).toBe("unavailable");
    expect(body.operations.settlement.state).toBe("unavailable");
    expect(body.operations.payout.state).toBe("unavailable");
    expect(body.operations.gasOrdering.state).toBe("unavailable");
    expect(body.operations.orderMutation.state).toBe("limited");
    expect(body.operations.inquiryMutation.state).toBe("limited");
    expect(body.operations.orderChatPersistence.state).toBe("unavailable");
    expect(body.operations.pushNotificationDelivery.state).toBe("unavailable");
    expect(body.operations.dispatchMutation.state).toBe("unavailable");
    expect(body.operations.storageMutation.state).toBe("unavailable");
  });
});
