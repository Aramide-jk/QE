import { NextResponse } from "next/server";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { NO_STORE_HEADERS } from "@/server/http/no-store";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ inquiryId: string }> },
) {
  if (!getSupabasePublicConfig())
    return NextResponse.json(
      {
        error: {
          code: "SUPABASE_NOT_CONFIGURED",
          message: "Inquiries are not configured.",
        },
      },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  const { inquiryId } = await params;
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
  const { error: approvalError } = await supabase.rpc(
    "acknowledge_vendor_inquiry_quote",
    { p_inquiry_id: inquiryId },
  );
  if (approvalError)
    return NextResponse.json(
      {
        error: {
          code: "QUOTE_ACKNOWLEDGEMENT_REJECTED",
          message: "Quote could not be acknowledged.",
        },
      },
      { status: 409, headers: NO_STORE_HEADERS },
    );
  return NextResponse.json(
    {
      success: true,
      notice: "Quote acknowledged. No order or payment was created.",
    },
    { headers: NO_STORE_HEADERS },
  );
}
