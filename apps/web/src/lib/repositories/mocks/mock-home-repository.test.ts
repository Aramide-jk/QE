import { describe, expect, it } from "vitest";
import { MockHomeRepository } from "./mock-home-repository";
describe("MockHomeRepository", () => {
  it("returns all seven services with pharmacy available and gated services explicit", async () => {
    const data = await new MockHomeRepository().getHome();
    expect(data.services).toHaveLength(7);
    expect(data.services.find((s) => s.id === "pharmacy")?.availability).toBe(
      "available",
    );
    expect(data.services.find((s) => s.id === "gas")?.availability).toBe(
      "compliance-gated",
    );
    expect(data.services.find((s) => s.id === "laundry")?.availability).toBe(
      "later",
    );
  });
  it("returns defensive copies", async () => {
    const repo = new MockHomeRepository();
    const first = await repo.getHome();
    first.user.firstName = "Changed";
    expect((await repo.getHome()).user.firstName).toBe("Amina");
  });

  it.each([
    ["2026-01-01T10:59:00.000Z", "Good morning"],
    ["2026-01-01T11:00:00.000Z", "Good afternoon"],
    ["2026-01-01T15:59:00.000Z", "Good afternoon"],
    ["2026-01-01T16:00:00.000Z", "Good evening"],
  ] as const)("uses Lagos time for %s", async (instant, expected) => {
    const repo = new MockHomeRepository(() => new Date(instant));
    expect((await repo.getHome()).user.greeting).toBe(expected);
  });
});
