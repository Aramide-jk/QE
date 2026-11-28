import { NextResponse } from "next/server";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { NO_STORE_HEADERS } from "@/server/http/no-store";
import { toInquiryResponse } from "@/server/inquiries/response";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ conversationId: string }> },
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
  const { conversationId } = await params;
  const supabase = await createSupabaseServerClient();
  const { data: auth, error: authError } = await supabase.auth.getUser();
  if (authError || !auth.user)
    return NextResponse.json(
      {
        error: {
          code: "UNAUTHENTICATED",
          message: "Authentication is required.",
        },
      },
      { status: 401, headers: NO_STORE_HEADERS },
    );
  const { data: inquiry, error } = await supabase
    .from("vendor_inquiries")
    .select(
      "id, vendor_id, conversation_key, buyer_name_snapshot, status, quote, unread_for_vendor, created_at, updated_at",
    )
    .eq("conversation_key", conversationId)
    .maybeSingle();
  if (error || !inquiry)
    return NextResponse.json(
      {
        error: { code: "INQUIRY_NOT_FOUND", message: "Inquiry was not found." },
      },
      { status: 404, headers: NO_STORE_HEADERS },
    );
  const [
    { data: vendor, error: vendorError },
    { data: messages, error: messageError },
  ] = await Promise.all([
    supabase
      .from("vendors")
      .select("id, name")
      .eq("id", inquiry.vendor_id)
      .maybeSingle(),
    supabase
      .from("vendor_inquiry_messages")
      .select("id, author_type, body, created_at")
      .eq("inquiry_id", inquiry.id)
      .order("created_at"),
  ]);
  if (vendorError || messageError || !vendor)
    return NextResponse.json(
      {
        error: {
          code: "INQUIRY_READ_UNAVAILABLE",
          message: "Inquiry cannot be read.",
        },
      },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  return NextResponse.json(toInquiryResponse(inquiry, vendor, messages ?? []), {
    headers: NO_STORE_HEADERS,
  });
}
