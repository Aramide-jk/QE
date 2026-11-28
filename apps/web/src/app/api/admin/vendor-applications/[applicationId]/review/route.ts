import { NextResponse } from "next/server";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { NO_STORE_HEADERS } from "@/server/http/no-store";
export async function POST(
  request: Request,
  { params }: { params: Promise<{ applicationId: string }> },
) {
  if (!getSupabasePublicConfig())
    return NextResponse.json(
      {
        error: {
          code: "SUPABASE_NOT_CONFIGURED",
          message: "Vendor review is not configured.",
        },
      },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  if (!body || typeof body.approved !== "boolean")
    return NextResponse.json(
      {
        error: {
          code: "INVALID_REVIEW",
          message: "An approval decision is required.",
        },
      },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  const { applicationId } = await params;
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
  const { data: vendorId, error: reviewError } = await supabase.rpc(
    "review_vendor_application",
    {
      p_application_id: applicationId,
      p_approved: body.approved,
      p_reason: typeof body.reason === "string" ? body.reason : "",
    },
  );
  if (reviewError)
    return NextResponse.json(
      {
        error: {
          code: "VENDOR_REVIEW_REJECTED",
          message: "Application review could not be completed.",
        },
      },
      { status: 409, headers: NO_STORE_HEADERS },
    );
  return NextResponse.json(
    {
      status: body.approved ? "APPROVED" : "REJECTED",
      vendorId: vendorId ?? undefined,
    },
    { headers: NO_STORE_HEADERS },
  );
}
