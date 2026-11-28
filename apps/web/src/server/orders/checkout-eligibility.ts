import "server-only";

export type CheckoutMode = "EXPRESS" | "MANUAL";
export type FulfillmentMode = "DELIVERY" | "PICKUP";

export interface CheckoutVendor {
  readonly category: string;
  readonly isOpen: boolean;
  readonly autoAcceptOrders: boolean;
}

export interface CheckoutCatalogItem {
  readonly id: string;
  readonly isAvailable: boolean;
  readonly priceKobo: number;
}

export interface CheckoutEligibilityInput {
  readonly vendor?: CheckoutVendor;
  readonly requestedCatalogItemIds: readonly string[];
  readonly catalogItems: readonly CheckoutCatalogItem[];
  readonly fulfillmentMode: FulfillmentMode;
  /** Required only for a delivery express checkout. */
  readonly hasRunnerCapacity?: boolean;
}

export interface CheckoutEligibility {
  readonly checkoutMode: CheckoutMode;
  readonly isExpressEligible: boolean;
  readonly reason: string;
}

const manual = (reason: string): CheckoutEligibility => ({
  checkoutMode: "MANUAL",
  isExpressEligible: false,
  reason,
});

/**
 * Determines checkout mode from server-resolved vendor, catalog, and capacity
 * data. Never call this with browser-provided price, availability, or runner
 * capacity claims.
 */
export function determineCheckoutEligibility(
  input: CheckoutEligibilityInput,
): CheckoutEligibility {
  const { vendor, requestedCatalogItemIds, catalogItems, fulfillmentMode } =
    input;

  if (!vendor) {
    return manual("A vendor-backed order requires merchant confirmation.");
  }

  if (!vendor.isOpen) {
    return manual("Vendor is currently closed.");
  }

  if (vendor.category !== "FOOD_AND_DRINKS") {
    return manual(
      "Service category requires merchant availability confirmation.",
    );
  }

  if (!vendor.autoAcceptOrders) {
    return manual("Kitchen requires manual order and availability acceptance.");
  }

  if (requestedCatalogItemIds.length === 0) {
    return manual("Express checkout requires catalog items.");
  }

  const catalogById = new Map(catalogItems.map((item) => [item.id, item]));
  const allItemsAvailable = requestedCatalogItemIds.every((id) => {
    const item = catalogById.get(id);
    return (
      item &&
      item.isAvailable &&
      Number.isSafeInteger(item.priceKobo) &&
      item.priceKobo > 0
    );
  });

  if (!allItemsAvailable) {
    return manual(
      "One or more items require merchant availability confirmation.",
    );
  }

  if (fulfillmentMode === "DELIVERY" && input.hasRunnerCapacity !== true) {
    return manual("Delivery runner capacity is currently unavailable.");
  }

  return {
    checkoutMode: "EXPRESS",
    isExpressEligible: true,
    reason:
      "Kitchen is open, has automatic acceptance, and can fulfill this order.",
  };
}
