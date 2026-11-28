import { NextResponse } from "next/server";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { NO_STORE_HEADERS } from "@/server/http/no-store";

const categories: Record<string, string> = {
  FOOD_AND_DRINKS: "FOOD_AND_DRINKS",
  GROCERIES_AND_SHOPS: "GROCERIES_AND_SHOPS",
  PHARMACY: "PHARMACY",
  COOKING_GAS: "COOKING_GAS_REFILL",
  COOKING_GAS_REFILL: "COOKING_GAS_REFILL",
  LAUNDRY_AND_DRY_CLEANING: "LAUNDRY_AND_DRY_CLEANING",
};

export async function POST(request: Request) {
  if (!getSupabasePublicConfig())
    return NextResponse.json(
      {
        error: {
          code: "SUPABASE_NOT_CONFIGURED",
          message: "Vendor applications are not configured.",
        },
      },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  if (
    !body ||
    typeof body.campusId !== "string" ||
    typeof body.name !== "string" ||
    typeof body.category !== "string" ||
    typeof body.addressText !== "string" ||
    typeof body.phone !== "string" ||
    typeof body.description !== "string" ||
    !categories[body.category]
  )
    return NextResponse.json(
      {
        error: {
          code: "INVALID_VENDOR_APPLICATION",
          message:
            "Complete valid business, campus, contact, and service details are required.",
        },
      },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user)
    return NextResponse.json(
      {
        error: {
          code: "UNAUTHENTICATED",
          message: "Authentication is required.",
        },
      },
      { status: 401, headers: NO_STORE_HEADERS },
    );
  const { data: applicationId, error: submitError } = await supabase.rpc(
    "submit_vendor_application",
    {
      p_campus_id: body.campusId,
      p_business_name: body.name,
      p_category: categories[body.category],
      p_address_text: body.addressText,
      p_contact_phone: body.phone,
      p_description: body.description,
    },
  );
  if (submitError || !applicationId)
    return NextResponse.json(
      {
        error: {
          code: "VENDOR_APPLICATION_REJECTED",
          message: "Vendor application could not be submitted.",
        },
      },
      { status: 409, headers: NO_STORE_HEADERS },
    );
  return NextResponse.json(
    {
      id: applicationId,
      status: "PENDING",
      notice:
        "Application submitted for operations review. No vendor workspace or service has been activated.",
    },
    { status: 201, headers: NO_STORE_HEADERS },
  );
}
