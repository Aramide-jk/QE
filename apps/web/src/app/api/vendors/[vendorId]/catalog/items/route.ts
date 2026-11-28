import { NextResponse } from "next/server";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { NO_STORE_HEADERS } from "@/server/http/no-store";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function invalid(message: string) {
  return NextResponse.json(
    { error: { code: "INVALID_CATALOG_ITEM", message } },
    { status: 400, headers: NO_STORE_HEADERS },
  );
}
function parse(body: unknown, creating: boolean) {
  if (!body || typeof body !== "object") return null;
  const value = body as Record<string, unknown>;
  if (
    creating &&
    (typeof value.name !== "string" || typeof value.priceKobo !== "number")
  )
    return null;
  if (
    value.name !== undefined &&
    (typeof value.name !== "string" ||
      !value.name.trim() ||
      value.name.trim().length > 160)
  )
    return null;
  if (
    value.description !== undefined &&
    (typeof value.description !== "string" || value.description.length > 2000)
  )
    return null;
  if (
    value.imageUrl !== undefined &&
    (typeof value.imageUrl !== "string" || value.imageUrl.length > 2048)
  )
    return null;
  if (
    value.priceKobo !== undefined &&
    (typeof value.priceKobo !== "number" ||
      !Number.isSafeInteger(value.priceKobo) ||
      value.priceKobo < 0)
  )
    return null;
  if (value.isAvailable !== undefined && typeof value.isAvailable !== "boolean")
    return null;
  return value;
}
export async function POST(
  request: Request,
  { params }: { params: Promise<{ vendorId: string }> },
) {
  if (!getSupabasePublicConfig())
    return NextResponse.json(
      {
        error: {
          code: "SUPABASE_NOT_CONFIGURED",
          message: "Catalog management is not configured.",
        },
      },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  const body = parse(await request.json().catch(() => null), true);
  if (!body) return invalid("Name and an integer kobo price are required.");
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
  const query = supabase.from("vendors").select("id").limit(1);
  const { data: vendor } = UUID.test(vendorId)
    ? await query.eq("id", vendorId).maybeSingle()
    : await query.eq("slug", vendorId).maybeSingle();
  if (!vendor)
    return NextResponse.json(
      { error: { code: "VENDOR_NOT_FOUND", message: "Vendor was not found." } },
      { status: 404, headers: NO_STORE_HEADERS },
    );
  const { data: itemId, error } = await supabase.rpc(
    "create_vendor_catalog_item",
    {
      p_vendor_id: vendor.id,
      p_name: body.name,
      p_description: body.description ?? null,
      p_price_kobo: body.priceKobo,
      p_image_url: body.imageUrl ?? null,
      p_is_available: body.isAvailable ?? false,
      p_stock: null,
    },
  );
  if (error || !itemId)
    return NextResponse.json(
      {
        error: {
          code: "CATALOG_ITEM_REJECTED",
          message: "Catalog item could not be created.",
        },
      },
      { status: 409, headers: NO_STORE_HEADERS },
    );
  const { data: item } = await supabase
    .from("catalog_items")
    .select(
      "id, vendor_id, name, description, price_kobo, image_url, is_available, stock, reserved_stock",
    )
    .eq("id", itemId)
    .maybeSingle();
  return NextResponse.json(
    {
      id: item?.id,
      vendorId: vendor.id,
      name: item?.name,
      description: item?.description,
      priceKobo: Number(item?.price_kobo),
      imageUrl: item?.image_url,
      isAvailable: item?.is_available,
      stock: item?.stock,
      reservedStock: item?.reserved_stock,
    },
    { status: 201, headers: NO_STORE_HEADERS },
  );
}
