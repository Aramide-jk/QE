import { NextResponse } from "next/server";

import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { NO_STORE_HEADERS } from "@/server/http/no-store";


const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export async function POST(request: Request) {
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
  try {
    const body = await request.json();
    if (
      !isRecord(body) ||
      typeof body.businessId !== "string" ||
      typeof body.conversationId !== "string" ||
      typeof body.text !== "string"
    )
      throw new Error("A vendor, conversation, and message are required.");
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
    const vendorQuery = supabase
      .from("vendors")
      .select("id, name, slug")
      .limit(1);
    const { data: vendor, error: vendorError } = UUID_PATTERN.test(
      body.businessId,
    )
      ? await vendorQuery.eq("id", body.businessId).maybeSingle()
      : await vendorQuery.eq("slug", body.businessId).maybeSingle();
    if (vendorError || !vendor)
      return NextResponse.json(
        {
          error: {
            code: "VENDOR_NOT_FOUND",
            message: "Vendor is unavailable.",
          },
        },
        { status: 404, headers: NO_STORE_HEADERS },
      );
    const { data: inquiryId, error: createError } = await supabase.rpc(
      "create_buyer_inquiry_message",
      {
        p_vendor_id: vendor.id,
        p_conversation_key: body.conversationId,
        p_body: body.text,
      },
    );
    if (createError || !inquiryId)
      return NextResponse.json(
        {
          error: {
            code: "INQUIRY_REJECTED",
            message: "Inquiry could not be sent.",
          },
        },
        { status: 409, headers: NO_STORE_HEADERS },
      );
    const { data: inquiry, error: inquiryError } = await supabase
      .from("vendor_inquiries")
      .select(
        "id, conversation_key, buyer_name_snapshot, status, quote, unread_for_vendor, created_at, updated_at",
      )
      .eq("id", inquiryId)
      .maybeSingle();
    const { data: messages, error: messageError } = await supabase
      .from("vendor_inquiry_messages")
      .select("id, author_type, body, created_at")
      .eq("inquiry_id", inquiryId)
      .order("created_at");
    if (inquiryError || messageError || !inquiry)
      return NextResponse.json(
        {
          error: {
            code: "INQUIRY_READ_UNAVAILABLE",
            message: "Inquiry was sent but cannot be read.",
          },
        },
        { status: 503, headers: NO_STORE_HEADERS },
      );
    return NextResponse.json(
      {
        id: inquiry.id,
        conversationId: inquiry.conversation_key,
        businessId: vendor.id,
        vendorName: vendor.name,
        buyerName: inquiry.buyer_name_snapshot,
        body: messages.at(-1)?.body ?? "",
        status:
          inquiry.status === "AWAITING_QUOTE"
            ? "Awaiting quote"
            : inquiry.status === "QUOTED"
              ? "Quoted"
              : "Answered",
        createdAt: inquiry.created_at,
        updatedAt: inquiry.updated_at,
        unread: inquiry.unread_for_vendor,
        messages: messages.map((message) => ({
          id: message.id,
          author: message.author_type.toLowerCase(),
          body: message.body,
          createdAt: message.created_at,
        })),
        quote: inquiry.quote ?? undefined,
      },
      { status: 201, headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    return NextResponse.json(
      {
        error: {
          code: "INVALID_INQUIRY",
          message:
            error instanceof Error ? error.message : "Inquiry is invalid.",
        },
      },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }
}
