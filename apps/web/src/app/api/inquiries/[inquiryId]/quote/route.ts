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
  if (
    !body ||
    typeof body.item !== "string" ||
    !Number.isSafeInteger(body.quantity) ||
    !Number.isSafeInteger(body.priceMinor) ||
    typeof body.expiresAt !== "string"
  )
    return NextResponse.json(
      {
        error: { code: "INVALID_QUOTE", message: "Quote details are invalid." },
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
  const { error: quoteError } = await supabase.rpc("quote_vendor_inquiry", {
    p_inquiry_id: inquiryId,
    p_item: body.item,
    p_quantity: body.quantity,
    p_price_kobo: body.priceMinor,
    p_expires_in: body.expiresAt,
  });
  if (quoteError)
    return NextResponse.json(
      {
        error: { code: "QUOTE_REJECTED", message: "Quote could not be sent." },
      },
      { status: 409, headers: NO_STORE_HEADERS },
    );
  return NextResponse.json(
    {
      success: true,
      notice:
        "Quote saved as a non-binding request; no order or payment was created.",
    },
    { headers: NO_STORE_HEADERS },
  );
}
