import { NextResponse } from "next/server";

import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { NO_STORE_HEADERS } from "@/server/http/no-store";


interface AddressInput {
  readonly label: string;
  readonly campusId: string;
  readonly addressText: string;
  readonly latitude: number;
  readonly longitude: number;
  readonly accessNotes?: string;
  readonly isDefault?: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseAddress(value: unknown): AddressInput {
  if (!isRecord(value)) throw new Error("Address details are required.");
  const {
    label,
    campusId,
    addressText,
    latitude,
    longitude,
    accessNotes,
    isDefault,
  } = value;
  if (
    typeof label !== "string" ||
    !label.trim() ||
    label.trim().length > 80 ||
    typeof campusId !== "string" ||
    !campusId ||
    typeof addressText !== "string" ||
    !addressText.trim() ||
    addressText.trim().length > 500
  ) {
    throw new Error("A valid label, campus, and address are required.");
  }
  if (
    typeof latitude !== "number" ||
    typeof longitude !== "number" ||
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    throw new Error(
      "Coordinates are outside valid latitude or longitude ranges.",
    );
  }
  if (
    accessNotes !== undefined &&
    (typeof accessNotes !== "string" || accessNotes.length > 500)
  ) {
    throw new Error("Access notes must be at most 500 characters.");
  }
  if (isDefault !== undefined && typeof isDefault !== "boolean") {
    throw new Error("isDefault must be a boolean.");
  }
  return {
    label: label.trim(),
    campusId,
    addressText: addressText.trim(),
    latitude,
    longitude,
    accessNotes: accessNotes?.trim() || undefined,
    isDefault,
  };
}

function unavailable() {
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

async function authenticate() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();
  return { supabase, user: error ? null : data.user };
}

export async function GET() {
  if (!getSupabasePublicConfig()) return unavailable();
  const { supabase, user } = await authenticate();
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
  const { data, error } = await supabase
    .from("saved_locations")
    .select(
      "id, label, address_text, access_notes, is_default, created_at, location",
    )
    .order("is_default", { ascending: false })
    .order("created_at", { ascending: false });
  if (error)
    return NextResponse.json(
      {
        error: {
          code: "ADDRESSES_UNAVAILABLE",
          message: "Saved addresses cannot be read.",
        },
      },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  return NextResponse.json(
    data.map((item) => ({
      id: item.id,
      label: item.label,
      addressText: item.address_text,
      deliveryInstructions: item.access_notes ?? undefined,
      latitude: item.location.coordinates[1],
      longitude: item.location.coordinates[0],
      isDefault: item.is_default,
    })),
    { headers: NO_STORE_HEADERS },
  );
}

export async function POST(request: Request) {
  if (!getSupabasePublicConfig()) return unavailable();
  try {
    const input = parseAddress(await request.json());
    const { supabase, user } = await authenticate();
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
    const { data: campus, error: campusError } = await supabase
      .from("campuses")
      .select("id")
      .eq("id", input.campusId)
      .eq("is_active", true)
      .maybeSingle();
    if (campusError || !campus)
      return NextResponse.json(
        {
          error: {
            code: "CAMPUS_NOT_FOUND",
            message: "Campus is unavailable.",
          },
        },
        { status: 404, headers: NO_STORE_HEADERS },
      );
    const { count, error: countError } = await supabase
      .from("saved_locations")
      .select("id", { count: "exact", head: true });
    if (countError)
      return NextResponse.json(
        {
          error: {
            code: "ADDRESS_CREATE_UNAVAILABLE",
            message: "Saved address cannot be created.",
          },
        },
        { status: 503, headers: NO_STORE_HEADERS },
      );
    const { data, error } = await supabase
      .from("saved_locations")
      .insert({
        buyer_id: user.id,
        campus_id: campus.id,
        label: input.label,
        address_text: input.addressText,
        location: `SRID=4326;POINT(${input.longitude} ${input.latitude})`,
        access_notes: input.accessNotes ?? null,
        // The first location is the only default automatically. Changing an
        // existing default needs its own authorized transaction, not client
        // control over another record's preference.
        is_default: count === 0,
      })
      .select("id, label, address_text, access_notes, is_default, location")
      .single();
    if (error || !data)
      return NextResponse.json(
        {
          error: {
            code: "ADDRESS_CREATE_REJECTED",
            message: "Saved address could not be created.",
          },
        },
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
      { status: 201, headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    return NextResponse.json(
      {
        error: {
          code: "INVALID_ADDRESS",
          message:
            error instanceof Error ? error.message : "Address is invalid.",
        },
      },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }
}
