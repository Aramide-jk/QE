import { NextResponse } from "next/server";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { NO_STORE_HEADERS } from "@/server/http/no-store";

async function client() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();
  return { supabase, user: error ? null : data.user };
}
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ vendorId: string; itemId: string }> },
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
  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  if (!body)
    return NextResponse.json(
      {
        error: {
          code: "INVALID_CATALOG_ITEM",
          message: "Update details are required.",
        },
      },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  const { vendorId, itemId } = await params;
  const { supabase, user } = await client();
  if (!user)
    return NextResponse.json(
      {
        error: {
          code: "UNAUTHENTICATED",
          message: "Authentication is required.",
        },
      },
      { status: 401, headers: NO_STORE_HEADERS },
    );
  const { error } = await supabase.rpc("update_vendor_catalog_item", {
    p_item_id: itemId,
    p_name: typeof body.name === "string" ? body.name : null,
    p_description:
      typeof body.description === "string" ? body.description : null,
    p_price_kobo: Number.isSafeInteger(body.priceKobo) ? body.priceKobo : null,
    p_image_url: typeof body.imageUrl === "string" ? body.imageUrl : null,
    p_is_available:
      typeof body.isAvailable === "boolean" ? body.isAvailable : null,
    p_stock: null,
  });
  if (error)
    return NextResponse.json(
      {
        error: {
          code: "CATALOG_ITEM_UPDATE_REJECTED",
          message: "Catalog item could not be updated.",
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
  if (!item || item.vendor_id !== vendorId)
    return NextResponse.json(
      {
        error: {
          code: "CATALOG_ITEM_NOT_FOUND",
          message: "Catalog item was not found for this vendor.",
        },
      },
      { status: 404, headers: NO_STORE_HEADERS },
    );
  return NextResponse.json(
    {
      id: item.id,
      vendorId: item.vendor_id,
      name: item.name,
      description: item.description,
      priceKobo: Number(item.price_kobo),
      imageUrl: item.image_url,
      isAvailable: item.is_available,
      stock: item.stock,
      reservedStock: item.reserved_stock,
    },
    { headers: NO_STORE_HEADERS },
  );
}
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ vendorId: string; itemId: string }> },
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
  const { vendorId, itemId } = await params;
  const { supabase, user } = await client();
  if (!user)
    return NextResponse.json(
      {
        error: {
          code: "UNAUTHENTICATED",
          message: "Authentication is required.",
        },
      },
      { status: 401, headers: NO_STORE_HEADERS },
    );
  const { data: item } = await supabase
    .from("catalog_items")
    .select("vendor_id")
    .eq("id", itemId)
    .maybeSingle();
  if (!item || item.vendor_id !== vendorId)
    return NextResponse.json(
      {
        error: {
          code: "CATALOG_ITEM_NOT_FOUND",
          message: "Catalog item was not found for this vendor.",
        },
      },
      { status: 404, headers: NO_STORE_HEADERS },
    );
  const { error } = await supabase.rpc("delete_vendor_catalog_item", {
    p_item_id: itemId,
  });
  if (error)
    return NextResponse.json(
      {
        error: {
          code: "CATALOG_ITEM_DELETE_REJECTED",
          message: "Catalog item could not be removed.",
        },
      },
      { status: 409, headers: NO_STORE_HEADERS },
    );
  return new NextResponse(null, { status: 204, headers: NO_STORE_HEADERS });
}
