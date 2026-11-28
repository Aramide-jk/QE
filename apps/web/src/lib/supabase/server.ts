import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import { requireSupabasePublicConfig } from "./config";

/**
 * Use only in Server Components, Route Handlers, and server-side services.
 * Route handlers that refresh sessions must use the proxy cookie bridge so
 * refreshed cookies reach the browser response.
 */
export async function createSupabaseServerClient() {
  const { url, publishableKey } = requireSupabasePublicConfig();
  const cookieStore = await cookies();

  return createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(values) {
        try {
          values.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Server Components cannot persist cookies. The Next proxy refreshes
          // them for browser requests instead.
        }
      },
    },
  });
}
