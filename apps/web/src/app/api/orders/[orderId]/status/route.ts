import { NextResponse } from "next/server";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { NO_STORE_HEADERS } from "@/server/http/no-store";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ orderId: string }> },
) {
  if (!getSupabasePublicConfig())
    return NextResponse.json(
      {
        error: {
          code: "SUPABASE_NOT_CONFIGURED",
          message: "Orders are not configured.",
        },
      },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  const { orderId } = await params;
  const body = await request.json().catch(() => null);
  if (
    !body ||
    body.status !== "REJECTED" ||
    typeof body.cancelReason !== "string"
  )
    return NextResponse.json(
      {
        error: {
          code: "ORDER_TRANSITION_UNAVAILABLE",
          message:
            "Only rejection of a pending manual order is available in this prototype.",
        },
      },
      { status: 409, headers: NO_STORE_HEADERS },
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
  const { error: rejectError } = await supabase.rpc(
    "reject_pending_vendor_order",
    { p_order_id: orderId, p_reason: body.cancelReason },
  );
  if (rejectError)
    return NextResponse.json(
      {
        error: {
          code: "ORDER_REJECTION_REJECTED",
          message: "Order could not be rejected.",
        },
      },
      { status: 409, headers: NO_STORE_HEADERS },
    );
  return NextResponse.json(
    { id: orderId, status: "REJECTED", cancelReason: body.cancelReason.trim() },
    { headers: NO_STORE_HEADERS },
  );
}
