"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { Suspense, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { FormField, TextInput } from "@/components/ui/form-field";
import { useBuyerDemo } from "@/features/buyer-state/buyer-demo-provider";
import { authApi } from "@/lib/api/auth.api";
import { ApiError } from "@/lib/api/api-client";
import { routes } from "@/lib/routes";

function AuthCardContent({ mode }: { mode: "login" | "signup" | "recovery" }) {
  const { dispatch } = useBuyerDemo();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [name, setName] = useState("");
  const isPasswordReset =
    mode === "recovery" && searchParams.get("reset") === "1";

  const copy = {
    login: ["Welcome back", "Continue to your campus errands."],
    signup: ["Create your account", "Start ordering or requesting errands."],
    recovery: isPasswordReset
      ? [
          "Choose a new password",
          "Set a new password for your QuickErrand account.",
        ]
      : [
          "Reset your password",
          "We’ll send recovery instructions to your email.",
        ],
  }[mode];

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    if (mode === "recovery") {
      setLoading(true);
      try {
        if (isPasswordReset) {
          if (password.length < 8) {
            setErrorMessage("Use a password of at least 8 characters.");
            return;
          }
          await authApi.completePasswordRecovery(password);
        } else {
          await authApi.requestPasswordRecovery(email.trim());
        }
        setSent(true);
      } catch (error) {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Password recovery is unavailable. Please try again.",
        );
      } finally {
        setLoading(false);
      }
      return;
    }

    const identifier = email.trim();
    const pass = password;

    if (!identifier || !pass) {
      setErrorMessage("Please enter both email and password.");
      return;
    }

    setLoading(true);
    let userRoles: string[] = [];
    try {
      if (mode === "login") {
        try {
          const res = await authApi.login({ identifier, password: pass });
          userRoles = res.user.roles || [];
          const isRunnerRole = userRoles.includes("RUNNER");
          const parts = (res.user.fullName || "").split(" ");
          dispatch({
            type: "UPDATE_PROFILE",
            profile: {
              firstName: parts[0] || "User",
              lastName: parts.slice(1).join(" ") || "",
              email: res.user.email,
              phone: res.user.phone,
              isRunner: isRunnerRole,
            },
          });
        } catch (apiErr: unknown) {
          if (apiErr instanceof ApiError && apiErr.status === 401) {
            setErrorMessage("Invalid email or password. Please try again.");
          } else {
            setErrorMessage(
              apiErr instanceof Error
                ? apiErr.message
                :
                "Authentication failed. Please check your credentials.",
            );
          }
          setLoading(false);
          return;
        }
      } else if (mode === "signup") {
        try {
          const res = await authApi.register({
            email: identifier,
            phone: `+23480${Math.floor(10000000 + Math.random() * 90000000)}`,
            password: pass,
            fullName: name.trim() || "Campus User",
          });
          userRoles = res.user.roles || [];
          const parts = (res.user.fullName || "").split(" ");
          dispatch({
            type: "UPDATE_PROFILE",
            profile: {
              firstName: parts[0] || name,
              lastName: parts.slice(1).join(" ") || "",
              email: res.user.email,
              phone: res.user.phone,
            },
          });
        } catch (apiErr: unknown) {
          if (apiErr instanceof ApiError && apiErr.status === 409) {
            setErrorMessage("An account with this email already exists.");
          } else {
            setErrorMessage(
              apiErr instanceof Error
                ? apiErr.message
                :
                "Account creation failed. Please check your details.",
            );
          }
          setLoading(false);
          return;
        }
      }

      dispatch({ type: "SIGN_IN" });

      const fromParam = searchParams.get("from");
      let destination: string = routes.home;
      if (fromParam && fromParam.startsWith("/")) {
        destination = fromParam;
      } else if (userRoles.includes("SUPER_ADMIN")) {
        destination = routes.admin.overview;
      } else if (
        userRoles.includes("VENDOR_OWNER") ||
        userRoles.includes("VENDOR_STAFF")
      ) {
        destination = routes.vendor.overview;
      } else if (userRoles.includes("RUNNER")) {
        destination = routes.runner.dashboard;
      }

      if (typeof window !== "undefined") {
        window.location.href = destination;
      } else {
        router.push(destination);
      }
    } finally {
      setLoading(false);
    }
  }
  return (
    <main className="grid min-h-dvh place-items-center bg-surface-welcome px-4 py-10 text-text">
      <section
        className="w-full max-w-md rounded-card border border-border bg-surface p-6 shadow-card sm:p-8"
        aria-labelledby="auth-title"
      >
        <Link
          href={routes.welcome}
          className="inline-flex items-center gap-2 text-sm font-medium text-text"
        >
          <Image
            src="/brand/quickerrand-icon.png"
            alt=""
            width={38}
            height={38}
          />{" "}
          QuickErrand
        </Link>
        <h1 id="auth-title" className="mt-7 text-2xl font-semibold">
          {copy[0]}
        </h1>
        <p className="mt-2 text-sm leading-6 text-text-muted">{copy[1]}</p>
        {errorMessage && (
          <div
            className="mt-4 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-600"
            role="alert"
          >
            {errorMessage}
          </div>
        )}
        {sent ? (
          <div
            className="mt-6 rounded-xl border border-border-strong bg-success-soft p-4 text-sm text-success"
            role="status"
          >
            {isPasswordReset
              ? "Your password has been updated. You can now sign in."
              : "If this email belongs to an account, recovery instructions have been sent."}
          </div>
        ) : (
          <form className="mt-6 grid gap-4" onSubmit={submit}>
            {mode === "signup" && (
              <FormField label="Full name">
                <TextInput
                  name="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                  required
                />
              </FormField>
            )}
            {!isPasswordReset && (
              <FormField label="Email address">
                <TextInput
                  name="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </FormField>
            )}
            {(mode !== "recovery" || isPasswordReset) && (
              <FormField label="Password">
                <div className="relative">
                  <TextInput
                    name="password"
                    type={isPasswordVisible ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={
                      mode === "login" ? "current-password" : "new-password"
                    }
                    minLength={8}
                    required
                    className="w-full pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setIsPasswordVisible((visible) => !visible)}
                    className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-xl text-text-muted hover:text-action focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
                    aria-label={
                      isPasswordVisible ? "Hide password" : "Show password"
                    }
                    aria-pressed={isPasswordVisible}
                  >
                    {isPasswordVisible ? (
                      <EyeOff className="size-4" aria-hidden="true" />
                    ) : (
                      <Eye className="size-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </FormField>
            )}
            {mode === "login" && (
              <div className="rounded-xl border border-border bg-surface-subtle p-3 text-xs">
                <p className="font-medium text-text">
                  Select a Supabase test account:
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEmail("test-buyer@quickerrand.dev");
                      setPassword("");
                      setErrorMessage(null);
                    }}
                    className="rounded-lg border border-border bg-surface px-2.5 py-1 text-xs font-medium text-text hover:border-action hover:text-action"
                  >
                    Buyer
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEmail("test-vendor@quickerrand.dev");
                      setPassword("");
                      setErrorMessage(null);
                    }}
                    className="rounded-lg border border-border bg-surface px-2.5 py-1 text-xs font-medium text-text hover:border-action hover:text-action"
                  >
                    Vendor
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEmail("test-runner@quickerrand.dev");
                      setPassword("");
                      setErrorMessage(null);
                    }}
                    className="rounded-lg border border-border bg-surface px-2.5 py-1 text-xs font-medium text-text hover:border-action hover:text-action"
                  >
                    Runner
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEmail("test-admin@quickerrand.dev");
                      setPassword("");
                      setErrorMessage(null);
                    }}
                    className="rounded-lg border border-border bg-surface px-2.5 py-1 text-xs font-medium text-text hover:border-action hover:text-action"
                  >
                    Super Admin
                  </button>
                </div>
                <p className="mt-2 text-text-muted">
                  Enter the password you created for that account in Supabase
                  Auth. Passwords are never stored in this app.
                </p>
              </div>
            )}
            <Button type="submit" disabled={loading}>
              {loading
                ? "Connecting..."
                : mode === "login"
                  ? "Log in"
                  : mode === "signup"
                    ? "Create account"
                    : isPasswordReset
                      ? "Update password"
                      : "Send instructions"}
            </Button>
          </form>
        )}
        <div className="mt-5 flex flex-wrap justify-between gap-3 text-sm">
          {mode === "login" ? (
            <>
              <Link className="text-action" href={routes.forgotPassword}>
                Forgot password?
              </Link>
              <Link className="text-action" href={routes.signup}>
                Create account
              </Link>
            </>
          ) : (
            <Link className="text-action" href={routes.login}>
              Back to log in
            </Link>
          )}
        </div>
        <p className="mt-6 border-t border-border pt-4 text-xs leading-5 text-text-muted">
          Account access uses the configured QuickErrand server service.
          Marketplace actions remain subject to service availability and
          approval gates.
        </p>
      </section>
    </main>
  );
}

export function AuthCard(props: { mode: "login" | "signup" | "recovery" }) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex min-h-dvh max-w-md items-center justify-center p-4">
          <div className="w-full rounded-2xl border border-border bg-surface p-6 text-center text-sm text-text-muted shadow-card">
            Loading...
          </div>
        </main>
      }
    >
      <AuthCardContent {...props} />
    </Suspense>
  );
}
