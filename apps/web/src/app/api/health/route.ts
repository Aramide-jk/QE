import { NextResponse } from "next/server";

import { NO_STORE_HEADERS } from "@/server/http/no-store";


/**
 * Liveness endpoint for the Next.js application only. It intentionally does
 * not assert database, queue, payment, or storage availability.
 */
export async function GET() {
  return NextResponse.json(
    {
      status: "ok",
      service: "quickerrand-web-api",
      mode: "prototype",
    },
    { headers: NO_STORE_HEADERS },
  );
}
