import { NextResponse } from "next/server";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { NO_STORE_HEADERS } from "@/server/http/no-store";
import { toInquiryResponse } from "@/server/inquiries/response";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ vendorId: string }> },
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
  const { vendorId } = await params;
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
  const vendorQuery = supabase.from("vendors").select("id, name").limit(1);
  const { data: vendor, error: vendorError } = UUID.test(vendorId)
    ? await vendorQuery.eq("id", vendorId).maybeSingle()
    : await vendorQuery.eq("slug", vendorId).maybeSingle();
  if (vendorError || !vendor)
    return NextResponse.json(
      { error: { code: "VENDOR_NOT_FOUND", message: "Vendor was not found." } },
      { status: 404, headers: NO_STORE_HEADERS },
    );
  const { data: inquiries, error } = await supabase
    .from("vendor_inquiries")
    .select(
      "id, vendor_id, conversation_key, buyer_name_snapshot, status, quote, unread_for_vendor, created_at, updated_at",
    )
    .eq("vendor_id", vendor.id)
    .order("updated_at", { ascending: false });
  if (error)
    return NextResponse.json(
      {
        error: {
          code: "INQUIRIES_UNAVAILABLE",
          message: "Inquiries cannot be read.",
        },
      },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  const ids = (inquiries ?? []).map((item) => item.id);
  const { data: messages, error: messageError } = ids.length
    ? await supabase
        .from("vendor_inquiry_messages")
        .select("id, inquiry_id, author_type, body, created_at")
        .in("inquiry_id", ids)
        .order("created_at")
    : { data: [], error: null };
  if (messageError)
    return NextResponse.json(
      {
        error: {
          code: "INQUIRIES_UNAVAILABLE",
          message: "Inquiry messages cannot be read.",
        },
      },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  return NextResponse.json(
    (inquiries ?? []).map((inquiry) =>
      toInquiryResponse(
        inquiry,
        vendor,
        (messages ?? []).filter((message) => message.inquiry_id === inquiry.id),
      ),
    ),
    { headers: NO_STORE_HEADERS },
  );
}
