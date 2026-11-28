import { NextResponse } from "next/server";

import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { NO_STORE_HEADERS } from "@/server/http/no-store";


function parseProfile(value: unknown) {
  if (typeof value !== "object" || value === null) {
    throw new Error("Profile details are required.");
  }
  const { fullName, phone } = value as Record<string, unknown>;
  if (
    typeof fullName !== "string" ||
    !fullName.trim() ||
    fullName.trim().length > 120 ||
    (phone !== undefined && (typeof phone !== "string" || phone.length > 32))
  ) {
    throw new Error("Enter a valid full name and phone number.");
  }
  return {
    fullName: fullName.trim(),
    phone: typeof phone === "string" ? phone.trim() : "",
  };
}

export async function PATCH(request: Request) {
  if (!getSupabasePublicConfig()) {
    return NextResponse.json(
      {
        error: {
          code: "SUPABASE_NOT_CONFIGURED",
          message: "Profile updates are not configured.",
        },
      },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  }
  try {
    const input = parseProfile(await request.json());
    const supabase = await createSupabaseServerClient();
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData.user) {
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
    const { data: profile, error } = await supabase.rpc("update_own_profile", {
      p_full_name: input.fullName,
      p_phone: input.phone,
    });
    if (error || !profile) {
      return NextResponse.json(
        {
          error: {
            code: "PROFILE_UPDATE_REJECTED",
            message: "Profile could not be updated.",
          },
        },
        { status: 409, headers: NO_STORE_HEADERS },
      );
    }
    return NextResponse.json(
      {
        id: authData.user.id,
        email: authData.user.email ?? "",
        phone: profile.phone ?? "",
        fullName: profile.full_name,
        roles: profile.roles,
        activeRole: profile.active_role,
      },
      { headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    return NextResponse.json(
      {
        error: {
          code: "INVALID_PROFILE",
          message:
            error instanceof Error ? error.message : "Profile is invalid.",
        },
      },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }
}
