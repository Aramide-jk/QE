import { NextResponse } from "next/server";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { NO_STORE_HEADERS } from "@/server/http/no-store";
import {
  toOrderResponse,
  type PersistedOrder,
  type PersistedOrderLine,
} from "@/server/orders/order-response";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const selectOrder =
  "id, order_number, buyer_id, vendor_id, service_type, checkout_mode, status, fulfillment_mode, pickup_address_text, dropoff_address_text, subtotal_kobo, delivery_fee_kobo, service_fee_kobo, packaging_fee_kobo, tip_kobo, total_kobo, currency, rejection_reason, created_at, updated_at";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ vendorId: string }> },
) {
  if (!getSupabasePublicConfig())
    return NextResponse.json(
      {
        error: {
          code: "SUPABASE_NOT_CONFIGURED",
          message: "Vendor orders are not configured.",
        },
      },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  const { vendorId } = await params;
  const supabase = await createSupabaseServerClient();
  const { data: auth, error: authError } = await supabase.auth.getUser();
  if (authError || !auth.user)
    return NextResponse.json(
      {
        error: {
          code: "UNAUTHENTICATED",
          message: "Authentication is required.",
        },
      },
      { status: 401, headers: NO_STORE_HEADERS },
    );
  const vendorQuery = supabase
    .from("vendors")
    .select("id, name, slug")
    .limit(1);
  const { data: vendor, error: vendorError } = UUID.test(vendorId)
    ? await vendorQuery.eq("id", vendorId).maybeSingle()
    : await vendorQuery.eq("slug", vendorId).maybeSingle();
  if (vendorError || !vendor)
    return NextResponse.json(
      { error: { code: "VENDOR_NOT_FOUND", message: "Vendor was not found." } },
      { status: 404, headers: NO_STORE_HEADERS },
    );
  const { data: orders, error } = await supabase
    .from("orders")
    .select(selectOrder)
    .eq("vendor_id", vendor.id)
    .order("created_at", { ascending: false });
  if (error)
    return NextResponse.json(
      {
        error: {
          code: "VENDOR_ORDERS_UNAVAILABLE",
          message: "Vendor orders cannot be read.",
        },
      },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  const ids = (orders ?? []).map((order) => order.id);
  const { data: lines, error: linesError } = ids.length
    ? await supabase
        .from("order_line_snapshots")
        .select(
          "id, order_id, name, quantity, unit_price_kobo, total_price_kobo, options_snapshot",
        )
        .in("order_id", ids)
        .order("created_at")
    : { data: [], error: null };
  if (linesError)
    return NextResponse.json(
      {
        error: {
          code: "VENDOR_ORDERS_UNAVAILABLE",
          message: "Order lines cannot be read.",
        },
      },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  return NextResponse.json(
    (orders ?? []).map((order) =>
      toOrderResponse(
        order as PersistedOrder,
        (lines ?? []).filter(
          (line) => line.order_id === order.id,
        ) as PersistedOrderLine[],
        vendor,
      ),
    ),
    { headers: NO_STORE_HEADERS },
  );
}
