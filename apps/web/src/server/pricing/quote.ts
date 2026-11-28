import "server-only";

export interface QuoteItemOption {
  readonly name: string;
  readonly priceDeltaKobo: number;
}

export interface QuoteItem {
  readonly catalogItemId?: string;
  readonly name: string;
  readonly unitPriceKobo: number;
  readonly quantity: number;
  readonly options?: readonly QuoteItemOption[];
}

export interface QuoteRequest {
  readonly items: readonly QuoteItem[];
  readonly distanceMeters?: number;
  readonly packagingFeeKobo?: number;
  readonly fulfillmentMode?: string;
  readonly tipKobo?: number;
}

export interface QuoteResponse {
  readonly subtotalKobo: number;
  readonly deliveryFeeKobo: number;
  readonly serviceFeeKobo: number;
  readonly packagingFeeKobo: number;
  readonly tipKobo: number;
  readonly totalKobo: number;
  readonly currency: "NGN";
}

export class QuoteValidationError extends Error {
  override readonly name = "QuoteValidationError";
}

const BASE_DELIVERY_FEE_KOBO = 50_000;
const DISTANCE_THRESHOLD_METERS = 2_000;
const INCREMENT_DISTANCE_METERS = 500;
const INCREMENT_FEE_KOBO = 10_000;
const SERVICE_FEE_PERCENT = 0.05;
const MIN_SERVICE_FEE_KOBO = 10_000;
const MAX_SERVICE_FEE_KOBO = 50_000;

function requireNonNegativeInteger(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) {
    throw new QuoteValidationError(
      `${field} must be a non-negative safe integer.`,
    );
  }

  return value;
}

function requirePositiveInteger(value: unknown, field: string): number {
  const result = requireNonNegativeInteger(value, field);
  if (result === 0) {
    throw new QuoteValidationError(`${field} must be greater than 0.`);
  }

  return result;
}

function optionalNonNegativeInteger(value: unknown, field: string): number {
  return value === undefined ? 0 : requireNonNegativeInteger(value, field);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/**
 * Calculates a quote solely from server-authoritative inputs. This function
 * intentionally performs no catalog lookup or persistence; callers must first
 * resolve item prices and availability from an authoritative server repository.
 */
export function calculateQuote(request: QuoteRequest): QuoteResponse {
  if (!isRecord(request)) {
    throw new QuoteValidationError("quote request must be an object.");
  }

  if (!Array.isArray(request.items) || request.items.length === 0) {
    throw new QuoteValidationError("items must contain at least one item.");
  }

  let subtotalKobo = 0;

  for (const [index, item] of request.items.entries()) {
    const itemPrefix = `items[${index}]`;
    if (!isRecord(item)) {
      throw new QuoteValidationError(`${itemPrefix} must be an object.`);
    }
    const unitPriceKobo = requireNonNegativeInteger(
      item.unitPriceKobo,
      `${itemPrefix}.unitPriceKobo`,
    );
    const quantity = requirePositiveInteger(
      item.quantity,
      `${itemPrefix}.quantity`,
    );

    if (item.options !== undefined && !Array.isArray(item.options)) {
      throw new QuoteValidationError(
        `${itemPrefix}.options must be an array when provided.`,
      );
    }

    const optionsTotal = (item.options ?? []).reduce(
      (sum, option, optionIndex) => {
        if (!isRecord(option)) {
          throw new QuoteValidationError(
            `${itemPrefix}.options[${optionIndex}] must be an object.`,
          );
        }
        return (
          sum +
          requireNonNegativeInteger(
            option.priceDeltaKobo,
            `${itemPrefix}.options[${optionIndex}].priceDeltaKobo`,
          )
        );
      },
      0,
    );

    const itemTotal = (unitPriceKobo + optionsTotal) * quantity;
    if (
      !Number.isSafeInteger(itemTotal) ||
      !Number.isSafeInteger(subtotalKobo + itemTotal)
    ) {
      throw new QuoteValidationError(
        "Quote amount exceeds supported integer currency precision.",
      );
    }
    subtotalKobo += itemTotal;
  }

  const isPickup = request.fulfillmentMode?.toUpperCase() === "PICKUP";
  const distanceMeters = optionalNonNegativeInteger(
    request.distanceMeters,
    "distanceMeters",
  );
  const packagingFeeKobo = optionalNonNegativeInteger(
    request.packagingFeeKobo,
    "packagingFeeKobo",
  );
  const requestedTipKobo = optionalNonNegativeInteger(
    request.tipKobo,
    "tipKobo",
  );

  let deliveryFeeKobo = 0;
  let tipKobo = 0;
  if (!isPickup) {
    deliveryFeeKobo = BASE_DELIVERY_FEE_KOBO;
    if (distanceMeters > DISTANCE_THRESHOLD_METERS) {
      const extraMeters = distanceMeters - DISTANCE_THRESHOLD_METERS;
      deliveryFeeKobo +=
        Math.ceil(extraMeters / INCREMENT_DISTANCE_METERS) * INCREMENT_FEE_KOBO;
    }
    tipKobo = requestedTipKobo;
  }

  let serviceFeeKobo = 0;
  if (subtotalKobo > 0) {
    serviceFeeKobo = Math.round(subtotalKobo * SERVICE_FEE_PERCENT);
    serviceFeeKobo = Math.max(
      MIN_SERVICE_FEE_KOBO,
      Math.min(MAX_SERVICE_FEE_KOBO, serviceFeeKobo),
    );
  }

  const totalKobo =
    subtotalKobo +
    deliveryFeeKobo +
    packagingFeeKobo +
    serviceFeeKobo +
    tipKobo;
  if (!Number.isSafeInteger(totalKobo)) {
    throw new QuoteValidationError(
      "Quote total exceeds supported integer currency precision.",
    );
  }

  return {
    subtotalKobo,
    deliveryFeeKobo,
    serviceFeeKobo,
    packagingFeeKobo,
    tipKobo,
    totalKobo,
    currency: "NGN",
  };
}
