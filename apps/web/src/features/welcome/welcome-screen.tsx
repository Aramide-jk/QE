import Image from "next/image";
import { Bike, Store } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { routes } from "@/lib/routes";
export function WelcomeScreen() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="relative grid min-h-dvh place-items-center overflow-hidden bg-surface-welcome px-4 py-8"
    >
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <div
        aria-hidden="true"
        className="absolute -bottom-36 -left-24 h-80 w-[70%] rotate-6 rounded-[50%] bg-welcome-wave-one"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-48 left-[22%] h-72 w-[76%] -rotate-3 rounded-[50%] bg-welcome-wave-two"
      />
      <section
        className="relative z-10 w-full max-w-4xl rounded-[1.5rem] border border-border-strong  p-6 shadow-card sm:p-10 lg:p-12"
        aria-labelledby="welcome-title"
      >
        <div className="flex items-center gap-4">
          <Image
            src="/brand/quickerrand-icon.png"
            alt=""
            width={120}
            height={120}
            className="size-16 rounded-2xl object-cover sm:size-20"
            priority
          />
          <div>
            <h1
              id="welcome-title"
              className="text-2xl font-semibold tracking-[-.025em] sm:text-4xl"
            >
              Welcome to QuickErrand
            </h1>
            <p className="mt-1 text-sm text-text-muted sm:text-base">
              Everything you need around campus, delivered.
            </p>
          </div>
        </div>
        <p className="mt-7 max-w-3xl text-base leading-7 text-text-muted sm:text-lg">
          Order from campus stores, send packages, request safe errands and earn
          money as a verified runner.
        </p>
        <div className="my-8 grid grid-cols-2 gap-3 border-y border-border py-6 sm:gap-8">
          <div className="text-center">
            <Store className="mx-auto size-7 text-action" aria-hidden="true" />
            <h2 className="mt-3 text-sm font-medium sm:text-base">
              Campus Stores
            </h2>
            <p className="mt-1 text-xs text-text-muted sm:text-sm">
              Food, groceries and more
            </p>
          </div>
          <div className="text-center">
            <Bike className="mx-auto size-7 text-action" aria-hidden="true" />
            <h2 className="mt-3 text-sm font-medium sm:text-base">
              Verified Runners
            </h2>
            <p className="mt-1 text-xs text-text-muted sm:text-sm">
              Pickup and delivery
            </p>
          </div>
        </div>
        <div className="grid gap-3">
          <ButtonLink href={routes.signup} className="w-full">
            Get Started <span aria-hidden="true">→</span>
          </ButtonLink>
          <ButtonLink href={routes.home} variant="secondary" className="w-full">
            Explore as Guest
          </ButtonLink>
        </div>
        <p className="mt-6 text-center text-sm text-text-muted">
          Already have an account?{" "}
          <ButtonLink
            href={routes.login}
            variant="ghost"
            className="min-h-11 px-2"
          >
            Log In
          </ButtonLink>
        </p>
      </section>
    </main>
  );
}
