import { NextResponse } from "next/server";

import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { NO_STORE_HEADERS } from "@/server/http/no-store";


export async function GET() {
  if (!getSupabasePublicConfig()) {
    return NextResponse.json(
      {
        error: {
          code: "SUPABASE_NOT_CONFIGURED",
          message: "Vendor workspace is not configured.",
        },
      },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  }

  const supabase = await createSupabaseServerClient();
  const { data: auth, error: authError } = await supabase.auth.getUser();
  if (authError || !auth.user) {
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

  const { data, error } = await supabase
    .from("vendors")
    .select(
      "id, owner_id, campus_id, slug, name, category, is_open, auto_accept_orders, address_text, logo_url, banner_url",
    )
    .eq("owner_id", auth.user.id)
    .order("name");
  if (error) {
    return NextResponse.json(
      {
        error: {
          code: "OWNED_VENDORS_UNAVAILABLE",
          message: "Your vendor records cannot be read.",
        },
      },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  }

  return NextResponse.json(
    data.map((vendor) => ({
      id: vendor.id,
      ownerId: vendor.owner_id,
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
    })),
    { headers: NO_STORE_HEADERS },
  );
}
