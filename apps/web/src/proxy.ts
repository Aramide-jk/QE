import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { refreshSupabaseSession } from "@/lib/supabase/proxy";

// Routes that require an authenticated account
const PROTECTED_PREFIXES = [
  "/profile",
  "/orders",
  "/checkout",
  "/messages",
  "/wallet",
  "/vendor",
  "/runner",
  "/admin",
];

function redirectWithRefreshedCookies(
  response: NextResponse,
  destination: URL,
): NextResponse {
  const redirect = NextResponse.redirect(destination);
  response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  return redirect;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow vendor apply page to be accessible for new applicants
  const isVendorApply = pathname === "/vendor/apply";

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  const supabaseSession = await refreshSupabaseSession(request);

  if (!isProtected) {
    return supabaseSession.response;
  }

  const token = request.cookies.get("quickerrand_token")?.value;
  const refreshToken = request.cookies.get("quickerrand_refresh_token")?.value;
  const hasLegacySession = Boolean(token || refreshToken);
  const isAuthenticated = supabaseSession.configured
    ? Boolean(supabaseSession.userId)
    : hasLegacySession;

  // 1. Authentication check: requires active access token or valid 7-day rolling refresh session
  if (!isAuthenticated) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", pathname);
    return redirectWithRefreshedCookies(supabaseSession.response, loginUrl);
  }

  // 2. Role-based authorization check
  const rawUser = request.cookies.get("quickerrand_user")?.value;
  let userRoles: string[] = [...supabaseSession.roles];
  if (!supabaseSession.configured && rawUser) {
    try {
      const parsed = JSON.parse(decodeURIComponent(rawUser));
      userRoles = Array.isArray(parsed?.roles) ? parsed.roles : [];
    } catch {
      // Cookie corrupted or invalid
    }
  }

  // Root section redirects
  if (pathname === "/runner") {
    return redirectWithRefreshedCookies(
      supabaseSession.response,
      new URL("/runner/dashboard", request.url),
    );
  }
  if (pathname === "/vendor") {
    return redirectWithRefreshedCookies(
      supabaseSession.response,
      new URL("/vendor/overview", request.url),
    );
  }

  // Admin route protection: Super Admin only
  if (pathname.startsWith("/admin")) {
    if (!userRoles.includes("SUPER_ADMIN")) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      return redirectWithRefreshedCookies(supabaseSession.response, loginUrl);
    }
  }

  // Vendor workspace protection: Vendor owner/staff or Super Admin
  if (pathname.startsWith("/vendor") && !isVendorApply) {
    const isVendor =
      userRoles.includes("VENDOR_OWNER") ||
      userRoles.includes("VENDOR_STAFF") ||
      userRoles.includes("SUPER_ADMIN");
    if (!isVendor) {
      return redirectWithRefreshedCookies(
        supabaseSession.response,
        new URL("/vendor/apply", request.url),
      );
    }
  }

  // Runner workspace protection: Verified runner or Super Admin
  if (pathname.startsWith("/runner")) {
    const isRunner =
      userRoles.includes("RUNNER") || userRoles.includes("SUPER_ADMIN");
    if (!isRunner) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      return redirectWithRefreshedCookies(supabaseSession.response, loginUrl);
    }
  }

  return supabaseSession.response;
}

export const config = {
  matcher: [
    "/profile/:path*",
    "/orders/:path*",
    "/checkout/:path*",
    "/messages/:path*",
    "/wallet/:path*",
    "/vendor/:path*",
    "/runner/:path*",
    "/admin/:path*",
  ],
};
