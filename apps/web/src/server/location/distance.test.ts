import { describe, expect, it } from "vitest";

import {
  calculateDistanceMeters,
  CoordinatesValidationError,
} from "./distance";

describe("calculateDistanceMeters", () => {
  it("returns zero for the same point", () => {
    expect(
      calculateDistanceMeters(
        { latitude: 11.1523, longitude: 7.6489 },
        { latitude: 11.1523, longitude: 7.6489 },
      ),
    ).toBe(0);
  });

  it("returns a whole-metre campus distance", () => {
    expect(
      calculateDistanceMeters(
        { latitude: 11.152, longitude: 7.649 },
        { latitude: 11.155, longitude: 7.647 },
      ),
    ).toBeGreaterThan(0);
  });

  it("rejects invalid coordinates", () => {
    expect(() =>
      calculateDistanceMeters(
        { latitude: 91, longitude: 7.649 },
        { latitude: 11.155, longitude: 7.647 },
      ),
    ).toThrow(CoordinatesValidationError);
  });
});
