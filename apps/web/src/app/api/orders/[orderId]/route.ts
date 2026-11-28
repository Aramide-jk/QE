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


interface RouteContext {
  readonly params: Promise<{ readonly orderId: string }>;
}

export async function GET(_request: Request, { params }: RouteContext) {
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
  const { orderId } = await params;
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

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select(
      "id, order_number, buyer_id, vendor_id, service_type, checkout_mode, status, fulfillment_mode, pickup_address_text, dropoff_address_text, subtotal_kobo, delivery_fee_kobo, service_fee_kobo, packaging_fee_kobo, tip_kobo, total_kobo, currency, rejection_reason, created_at, updated_at",
    )
    .eq("id", orderId)
    .maybeSingle();
  if (orderError || !order) {
    return NextResponse.json(
      { error: { code: "ORDER_NOT_FOUND", message: "Order was not found." } },
      { status: 404, headers: NO_STORE_HEADERS },
    );
  }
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
  if (linesError || vendorError) {
    return NextResponse.json(
      {
        error: {
          code: "ORDER_READ_UNAVAILABLE",
          message: "Order cannot be read.",
        },
      },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  }
  return NextResponse.json(
    toOrderResponse(
      order as PersistedOrder,
      (lines ?? []) as PersistedOrderLine[],
      vendor as PersistedVendorSummary | null,
    ),
    { headers: NO_STORE_HEADERS },
  );
}
