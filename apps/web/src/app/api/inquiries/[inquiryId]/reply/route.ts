import { NextResponse } from "next/server";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { NO_STORE_HEADERS } from "@/server/http/no-store";

export async function POST(
  request: Request,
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
  const body = await request.json().catch(() => null);
  if (!body || typeof body.text !== "string")
    return NextResponse.json(
      {
        error: {
          code: "INVALID_INQUIRY_REPLY",
          message: "Reply text is required.",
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
  const { error: replyError } = await supabase.rpc("reply_to_vendor_inquiry", {
    p_inquiry_id: inquiryId,
    p_body: body.text,
  });
  if (replyError)
    return NextResponse.json(
      {
        error: {
          code: "INQUIRY_REPLY_REJECTED",
          message: "Reply could not be sent.",
        },
      },
      { status: 409, headers: NO_STORE_HEADERS },
    );
  return NextResponse.json({ success: true }, { headers: NO_STORE_HEADERS });
}
