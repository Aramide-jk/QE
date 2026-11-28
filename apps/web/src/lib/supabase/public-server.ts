import "server-only";

import { createClient } from "@supabase/supabase-js";

import { requireSupabasePublicConfig } from "./config";

/**
 * Server-only client for public, RLS-constrained discovery data. It never uses
 * a service-role key and cannot bypass the policies in Supabase migrations.
 */
export function createSupabasePublicServerClient() {
  const { url, publishableKey } = requireSupabasePublicConfig();
  return createClient(url, publishableKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
