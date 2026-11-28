"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import { Menu } from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { cn } from "@/lib/cn";

export interface WorkspaceNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export interface WorkspaceUser {
  name: string;
  avatar: string;
  href?: string;
}

export function WorkspaceShell({
  label,
  nav,
  children,
  navPosition = "side",
  user,
}: {
  label: string;
  nav: WorkspaceNavItem[];
  children: React.ReactNode;
  navPosition?: "side" | "top";
  user?: WorkspaceUser;
}) {
  const pathname = usePathname();
  const isTopNav = navPosition === "top";

  return (
    <div className="min-h-dvh bg-canvas pb-20 lg:pb-0">
      <header className="sticky top-0 z-40 border-b border-border bg-surface">
        <div className="mx-auto flex h-17 max-w-345 items-center gap-4 px-4 sm:px-6 lg:px-8">
          <Link href={nav[0]?.href ?? "/"} aria-label="QuickErrand home">
            <BrandLogo className="h-14 sm:h-12" />
          </Link>
          <span className="hidden border-l border-border pl-4 text-sm font-medium text-text-muted sm:block">
            {label}
          </span>

          {isTopNav && (
            <nav
              aria-label={`${label} navigation`}
              className="ml-auto hidden items-center gap-1 lg:flex"
            >
              {nav.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative flex min-h-11 items-center gap-2 rounded-xl px-3.5 text-sm font-medium transition-colors",
                      active
                        ? "bg-surface-brand-soft text-action"
                        : "text-text-muted hover:bg-surface-subtle hover:text-text",
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          )}

          {isTopNav && user && (
            <Link
              href={user.href ?? nav.find((i) => i.label.toLowerCase().includes("profile"))?.href ?? "/"}
              className="hidden items-center gap-2 border-l border-border pl-4 xl:flex"
            >
              <Image
                src={user.avatar}
                alt=""
                width={36}
                height={36}
                unoptimized={user.avatar.startsWith("data:")}
                className="size-9 rounded-full object-cover"
              />
              <span className="text-sm font-medium">{user.name}</span>
            </Link>
          )}

          <span
            className={cn(
              "rounded-lg bg-surface-brand-soft px-3 py-2 text-xs font-medium text-action",
              isTopNav ? "ml-auto lg:ml-2" : "ml-auto",
            )}
          >
            Demo workspace
          </span>
        </div>
      </header>

      {isTopNav ? (
        <div className="mx-auto w-full max-w-345">
          <main
            id="main-content"
            tabIndex={-1}
            className="min-w-0 px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
          >
            <a className="skip-link" href="#main-content">
              Skip to main content
            </a>
            {children}
          </main>
        </div>
      ) : (
        <div className="mx-auto grid max-w-[1500px] lg:grid-cols-[13.5rem_minmax(0,1fr)]">
          <aside className="hidden border-r border-border bg-surface lg:block">
            <nav aria-label={`${label} navigation`} className="sticky top-16 p-3">
              {nav.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "mt-1 flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm transition-colors",
                      active
                        ? "bg-surface-brand-soft font-medium text-action"
                        : "text-text-muted hover:bg-surface-subtle hover:text-text",
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </aside>
          <main
            id="main-content"
            tabIndex={-1}
            className="min-w-0 px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
          >
            <a className="skip-link" href="#main-content">
              Skip to main content
            </a>
            {children}
          </main>
        </div>
      )}

      <nav
        aria-label={`${label} navigation`}
        className={cn(
          "fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden",
          nav.length === 5 ? "grid grid-cols-5 px-1" : "flex gap-1 overflow-x-auto p-2",
        )}
      >
        {nav.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex flex-col items-center justify-center gap-1 text-[11px] transition-colors",
                nav.length === 5 ? "min-h-16" : "min-h-11 min-w-[4.75rem] flex-1 rounded-lg px-2 text-[10px]",
                active
                  ? "font-medium text-action"
                  : "text-text-muted",
              )}
            >
              <Icon className="size-5" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>
      <span className="sr-only">
        <Menu aria-hidden="true" />
      </span>
    </div>
  );
}
