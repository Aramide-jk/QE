import { NextResponse } from "next/server";

import { getPrototypeCapabilities } from "@/server/capabilities/capabilities.service";
import { NO_STORE_HEADERS } from "@/server/http/no-store";


/**
 * Read-only capability declaration. It prevents clients and operators from
 * treating prototype UI flows as enabled operational services.
 */
export async function GET() {
  return NextResponse.json(getPrototypeCapabilities(), {
    headers: NO_STORE_HEADERS,
  });
}
