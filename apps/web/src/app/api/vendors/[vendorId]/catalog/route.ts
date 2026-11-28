import { NextResponse } from "next/server";

import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { createSupabasePublicServerClient } from "@/lib/supabase/public-server";
import { NO_STORE_HEADERS } from "@/server/http/no-store";


interface RouteContext {
  params: Promise<{ vendorId: string }>;
}

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SLUG_PATTERN = /^[a-z0-9-]+$/;

export async function GET(_request: Request, { params }: RouteContext) {
  if (!getSupabasePublicConfig()) {
    return NextResponse.json(
      {
        error: {
          code: "SUPABASE_NOT_CONFIGURED",
          message: "Catalog discovery is not configured.",
        },
      },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  }

  const { vendorId } = await params;
  const supabase = createSupabasePublicServerClient();
  const vendorQuery = supabase
    .from("vendors")
    .select("id, slug, name, category, is_open, auto_accept_orders")
    .limit(1);
  const { data: vendor, error: vendorError } = UUID_PATTERN.test(vendorId)
    ? await vendorQuery.eq("id", vendorId).maybeSingle()
    : SLUG_PATTERN.test(vendorId)
      ? await vendorQuery.eq("slug", vendorId).maybeSingle()
      : { data: null, error: null };

  if (vendorError) {
    return NextResponse.json(
      {
        error: {
          code: "CATALOG_DISCOVERY_UNAVAILABLE",
          message: "Catalog discovery is unavailable.",
        },
      },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  }

  if (!vendor) {
    return NextResponse.json(
      { error: { code: "VENDOR_NOT_FOUND", message: "Vendor was not found." } },
      { status: 404, headers: NO_STORE_HEADERS },
    );
  }

  const { data: items, error: itemError } = await supabase
    .from("catalog_items")
    .select("id, name, description, price_kobo, image_url")
    .eq("vendor_id", vendor.id)
    .order("name");

  if (itemError) {
    return NextResponse.json(
      {
        error: {
          code: "CATALOG_DISCOVERY_UNAVAILABLE",
          message: "Catalog discovery is unavailable.",
        },
      },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  }

  return NextResponse.json(
    items.map((item) => ({
      id: item.id,
      vendorId: vendor.id,
      name: item.name,
      description: item.description,
      priceKobo: Number(item.price_kobo),
      isAvailable: true,
      imageUrl: item.image_url,
    })),
    { headers: NO_STORE_HEADERS },
  );
}
