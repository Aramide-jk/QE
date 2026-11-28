import { NextResponse } from "next/server";

import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { createSupabasePublicServerClient } from "@/lib/supabase/public-server";
import { NO_STORE_HEADERS } from "@/server/http/no-store";


const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SLUG_PATTERN = /^[a-z0-9-]+$/;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ vendorId: string }> },
) {
  if (!getSupabasePublicConfig())
    return NextResponse.json(
      {
        error: {
          code: "SUPABASE_NOT_CONFIGURED",
          message: "Vendor discovery is not configured.",
        },
      },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  const { vendorId } = await params;
  const supabase = createSupabasePublicServerClient();
  const query = supabase
    .from("vendors")
    .select(
      "id, campus_id, slug, name, category, is_open, auto_accept_orders, address_text, logo_url, banner_url",
    )
    .limit(1);
  const { data: vendor, error } = UUID_PATTERN.test(vendorId)
    ? await query.eq("id", vendorId).maybeSingle()
    : SLUG_PATTERN.test(vendorId)
      ? await query.eq("slug", vendorId).maybeSingle()
      : { data: null, error: null };
  if (error)
    return NextResponse.json(
      {
        error: {
          code: "VENDOR_DISCOVERY_UNAVAILABLE",
          message: "Vendor discovery is unavailable.",
        },
      },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  if (!vendor)
    return NextResponse.json(
      { error: { code: "VENDOR_NOT_FOUND", message: "Vendor was not found." } },
      { status: 404, headers: NO_STORE_HEADERS },
    );
  return NextResponse.json(
    {
      id: vendor.id,
      ownerId: "",
      campusId: vendor.campus_id,
      name: vendor.name,
      slug: vendor.slug,
      category: vendor.category,
      logoUrl: vendor.logo_url,
      bannerUrl: vendor.banner_url,
      location: { type: "Point", coordinates: [0, 0] },
      addressText: vendor.address_text,
      phone: "",
      isVerified: true,
      isOpen: vendor.is_open,
      autoAcceptOrders: vendor.auto_accept_orders,
    },
    { headers: NO_STORE_HEADERS },
  );
}
