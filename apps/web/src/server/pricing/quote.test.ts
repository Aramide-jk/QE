import { describe, expect, it } from "vitest";

import { calculateQuote, QuoteValidationError } from "./quote";

describe("calculateQuote", () => {
  it("preserves the existing delivery quote calculation in integer kobo", () => {
    expect(
      calculateQuote({
        items: [
          {
            name: "Jollof",
            unitPriceKobo: 250_000,
            quantity: 2,
            options: [{ name: "Beef", priceDeltaKobo: 50_000 }],
          },
        ],
        distanceMeters: 1_200,
        packagingFeeKobo: 10_000,
      }),
    ).toEqual({
      subtotalKobo: 600_000,
      deliveryFeeKobo: 50_000,
      serviceFeeKobo: 30_000,
      packagingFeeKobo: 10_000,
      tipKobo: 0,
      totalKobo: 690_000,
      currency: "NGN",
    });
  });

  it("keeps pickup isolated from runner delivery fees and tips", () => {
    const quote = calculateQuote({
      items: [{ name: "Burger", unitPriceKobo: 150_000, quantity: 2 }],
      distanceMeters: 4_000,
      packagingFeeKobo: 5_000,
      fulfillmentMode: "PICKUP",
      tipKobo: 25_000,
    });

    expect(quote.deliveryFeeKobo).toBe(0);
    expect(quote.tipKobo).toBe(0);
    expect(quote.totalKobo).toBe(320_000);
  });

  it("adds 100 naira for each started 500 metre increment after two kilometres", () => {
    expect(
      calculateQuote({
        items: [{ name: "Snack", unitPriceKobo: 100_000, quantity: 1 }],
        distanceMeters: 3_500,
      }).deliveryFeeKobo,
    ).toBe(80_000);
  });

  it("rejects malformed minor-unit amounts and quantities instead of coercing them", () => {
    expect(() => calculateQuote({ items: [] })).toThrow(QuoteValidationError);
    expect(() =>
      calculateQuote({
        items: [{ name: "Bad", unitPriceKobo: 12.5, quantity: 1 }],
      }),
    ).toThrow(QuoteValidationError);
    expect(() =>
      calculateQuote({
        items: [{ name: "Bad", unitPriceKobo: 100, quantity: 0 }],
      }),
    ).toThrow(QuoteValidationError);
    expect(() =>
      calculateQuote({
        items: [{ name: "Bad", unitPriceKobo: 100, quantity: 1 }],
        tipKobo: -1,
      }),
    ).toThrow(QuoteValidationError);
  });
});
