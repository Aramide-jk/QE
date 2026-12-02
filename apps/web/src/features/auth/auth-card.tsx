"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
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
    login: ["Welcome back.", "Your campus life, made easier."],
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
          const parts = (res.user.fullName || "").split(" ");
          dispatch({
            type: "START_REAL_SESSION",
            profile: {
              firstName: parts[0] || "User",
              lastName: parts.slice(1).join(" ") || "",
              email: res.user.email,
              phone: res.user.phone,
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
            type: "START_REAL_SESSION",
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
    <main className="relative flex min-h-dvh overflow-hidden bg-[#fbfdfb] px-5 py-7 text-text sm:px-10 sm:py-10">
      <div className="pointer-events-none absolute -left-28 -top-36 size-[28rem] rounded-full bg-[#e3f5e6] sm:-left-20 sm:-top-48 sm:size-[34rem]" />
      <div className="pointer-events-none absolute -bottom-52 -right-36 size-[35rem] rounded-full bg-[#e3f5e6] sm:-bottom-64 sm:-right-40 sm:size-[46rem]" />
      <Link
        href={routes.welcome}
        className="absolute left-5 top-7 z-10 inline-flex items-center gap-2 text-sm font-medium text-text hover:text-action focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-action sm:left-10 sm:top-10 sm:text-base"
      >
        <ArrowLeft className="size-5" aria-hidden="true" />
        Back
      </Link>
      <section
        className="relative z-10 mx-auto flex w-full max-w-[28rem] flex-col self-center pb-4 pt-10 sm:pb-7"
        aria-labelledby="auth-title"
      >
        <Link href={routes.welcome} className="mx-auto flex flex-col items-center text-center" aria-label="QuickErrand welcome page">
          <span className="relative mb-1 grid size-[7.5rem] place-items-center" aria-hidden="true">
            <span className="welcome-ring absolute inset-0 z-20 rounded-full border-2 border-[#b9f1b9]" />
            <span className="welcome-ring welcome-ring-delay absolute inset-4 z-20 rounded-full border-2 border-[#91e38d]" />
            <span className="welcome-orbit absolute inset-0 z-30 rounded-full">
              <span className="absolute -right-1 top-9 size-4 rounded-full bg-[#8bea32] shadow-[0_3px_9px_rgb(91_180_31_/_0.32)]" />
            </span>
            <span className="welcome-orbit-reverse absolute inset-4 z-30 rounded-full">
              <span className="absolute -left-2 bottom-11 size-3.5 rounded-full bg-[#9bea31] shadow-[0_3px_9px_rgb(91_180_31_/_0.3)]" />
            </span>
            <Image src="/brand/quickerrand-icon.png" alt="" width={220} height={220} className="relative z-10 size-[72%] rounded-[1.4rem] object-cover" priority />
          </span>
          <span className="mt-3 text-xl font-bold tracking-tight text-[#005c36]">QuickErrand</span>
        </Link>
        <div className="mt-9 text-center sm:mt-11">
        <h1 id="auth-title" className="text-3xl font-bold tracking-tight text-[#123b29] sm:text-[2.65rem]">
          {copy[0]}
        </h1>
        <p className="mt-2 text-base text-text-muted sm:text-lg">{copy[1]}</p>
        </div>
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
          <form className="mt-9 grid gap-5" onSubmit={submit}>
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
                <div className="relative">
                <Mail className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-text-muted" aria-hidden="true" />
                <TextInput
                  name="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  placeholder="Enter your email address"
                  required className="w-full border-[#cfe2d3] py-3 pl-12 text-base placeholder:text-[#8d9b93]"
                />
                </div>
              </FormField>
            )}
            {(mode !== "recovery" || isPasswordReset) && (
              <FormField label="Password">
                <div className="relative">
                  <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 z-10 size-5 -translate-y-1/2 text-text-muted" aria-hidden="true" />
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
                    placeholder={mode === "login" ? "Enter your password" : undefined}
                    className="w-full border-[#cfe2d3] py-3 pl-12 pr-12 text-base placeholder:text-[#8d9b93]"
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
              <Link className="-mt-1 text-right text-sm font-medium text-action hover:underline" href={routes.forgotPassword}>
                Forgot password?
              </Link>
            )}
            <Button type="submit" disabled={loading} className="min-h-14 text-base font-semibold">
              {loading
                ? "Connecting..."
                : mode === "login"
                  ? "Log In"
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
            <p className="w-full text-center text-text-muted">Don&apos;t have an account? <Link className="font-semibold text-action hover:underline" href={routes.signup}>Sign up</Link></p>
          ) : (
            <Link className="text-action" href={routes.login}>
              Back to log in
            </Link>
          )}
        </div>
        <p className="mt-12 text-center text-xs text-text-muted">Secure account access</p>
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
