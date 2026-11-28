import { describe, expect, it } from "vitest";

import { determineCheckoutEligibility } from "./checkout-eligibility";

const openFoodVendor = {
  category: "FOOD_AND_DRINKS",
  isOpen: true,
  autoAcceptOrders: true,
};

describe("determineCheckoutEligibility", () => {
  it("allows express checkout only for an eligible food delivery with runner capacity", () => {
    expect(
      determineCheckoutEligibility({
        vendor: openFoodVendor,
        requestedCatalogItemIds: ["jollof"],
        catalogItems: [{ id: "jollof", isAvailable: true, priceKobo: 250_000 }],
        fulfillmentMode: "DELIVERY",
        hasRunnerCapacity: true,
      }),
    ).toMatchObject({ checkoutMode: "EXPRESS", isExpressEligible: true });
  });

  it("falls back to manual checkout when a safety or fulfillment condition is missing", () => {
    const base = {
      vendor: openFoodVendor,
      requestedCatalogItemIds: ["jollof"],
      catalogItems: [{ id: "jollof", isAvailable: true, priceKobo: 250_000 }],
      fulfillmentMode: "DELIVERY" as const,
    };

    expect(determineCheckoutEligibility(base).checkoutMode).toBe("MANUAL");
    expect(
      determineCheckoutEligibility({
        ...base,
        hasRunnerCapacity: true,
        catalogItems: [
          { id: "jollof", isAvailable: false, priceKobo: 250_000 },
        ],
      }).checkoutMode,
    ).toBe("MANUAL");
    expect(
      determineCheckoutEligibility({
        ...base,
        hasRunnerCapacity: true,
        vendor: { ...openFoodVendor, category: "GROCERIES_AND_SHOPS" },
      }).checkoutMode,
    ).toBe("MANUAL");
  });

  it("does not require runner capacity for pickup", () => {
    expect(
      determineCheckoutEligibility({
        vendor: openFoodVendor,
        requestedCatalogItemIds: ["jollof"],
        catalogItems: [{ id: "jollof", isAvailable: true, priceKobo: 250_000 }],
        fulfillmentMode: "PICKUP",
      }).checkoutMode,
    ).toBe("EXPRESS");
  });
});
