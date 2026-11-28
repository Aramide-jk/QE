import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { getSupabasePublicConfig } from "./config";

export interface SupabaseProxySession {
  readonly configured: boolean;
  readonly userId: string | null;
  readonly roles: readonly string[];
  readonly response: NextResponse;
}

/**
 * Refreshes Supabase's cookie session in Next 16's proxy boundary. Roles come
 * from the signed session and, when available, the RLS-protected profile; a
 * browser-managed role cookie is never authority.
 */
export async function refreshSupabaseSession(
  request: NextRequest,
): Promise<SupabaseProxySession> {
  const config = getSupabasePublicConfig();
  let response = NextResponse.next({ request });

  if (!config) {
    return { configured: false, userId: null, roles: [], response };
  }

  const supabase = createServerClient(config.url, config.publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(values) {
        values.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        values.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  const { data, error } = await supabase.auth.getClaims();
  const sessionClaims = data?.claims;
  if (error || !sessionClaims) {
    return { configured: true, userId: null, roles: [], response };
  }

  const claims = sessionClaims as {
    sub?: unknown;
    app_metadata?: { roles?: unknown };
  };
  const claimRoles = Array.isArray(claims.app_metadata?.roles)
    ? claims.app_metadata.roles.filter(
        (role): role is string => typeof role === "string",
      )
    : [];
  const userId = typeof claims.sub === "string" ? claims.sub : null;
  const { data: profile } = userId
    ? await supabase
        .from("profiles")
        .select("roles")
        .eq("id", userId)
        .maybeSingle()
    : { data: null };
  const roles = Array.isArray(profile?.roles)
    ? profile.roles.filter((role): role is string => typeof role === "string")
    : claimRoles;

  return {
    configured: true,
    userId,
    roles,
    response,
  };
}
