import { NextResponse, type NextRequest } from "next/server";

import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { createSupabasePublicServerClient } from "@/lib/supabase/public-server";
import { NO_STORE_HEADERS } from "@/server/http/no-store";


interface RouteContext {
  params: Promise<{ code: string }>;
}

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(request: NextRequest, { params }: RouteContext) {
  if (!getSupabasePublicConfig()) {
    return NextResponse.json(
      {
        error: {
          code: "SUPABASE_NOT_CONFIGURED",
          message: "Vendor discovery is not configured.",
        },
      },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  }

  const { code } = await params;
  const supabase = createSupabasePublicServerClient();
  const { data: campus, error: campusError } = await supabase
    .from("campuses")
    .select("id")
    .eq(UUID_PATTERN.test(code) ? "id" : "code", code)
    .maybeSingle();

  if (campusError) {
    return NextResponse.json(
      {
        error: {
          code: "VENDOR_DISCOVERY_UNAVAILABLE",
          message: "Vendor discovery is unavailable.",
        },
      },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  }

  if (!campus) {
    return NextResponse.json(
      { error: { code: "CAMPUS_NOT_FOUND", message: "Campus was not found." } },
      { status: 404, headers: NO_STORE_HEADERS },
    );
  }

  const category = request.nextUrl.searchParams.get("category");
  let query = supabase
    .from("vendors")
    .select(
      "id, slug, name, category, is_open, auto_accept_orders, address_text, logo_url, banner_url",
    )
    .eq("campus_id", campus.id)
    .order("name");

  if (category) {
    query = query.eq("category", category);
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json(
      {
        error: {
          code: "VENDOR_DISCOVERY_UNAVAILABLE",
          message: "Vendor discovery is unavailable.",
        },
      },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  }

  return NextResponse.json(
    data.map((vendor) => ({
      id: vendor.id,
      ownerId: "",
      campusId: campus.id,
      name: vendor.name,
      slug: vendor.slug,
      category: vendor.category,
      description: undefined,
      logoUrl: vendor.logo_url,
      bannerUrl: vendor.banner_url,
      location: { type: "Point", coordinates: [0, 0] },
      addressText: vendor.address_text,
      phone: "",
      isVerified: true,
      isOpen: vendor.is_open,
      autoAcceptOrders: vendor.auto_accept_orders,
    })),
    { headers: NO_STORE_HEADERS },
  );
}
