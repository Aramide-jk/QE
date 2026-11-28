import { describe, expect, it } from "vitest";
import { validateServiceRequest } from "./service-request-form";

const validRequest = {
  description: "Sealed study notes",
  pickup: "Amina Hall",
  dropoff: "Main Library",
  accepted: true,
  timing: "asap" as const,
  schedule: "",
};

describe("validateServiceRequest", () => {
  it("requires the safety acknowledgement", () => {
    expect(
      validateServiceRequest({ ...validRequest, accepted: false }),
    ).toMatch(/safety policy/i);
  });

  it("requires a window only for scheduled requests", () => {
    expect(
      validateServiceRequest({
        ...validRequest,
        timing: "scheduled",
      }),
    ).toMatch(/service window/i);
    expect(validateServiceRequest(validRequest)).toBeNull();
  });
});
