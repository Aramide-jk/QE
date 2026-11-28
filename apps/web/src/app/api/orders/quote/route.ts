import { NextResponse } from "next/server";

import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { calculateDistanceMeters } from "@/server/location/distance";
import { determineCheckoutEligibility } from "@/server/orders/checkout-eligibility";
import { calculateQuote, QuoteValidationError } from "@/server/pricing/quote";
import { NO_STORE_HEADERS } from "@/server/http/no-store";

interface QuoteItemInput {
  readonly catalogItemId: string;
  readonly quantity: number;
}

interface QuoteRequestBody {
  readonly vendorId: string;
  readonly fulfillmentMode: "DELIVERY" | "PICKUP";
  readonly pickup: { readonly latitude: number; readonly longitude: number };
  readonly dropoff: { readonly latitude: number; readonly longitude: number };
  readonly items: readonly QuoteItemInput[];
  readonly packagingFeeKobo?: number;
  readonly tipKobo?: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseQuoteRequest(value: unknown): QuoteRequestBody {
  if (
    !isRecord(value) ||
    !Array.isArray(value.items) ||
    value.items.length === 0
  ) {
    throw new QuoteValidationError(
      "A quote requires at least one catalog item.",
    );
  }

  if (typeof value.vendorId !== "string" || !value.vendorId) {
    throw new QuoteValidationError("vendorId is required.");
  }

  if (
    value.fulfillmentMode !== "DELIVERY" &&
    value.fulfillmentMode !== "PICKUP"
  ) {
    throw new QuoteValidationError(
      "fulfillmentMode must be DELIVERY or PICKUP.",
    );
  }

  if (!isRecord(value.pickup) || !isRecord(value.dropoff)) {
    throw new QuoteValidationError(
      "pickup and dropoff coordinates are required.",
    );
  }
  const pickupLatitude = value.pickup.latitude;
  const pickupLongitude = value.pickup.longitude;
  const dropoffLatitude = value.dropoff.latitude;
  const dropoffLongitude = value.dropoff.longitude;
  if (
    typeof pickupLatitude !== "number" ||
    typeof pickupLongitude !== "number" ||
    typeof dropoffLatitude !== "number" ||
    typeof dropoffLongitude !== "number"
  ) {
    throw new QuoteValidationError("Coordinates must be numbers.");
  }

  const items = value.items.map((item, index) => {
    if (
      !isRecord(item) ||
      typeof item.catalogItemId !== "string" ||
      !item.catalogItemId
    ) {
      throw new QuoteValidationError(
        `items[${index}].catalogItemId is required.`,
      );
    }
    if (
      typeof item.quantity !== "number" ||
      !Number.isSafeInteger(item.quantity) ||
      item.quantity < 1
    ) {
      throw new QuoteValidationError(
        `items[${index}].quantity must be a positive integer.`,
      );
    }
    return { catalogItemId: item.catalogItemId, quantity: item.quantity };
  });

  return {
    vendorId: value.vendorId,
    fulfillmentMode: value.fulfillmentMode,
    pickup: {
      latitude: pickupLatitude,
      longitude: pickupLongitude,
    },
    dropoff: {
      latitude: dropoffLatitude,
      longitude: dropoffLongitude,
    },
    items,
    packagingFeeKobo: value.packagingFeeKobo as number | undefined,
    tipKobo: value.tipKobo as number | undefined,
  };
}

export async function POST(request: Request) {
  if (!getSupabasePublicConfig()) {
    return NextResponse.json(
      {
        error: {
          code: "SUPABASE_NOT_CONFIGURED",
          message: "Quotes are not configured.",
        },
      },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  }

  try {
    const body = parseQuoteRequest(await request.json());
    const supabase = await createSupabaseServerClient();
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData.user) {
      return NextResponse.json(
        {
          error: {
            code: "UNAUTHENTICATED",
            message: "Authentication is required.",
          },
        },
        { status: 401, headers: NO_STORE_HEADERS },
      );
    }

    const { data: vendor, error: vendorError } = await supabase
      .from("vendors")
      .select("id, category, is_open, auto_accept_orders")
      .eq("id", body.vendorId)
      .maybeSingle();
    if (vendorError || !vendor) {
      return NextResponse.json(
        {
          error: {
            code: "VENDOR_NOT_FOUND",
            message: "Vendor is unavailable.",
          },
        },
        { status: 404, headers: NO_STORE_HEADERS },
      );
    }

    const itemIds = [...new Set(body.items.map((item) => item.catalogItemId))];
    const { data: catalogItems, error: catalogError } = await supabase
      .from("catalog_items")
      .select("id, name, price_kobo, is_available")
      .eq("vendor_id", vendor.id)
      .in("id", itemIds);
    if (
      catalogError ||
      !catalogItems ||
      catalogItems.length !== itemIds.length
    ) {
      return NextResponse.json(
        {
          error: {
            code: "CATALOG_ITEM_UNAVAILABLE",
            message: "One or more catalog items are unavailable.",
          },
        },
        { status: 409, headers: NO_STORE_HEADERS },
      );
    }

    const catalogById = new Map(catalogItems.map((item) => [item.id, item]));
    const distanceMeters = calculateDistanceMeters(body.pickup, body.dropoff);
    const quote = calculateQuote({
      items: body.items.map((item) => {
        const catalogItem = catalogById.get(item.catalogItemId);
        if (!catalogItem) {
          throw new QuoteValidationError("Catalog item is unavailable.");
        }
        return {
          catalogItemId: catalogItem.id,
          name: catalogItem.name,
          unitPriceKobo: Number(catalogItem.price_kobo),
          quantity: item.quantity,
        };
      }),
      distanceMeters,
      packagingFeeKobo: body.packagingFeeKobo,
      fulfillmentMode: body.fulfillmentMode,
      tipKobo: body.tipKobo,
    });

    const checkout = determineCheckoutEligibility({
      vendor: {
        category: vendor.category,
        isOpen: vendor.is_open,
        autoAcceptOrders: vendor.auto_accept_orders,
      },
      requestedCatalogItemIds: itemIds,
      catalogItems: catalogItems.map((item) => ({
        id: item.id,
        isAvailable: item.is_available,
        priceKobo: Number(item.price_kobo),
      })),
      fulfillmentMode: body.fulfillmentMode,
      // No capacity source has migrated yet. Delivery must therefore retain the
      // safer manual-confirmation path until dispatch capacity is authoritative.
      hasRunnerCapacity: false,
    });

    return NextResponse.json(
      {
        quote,
        checkout,
        distanceMeters,
        quoteStatus: "PREVIEW_ONLY",
        notice:
          "This quote is not a payment authorization or an order reservation.",
      },
      { headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    if (error instanceof QuoteValidationError) {
      return NextResponse.json(
        { error: { code: "INVALID_QUOTE_REQUEST", message: error.message } },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }

    return NextResponse.json(
      {
        error: {
          code: "QUOTE_UNAVAILABLE",
          message: "Quote calculation is unavailable.",
        },
      },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  }
}
