import { NextResponse } from "next/server";

import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { createSupabasePublicServerClient } from "@/lib/supabase/public-server";
import { NO_STORE_HEADERS } from "@/server/http/no-store";


export async function GET() {
  if (!getSupabasePublicConfig()) {
    return NextResponse.json(
      {
        error: {
          code: "SUPABASE_NOT_CONFIGURED",
          message: "Campus discovery is not configured.",
        },
      },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  }

  const { data, error } = await createSupabasePublicServerClient()
    .from("campuses")
    .select("id, code, name, timezone")
    .order("name");

  if (error) {
    // Keep the client response generic, while making local/Vercel diagnostics
    // actionable without logging project credentials or returned rows.
    console.error("Supabase campus discovery query failed", {
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint,
    });
    return NextResponse.json(
      {
        error: {
          code: "CAMPUS_DISCOVERY_UNAVAILABLE",
          message: "Campus discovery is unavailable.",
          ...(process.env.NODE_ENV === "development"
            ? {
                diagnostic: {
                  code: error.code,
                  message: error.message,
                  hint: error.hint,
                },
              }
            : {}),
        },
      },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  }

  return NextResponse.json(
    data.map((campus) => ({
      id: campus.id,
      name: campus.name,
      code: campus.code,
      isActive: true,
    })),
    { headers: NO_STORE_HEADERS },
  );
}
