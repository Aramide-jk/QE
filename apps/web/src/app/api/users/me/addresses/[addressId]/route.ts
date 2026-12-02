import { NextResponse } from "next/server";

import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { NO_STORE_HEADERS } from "@/server/http/no-store";

function addressUnavailable() {
  return NextResponse.json(
    {
      error: {
        code: "SUPABASE_NOT_CONFIGURED",
        message: "Saved addresses are not configured.",
      },
    },
    { status: 503, headers: NO_STORE_HEADERS },
  );
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ addressId: string }> },
) {
  if (!getSupabasePublicConfig()) return addressUnavailable();
  try {
    const body = await request.json();
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      throw new Error("Address update is required.");
    }
    const { label, addressText, accessNotes, isDefault } = body as Record<
      string,
      unknown
    >;
    if (
      label !== undefined &&
      (typeof label !== "string" || !label.trim() || label.trim().length > 80)
    ) {
      throw new Error("Label must be between 1 and 80 characters.");
    }
    if (
      addressText !== undefined &&
      (typeof addressText !== "string" ||
        !addressText.trim() ||
        addressText.trim().length > 500)
    ) {
      throw new Error("Address must be between 1 and 500 characters.");
    }
    if (
      accessNotes !== undefined &&
      accessNotes !== null &&
      (typeof accessNotes !== "string" || accessNotes.length > 500)
    ) {
      throw new Error("Access notes must be at most 500 characters.");
    }
    if (isDefault !== undefined && typeof isDefault !== "boolean") {
      throw new Error("isDefault must be a boolean.");
    }
    if (
      label === undefined &&
      addressText === undefined &&
      accessNotes === undefined &&
      isDefault !== true
    ) {
      throw new Error("At least one address field is required.");
    }

    const { addressId } = await params;
    const supabase = await createSupabaseServerClient();
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData.user)
      return NextResponse.json(
        { error: { code: "UNAUTHENTICATED", message: "Authentication is required." } },
        { status: 401, headers: NO_STORE_HEADERS },
      );

    if (isDefault) {
      const { error } = await supabase.rpc("set_default_saved_location", {
        p_location_id: addressId,
      });
      if (error)
        return NextResponse.json(
          { error: { code: "ADDRESS_DEFAULT_REJECTED", message: "Default address could not be updated." } },
          { status: 409, headers: NO_STORE_HEADERS },
        );
    }

    const updates = {
      ...(typeof label === "string" && { label: label.trim() }),
      ...(typeof addressText === "string" && { address_text: addressText.trim() }),
      ...(accessNotes !== undefined && {
        access_notes:
          typeof accessNotes === "string" ? accessNotes.trim() || null : null,
      }),
      updated_at: new Date().toISOString(),
    };
    const { data, error } = await supabase
      .from("saved_locations")
      .update(updates)
      .eq("id", addressId)
      .select("id, label, address_text, access_notes, is_default, location")
      .maybeSingle();
    if (error || !data)
      return NextResponse.json(
        { error: { code: "ADDRESS_UPDATE_REJECTED", message: "Saved address could not be updated." } },
        { status: 409, headers: NO_STORE_HEADERS },
      );
    return NextResponse.json(
      {
        id: data.id,
        label: data.label,
        addressText: data.address_text,
        deliveryInstructions: data.access_notes ?? undefined,
        latitude: data.location.coordinates[1],
        longitude: data.location.coordinates[0],
        isDefault: data.is_default,
      },
      { headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    return NextResponse.json(
      {
        error: {
          code: "INVALID_ADDRESS_UPDATE",
          message: error instanceof Error ? error.message : "Address update is invalid.",
        },
      },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ addressId: string }> },
) {
  if (!getSupabasePublicConfig()) return addressUnavailable();
  const { addressId } = await params;
  const supabase = await createSupabaseServerClient();
  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError || !authData.user)
    return NextResponse.json(
      {
        error: {
          code: "UNAUTHENTICATED",
          message: "Authentication is required.",
        },
      },
      { status: 401, headers: NO_STORE_HEADERS },
    );
  const { error, count } = await supabase
    .from("saved_locations")
    .delete({ count: "exact" })
    .eq("id", addressId);
  if (error)
    return NextResponse.json(
      {
        error: {
          code: "ADDRESS_DELETE_UNAVAILABLE",
          message: "Saved address could not be removed.",
        },
      },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  if (!count)
    return NextResponse.json(
      {
        error: {
          code: "ADDRESS_NOT_FOUND",
          message: "Saved address was not found.",
        },
      },
      { status: 404, headers: NO_STORE_HEADERS },
    );
  return new NextResponse(null, { status: 204, headers: NO_STORE_HEADERS });
}
