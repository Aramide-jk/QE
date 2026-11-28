import { notFound } from "next/navigation";
import { Storefront } from "@/features/commerce/storefront";
import { findVendor, type Vendor } from "@/features/commerce/catalog";
import {
  mapBackendVendorToFrontend,
  type BackendCatalogItemDto,
  type BackendVendorDto,
} from "@/lib/api/vendor.api";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { createSupabasePublicServerClient } from "@/lib/supabase/public-server";

export const instant = false;

async function loadLiveVendor(slug: string): Promise<Vendor | undefined> {
  if (!getSupabasePublicConfig()) return undefined;

  const supabase = createSupabasePublicServerClient();
  const { data: vendor, error: vendorError } = await supabase
    .from("vendors")
    .select(
      "id, campus_id, slug, name, category, is_open, auto_accept_orders, address_text, logo_url, banner_url",
    )
    .eq("slug", slug)
    .maybeSingle();

  if (vendorError || !vendor) return undefined;

  const { data: items, error: itemError } = await supabase
    .from("catalog_items")
    .select("id, vendor_id, name, description, price_kobo, is_available, stock, reserved_stock, image_url")
    .eq("vendor_id", vendor.id)
    .order("name");

  if (itemError) return undefined;

  const backendVendor: BackendVendorDto = {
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
  };
  const backendItems: BackendCatalogItemDto[] = (items ?? []).map((item) => ({
    id: item.id,
    vendorId: item.vendor_id,
    name: item.name,
    description: item.description ?? undefined,
    priceKobo: Number(item.price_kobo),
    isAvailable: item.is_available,
    stock: item.stock ?? undefined,
    reservedStock: item.reserved_stock,
    imageUrl: item.image_url,
  }));

  return mapBackendVendorToFrontend(backendVendor, backendItems);
}

export default async function StorePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ from?: string }>;
}) {
  const { slug } = await params;
  const { from } = await searchParams;

  let vendor: Vendor | undefined;
  try {
    vendor = await loadLiveVendor(slug);
  } catch (err) {
    console.warn(`[StorePage] Failed to hydrate vendor from Supabase for slug "${slug}":`, err);
  }

  vendor ??= findVendor(slug);

  if (!vendor) notFound();
  return <Storefront vendor={vendor} origin={from} />;
}
