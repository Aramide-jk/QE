import { NextResponse } from "next/server";

import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { NO_STORE_HEADERS } from "@/server/http/no-store";
import {
  type PersistedOrder,
  type PersistedOrderLine,
  type PersistedVendorSummary,
  toOrderResponse,
} from "@/server/orders/order-response";


interface OrderItemInput {
  readonly catalogItemId: string;
  readonly quantity: number;
}

interface OrderRequestBody {
  readonly vendorId: string;
  readonly fulfillmentMode: "DELIVERY" | "PICKUP";
  readonly pickupAddressText: string;
  readonly dropoffAddressText: string;
  readonly pickup: { readonly latitude: number; readonly longitude: number };
  readonly dropoff: { readonly latitude: number; readonly longitude: number };
  readonly items: readonly OrderItemInput[];
  readonly tipKobo?: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseOrderRequest(value: unknown): OrderRequestBody {
  if (
    !isRecord(value) ||
    !Array.isArray(value.items) ||
    value.items.length === 0
  ) {
    throw new Error("An order requires at least one catalog item.");
  }
  if (typeof value.vendorId !== "string" || !value.vendorId) {
    throw new Error("vendorId is required.");
  }
  if (
    value.fulfillmentMode !== "DELIVERY" &&
    value.fulfillmentMode !== "PICKUP"
  ) {
    throw new Error("fulfillmentMode must be DELIVERY or PICKUP.");
  }
  if (
    typeof value.pickupAddressText !== "string" ||
    !value.pickupAddressText.trim() ||
    typeof value.dropoffAddressText !== "string" ||
    !value.dropoffAddressText.trim()
  ) {
    throw new Error("Pickup and dropoff details are required.");
  }

  // Accept the legacy screen payload during the incremental migration. Prices,
  // service type, and checkout mode from that payload are deliberately ignored:
  // the database procedure derives them from approved vendor/catalog records.
  const pickupInput = isRecord(value.pickup) ? value.pickup : value;
  const dropoffInput = isRecord(value.dropoff) ? value.dropoff : value;
  const pickupLatitude = pickupInput.latitude ?? value.pickupLatitude;
  const pickupLongitude = pickupInput.longitude ?? value.pickupLongitude;
  const dropoffLatitude = dropoffInput.latitude ?? value.dropoffLatitude;
  const dropoffLongitude = dropoffInput.longitude ?? value.dropoffLongitude;
  if (
    typeof pickupLatitude !== "number" ||
    typeof pickupLongitude !== "number" ||
    typeof dropoffLatitude !== "number" ||
    typeof dropoffLongitude !== "number"
  ) {
    throw new Error("Coordinates must be numbers.");
  }
  if (
    !Number.isFinite(pickupLatitude) ||
    !Number.isFinite(pickupLongitude) ||
    !Number.isFinite(dropoffLatitude) ||
    !Number.isFinite(dropoffLongitude) ||
    pickupLatitude < -90 ||
    pickupLatitude > 90 ||
    dropoffLatitude < -90 ||
    dropoffLatitude > 90 ||
    pickupLongitude < -180 ||
    pickupLongitude > 180 ||
    dropoffLongitude < -180 ||
    dropoffLongitude > 180
  ) {
    throw new Error(
      "Coordinates are outside valid latitude or longitude ranges.",
    );
  }
  if (
    value.tipKobo !== undefined &&
    (typeof value.tipKobo !== "number" ||
      !Number.isSafeInteger(value.tipKobo) ||
      value.tipKobo < 0)
  ) {
    throw new Error("tipKobo must be a non-negative integer.");
  }

  const items = value.items.map((item, index) => {
    if (
      !isRecord(item) ||
      typeof item.catalogItemId !== "string" ||
      !item.catalogItemId ||
      typeof item.quantity !== "number" ||
      !Number.isSafeInteger(item.quantity) ||
      item.quantity < 1
    ) {
      throw new Error(`items[${index}] is invalid.`);
    }
    return { catalogItemId: item.catalogItemId, quantity: item.quantity };
  });
  if (new Set(items.map((item) => item.catalogItemId)).size !== items.length) {
    throw new Error(
      "Each catalog item may appear only once in an order request.",
    );
  }

  return {
    vendorId: value.vendorId,
    fulfillmentMode: value.fulfillmentMode,
    pickupAddressText: value.pickupAddressText.trim(),
    dropoffAddressText: value.dropoffAddressText.trim(),
    pickup: { latitude: pickupLatitude, longitude: pickupLongitude },
    dropoff: { latitude: dropoffLatitude, longitude: dropoffLongitude },
    items,
    tipKobo: value.tipKobo,
  };
}

const orderSelect =
  "id, order_number, buyer_id, vendor_id, service_type, checkout_mode, status, fulfillment_mode, pickup_address_text, dropoff_address_text, subtotal_kobo, delivery_fee_kobo, service_fee_kobo, packaging_fee_kobo, tip_kobo, total_kobo, currency, rejection_reason, created_at, updated_at";

async function readOrderDetails(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  orderId: string,
) {
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select(orderSelect)
    .eq("id", orderId)
    .maybeSingle();
  if (orderError || !order) return null;

  const [
    { data: lines, error: linesError },
    { data: vendor, error: vendorError },
  ] = await Promise.all([
    supabase
      .from("order_line_snapshots")
      .select(
        "id, name, quantity, unit_price_kobo, total_price_kobo, options_snapshot",
      )
      .eq("order_id", orderId)
      .order("created_at"),
    supabase
      .from("vendors")
      .select("id, name, slug")
      .eq("id", order.vendor_id)
      .maybeSingle(),
  ]);
  if (linesError || vendorError) return null;

  return toOrderResponse(
    order as PersistedOrder,
    (lines ?? []) as PersistedOrderLine[],
    vendor as PersistedVendorSummary | null,
  );
}

export async function GET() {
  if (!getSupabasePublicConfig()) {
    return NextResponse.json(
      {
        error: {
          code: "SUPABASE_NOT_CONFIGURED",
          message: "Orders are not configured.",
        },
      },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  }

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

  const { data: orders, error: ordersError } = await supabase
    .from("orders")
    .select(orderSelect)
    .order("created_at", { ascending: false });
  if (ordersError) {
    return NextResponse.json(
      {
        error: {
          code: "ORDERS_UNAVAILABLE",
          message: "Orders cannot be read.",
        },
      },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  }

  const details = await Promise.all(
    (orders as PersistedOrder[]).map((order) =>
      readOrderDetails(supabase, order.id),
    ),
  );
  return NextResponse.json(
    details.filter(
      (order): order is NonNullable<typeof order> => order !== null,
    ),
    { headers: NO_STORE_HEADERS },
  );
}

export async function POST(request: Request) {
  if (!getSupabasePublicConfig()) {
    return NextResponse.json(
      {
        error: {
          code: "SUPABASE_NOT_CONFIGURED",
          message: "Orders are not configured.",
        },
      },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  }

  const idempotencyKey = request.headers.get("Idempotency-Key")?.trim();
  if (!idempotencyKey || idempotencyKey.length > 128) {
    return NextResponse.json(
      {
        error: {
          code: "IDEMPOTENCY_KEY_REQUIRED",
          message: "A valid Idempotency-Key header is required.",
        },
      },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  try {
    const body = parseOrderRequest(await request.json());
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

    const { data: orderId, error: createError } = await supabase.rpc(
      "create_manual_order_request",
      {
        p_vendor_id: body.vendorId,
        p_fulfillment_mode: body.fulfillmentMode,
        p_pickup_address_text: body.pickupAddressText,
        p_dropoff_address_text: body.dropoffAddressText,
        p_pickup_lat: body.pickup.latitude,
        p_pickup_lng: body.pickup.longitude,
        p_dropoff_lat: body.dropoff.latitude,
        p_dropoff_lng: body.dropoff.longitude,
        p_items: body.items.map((item) => ({
          catalogItemId: item.catalogItemId,
          quantity: item.quantity,
        })),
        p_tip_kobo: body.tipKobo ?? 0,
        p_idempotency_key: idempotencyKey,
      },
    );
    if (createError || !orderId) {
      return NextResponse.json(
        {
          error: {
            code: "ORDER_REQUEST_REJECTED",
            message: "The order request could not be created.",
          },
        },
        { status: 409, headers: NO_STORE_HEADERS },
      );
    }

    const order = await readOrderDetails(supabase, orderId);
    if (!order) {
      return NextResponse.json(
        {
          error: {
            code: "ORDER_READ_UNAVAILABLE",
            message: "Order request was created but cannot be read.",
          },
        },
        { status: 503, headers: NO_STORE_HEADERS },
      );
    }

    return NextResponse.json(order, { status: 201, headers: NO_STORE_HEADERS });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Order request is invalid.";
    return NextResponse.json(
      { error: { code: "INVALID_ORDER_REQUEST", message } },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }
}
