import { NextResponse } from "next/server";

import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { NO_STORE_HEADERS } from "@/server/http/no-store";


export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ addressId: string }> },
) {
  if (!getSupabasePublicConfig())
    return NextResponse.json(
      {
        error: {
          code: "SUPABASE_NOT_CONFIGURED",
          message: "Saved addresses are not configured.",
        },
      },
      { status: 503, headers: NO_STORE_HEADERS },
    );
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
