import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { routes } from "@/lib/routes";

import {
  apiClient,
  setStoredSession,
  setStoredSupabaseSession,
  clearStoredSession,
  ApiError,
  type AuthTokensResult,
  type ApiUser,
} from "./api-client";

export interface RegisterPayload {
  email: string;
  phone: string;
  password: string;
  fullName: string;
}

export interface LoginPayload {
  identifier: string;
  password: string;
}

function rolesFromMetadata(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((role): role is string => typeof role === "string")
    : [];
}

function toAuthTokens(
  user: {
    id: string;
    email?: string;
    phone?: string;
    user_metadata?: Record<string, unknown>;
    app_metadata?: Record<string, unknown>;
  },
  session: {
    access_token: string;
    expires_in?: number;
    refresh_token?: string;
  } | null,
): AuthTokensResult {
  const userMetadata = user.user_metadata ?? {};
  const roles = rolesFromMetadata(user.app_metadata?.roles);

  return {
    accessToken: session?.access_token ?? "",
    refreshToken: session?.refresh_token,
    expiresInSeconds: session?.expires_in ?? 0,
    user: {
      id: user.id,
      email: user.email ?? "",
      phone:
        user.phone ??
        (typeof userMetadata.phone === "string" ? userMetadata.phone : ""),
      fullName:
        typeof userMetadata.full_name === "string"
          ? userMetadata.full_name
          : (user.email ?? "Campus User"),
      roles,
      activeRole: roles[0] ?? "BUYER",
    },
  };
}

function supabaseError(error: { message: string; status?: number }): ApiError {
  return new ApiError(
    error.status ?? 400,
    "SUPABASE_AUTH_ERROR",
    error.message,
  );
}

export const authApi = {
  async register(payload: RegisterPayload): Promise<AuthTokensResult> {
    if (getSupabasePublicConfig()) {
      const supabase = createSupabaseBrowserClient();
      const { data, error } = await supabase.auth.signUp({
        email: payload.email,
        password: payload.password,
        options: {
          data: {
            full_name: payload.fullName,
            phone: payload.phone,
          },
        },
      });

      if (error || !data.user) {
        throw supabaseError(
          error ?? { message: "Account registration did not return a user." },
        );
      }

      if (!data.session) {
        throw new ApiError(
          202,
          "EMAIL_CONFIRMATION_REQUIRED",
          "Check your email and confirm your account before signing in.",
        );
      }

      const result = toAuthTokens(data.user, data.session);
      // Keep legacy UI guards in sync while Supabase remains the authoritative
      // browser session and refresh source.
      setStoredSupabaseSession(result);
      return result;
    }

    const result = await apiClient<AuthTokensResult>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    setStoredSession(result);
    return result;
  },

  async login(payload: LoginPayload): Promise<AuthTokensResult> {
    if (getSupabasePublicConfig()) {
      const supabase = createSupabaseBrowserClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: payload.identifier,
        password: payload.password,
      });

      if (error || !data.user) {
        throw supabaseError(
          error ?? { message: "Sign-in did not return a user." },
        );
      }

      const result = toAuthTokens(data.user, data.session);
      setStoredSupabaseSession(result);
      return result;
    }

    const result = await apiClient<AuthTokensResult>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    setStoredSession(result);
    return result;
  },

  async getMe(): Promise<ApiUser> {
    if (getSupabasePublicConfig()) {
      return apiClient<ApiUser>("/auth/me");
    }

    return apiClient<ApiUser>("/auth/me");
  },

  async updateProfile(input: {
    fullName: string;
    phone: string;
  }): Promise<ApiUser> {
    return apiClient<ApiUser>("/auth/profile", {
      method: "PATCH",
      body: JSON.stringify(input),
    });
  },

  async requestPasswordRecovery(email: string): Promise<void> {
    if (!getSupabasePublicConfig()) {
      throw new ApiError(
        503,
        "SUPABASE_NOT_CONFIGURED",
        "Password recovery is not configured.",
      );
    }
    const redirectTo = `${window.location.origin}${routes.forgotPassword}?reset=1`;
    const { error } =
      await createSupabaseBrowserClient().auth.resetPasswordForEmail(email, {
        redirectTo,
      });
    if (error) throw supabaseError(error);
  },

  async completePasswordRecovery(password: string): Promise<void> {
    if (!getSupabasePublicConfig()) {
      throw new ApiError(
        503,
        "SUPABASE_NOT_CONFIGURED",
        "Password recovery is not configured.",
      );
    }
    const { error } = await createSupabaseBrowserClient().auth.updateUser({
      password,
    });
    if (error) throw supabaseError(error);
  },

  async logout(): Promise<void> {
    if (getSupabasePublicConfig()) {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
      clearStoredSession();
      return;
    }

    try {
      const legacyToken =
        typeof window !== "undefined"
          ? localStorage.getItem("quickerrand_refresh_token")
          : null;
      await apiClient("/auth/logout", {
        method: "POST",
        body: JSON.stringify(legacyToken ? { refreshToken: legacyToken } : {}),
      });
    } catch {
      // In case server unreachable, still purge local session
    } finally {
      clearStoredSession();
    }
  },
};
