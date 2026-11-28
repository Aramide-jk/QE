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
          message: "Account access is not configured.",
        },
      },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  }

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

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("full_name, phone, roles, active_role")
    .eq("id", authData.user.id)
    .maybeSingle();

  if (profileError || !profile) {
    return NextResponse.json(
      {
        error: {
          code: "PROFILE_UNAVAILABLE",
          message: "Account profile is unavailable.",
        },
      },
      { status: 503, headers: NO_STORE_HEADERS },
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
}
