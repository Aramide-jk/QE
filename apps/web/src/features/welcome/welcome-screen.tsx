import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Bike,
  Package,
  ShoppingBag,
  WalletCards,
} from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { routes } from "@/lib/routes";

const services = [
  { label: "Shop", icon: ShoppingBag },
  { label: "Send", icon: Package },
  { label: "Request", icon: Bike },
  { label: "Earn", icon: WalletCards },
];

export function WelcomeScreen() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="relative isolate flex h-dvh min-h-dvh flex-col overflow-hidden bg-[#f8fcf8] px-4 py-3 text-[#123725] sm:px-6 sm:py-4"
    >
      <a className="skip-link" href="#welcome-actions">
        Skip to actions
      </a>

      <div
        aria-hidden="true"
        className="absolute -left-36 -top-36 size-[27rem] rounded-full bg-[radial-gradient(circle_at_center,_#d8ffd7_0%,_#effdef_55%,_transparent_70%)] opacity-80"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-44 -right-44 size-[34rem] rounded-full bg-[radial-gradient(circle_at_center,_#dcffcc_0%,_#edffea_54%,_transparent_70%)] opacity-80"
      />

      <header className="relative z-10 flex h-12 w-full shrink-0 items-center justify-between sm:h-14">
        <Link
          href={routes.welcome}
          aria-label="QuickErrand home"
        >
          <BrandLogo className="h-12 contrast-125 saturate-125 sm:h-14" />
        </Link>
        <Link
          href={routes.login}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-semibold text-[#064d30] transition-colors hover:bg-[#e8f8ea] sm:text-base"
        >
          Log In
          <ArrowRight className="size-4 -rotate-45 text-[#70bf20]" aria-hidden="true" />
        </Link>
      </header>

      <section
        className="welcome-entrance relative z-10 mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center py-2 text-center sm:max-w-5xl sm:py-3"
        aria-labelledby="welcome-title"
      >
        <div
          className="relative mb-4 grid size-[clamp(7.5rem,18vh,14rem)] place-items-center sm:mb-5"
          aria-hidden="true"
        >
          <div className="welcome-ring absolute inset-0 z-20 rounded-full border-2 border-[#b9f1b9]" />
          <div className="welcome-ring welcome-ring-delay absolute inset-4 z-20 rounded-full border-2 border-[#91e38d]" />
          <div className="welcome-orbit absolute inset-0 z-30 rounded-full">
            <span className="absolute -right-1 top-9 size-4 rounded-full bg-[#8bea32] shadow-[0_3px_9px_rgb(91_180_31_/_0.32)]" />
          </div>
          <div className="welcome-orbit-reverse absolute inset-4 z-30 rounded-full">
            <span className="absolute -left-2 bottom-11 size-3.5 rounded-full bg-[#9bea31] shadow-[0_3px_9px_rgb(91_180_31_/_0.3)]" />
          </div>
          <Image
            src="/brand/quickerrand-icon.png"
            alt=""
            width={220}
            height={220}
            priority
            className="relative z-10 size-[72%] rounded-[2rem] object-cover"
          />
        </div>

        <h1
          id="welcome-title"
          className="max-w-5xl text-[clamp(1.75rem,4.4vw,3.75rem)] font-semibold leading-[1.08] tracking-[-0.04em] text-[#064d30]"
        >
          <span className="block">Go about your day.</span>
          <span className="mt-1 block text-[#168d43]">
            We&apos;ll handle the errands.
          </span>
        </h1>
        <p className="mt-3 text-sm font-medium leading-5 text-[#51685b] sm:mt-4 sm:text-lg sm:leading-6">
          Everything you need around campus, delivered.
        </p>

        <ul className="mt-5 flex flex-wrap justify-center gap-x-3 gap-y-2 sm:mt-6 sm:flex-nowrap sm:gap-x-6">
          {services.map(({ label, icon: Icon }, index) => (
            <li
              key={label}
              className="flex items-center gap-2 text-xs font-semibold text-[#075337] sm:gap-3 sm:text-base"
            >
              {index > 0 && (
                <span
                  className="mr-1 hidden h-7 w-px bg-[#cbdacf] sm:block"
                  aria-hidden="true"
                />
              )}
              <span className="grid size-9 place-items-center rounded-xl bg-[#e8f8ea] text-[#075337] sm:size-11">
                <Icon className="size-4 sm:size-5" aria-hidden="true" />
              </span>
              {label}
            </li>
          ))}
        </ul>

        <div id="welcome-actions" className="mt-6 grid w-full max-w-2xl gap-2 sm:mt-7 sm:gap-3">
          <Link
            href={routes.signup}
            className="inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-[#00843d] px-6 text-sm font-bold text-white shadow-[0_12px_25px_rgb(0_132_61_/_0.18)] transition-[transform,background-color,box-shadow] hover:bg-[#006f34] hover:shadow-[0_15px_28px_rgb(0_132_61_/_0.24)] active:scale-[0.99] sm:min-h-14 sm:text-lg"
          >
            Get Started
            <ArrowRight className="size-5" aria-hidden="true" />
          </Link>
          <Link
            href={routes.home}
            className="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-[#08613d] bg-white/55 px-6 text-sm font-bold text-[#075337] transition-colors hover:bg-[#e8f8ea] sm:min-h-14 sm:text-lg"
          >
            Explore as Guest
          </Link>
        </div>

        <p className="mt-4 text-xs text-[#64756b] sm:mt-5 sm:text-sm">
          Already have an account?{" "}
          <Link
            href={routes.login}
            className="font-bold text-[#55af22] underline-offset-4 hover:underline"
          >
            Log In
          </Link>
        </p>
      </section>
    </main>
  );
}
