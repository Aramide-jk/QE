"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Store,
  Bike,
  PackageCheck,
  SendHorizontal,
  Flame,
  Sliders,
  Banknote,
  WalletCards,
  MapPin,
  Headset,
  Tag,
  BarChart3,
  Bell,
  ShieldCheck,
  Settings,
  History,
  Menu,
  X,
  ChevronDown,
  Building2,
  Calendar,
  Search,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { routes } from "@/lib/routes";
import { useAdmin } from "./admin-context";
import type { AdminView } from "./types";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  badge?: string | number;
}

interface NavGroup {
  group: string;
  items: NavItem[];
}

export function AdminLayout({
  children,
  currentView,
}: {
  children: React.ReactNode;
  currentView: AdminView;
}) {
  const pathname = usePathname();
  const {
    selectedCampus,
    setSelectedCampus,
    campuses,
    dateRange,
    setDateRange,
    notificationMessage,
    searchQuery,
    setSearchQuery,
    tickets,
    orders,
    dispatchJobs,
  } = useAdmin();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const pendingTicketsCount = tickets.filter((t) => t.status === "open").length;
  const unassignedJobsCount = dispatchJobs.filter((j) => j.matchingStatus !== "assigned").length;

  const navGroups: NavGroup[] = [
    {
      group: "Core Operations",
      items: [
        { label: "Overview", href: routes.admin.overview, icon: LayoutDashboard },
        { label: "Users (Buyers)", href: routes.admin.users, icon: Users },
        { label: "Vendors", href: routes.admin.vendors, icon: Store },
        { label: "Runners", href: routes.admin.runners, icon: Bike },
        { label: "Orders & Requests", href: routes.admin.orders, icon: PackageCheck, badge: orders.length },
        { label: "Dispatch Centre", href: routes.admin.dispatch, icon: SendHorizontal, badge: unassignedJobsCount > 0 ? unassignedJobsCount : undefined },
      ],
    },
    {
      group: "Platform Controls",
      items: [
        { label: "Services", href: routes.admin.services, icon: Flame },
        { label: "Pricing & Fees", href: routes.admin.pricing, icon: Sliders },
        { label: "Campuses & Zones", href: routes.admin.campuses, icon: MapPin },
        { label: "Promotions", href: routes.admin.promotions, icon: Tag },
      ],
    },
    {
      group: "Finance & Balances",
      items: [
        { label: "Finance & Payouts", href: routes.admin.finance, icon: Banknote },
        { label: "Wallets", href: routes.admin.wallets, icon: WalletCards },
      ],
    },
    {
      group: "Support & Safety",
      items: [
        { label: "Support & Disputes", href: routes.admin.support, icon: Headset, badge: pendingTicketsCount > 0 ? pendingTicketsCount : undefined },
        { label: "Notifications", href: routes.admin.notifications, icon: Bell },
        { label: "Audit Trail", href: routes.admin.audit, icon: History },
      ],
    },
    {
      group: "Governance",
      items: [
        { label: "Analytics & Reports", href: routes.admin.analytics, icon: BarChart3 },
        { label: "Admin Team", href: routes.admin.team, icon: ShieldCheck },
        { label: "Settings & Security", href: routes.admin.settings, icon: Settings },
      ],
    },
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col bg-surface border-r border-border">
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between border-b border-border px-5">
        <Link href={routes.admin.overview} className="flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-xl bg-action text-white font-bold text-base shadow-xs">
            QE
          </div>
          {!collapsed && (
            <div>
              <span className="font-semibold text-text tracking-tight text-sm">
                QuickErrand
              </span>
              <span className="ml-1.5 rounded bg-surface-brand-soft px-1.5 py-0.5 text-[10px] font-semibold text-action uppercase tracking-wide">
                Super Admin
              </span>
            </div>
          )}
        </Link>
      </div>

      {/* Nav Groups */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {navGroups.map((group) => (
          <div key={group.group}>
            {!collapsed && (
              <p className="px-3 text-[11px] font-semibold text-text-muted/70 tracking-wider uppercase mb-1.5">
                {group.group}
              </p>
            )}
            <nav className="space-y-0.5">
              {group.items.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href === routes.admin.overview && pathname === "/admin") ||
                  (item.href === routes.admin.users && pathname === routes.admin.people);
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    title={collapsed ? item.label : undefined}
                    className={`group flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                      isActive
                        ? "bg-surface-brand-soft text-action font-semibold"
                        : "text-text-muted hover:bg-surface-subtle hover:text-text"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon
                        className={`size-4 shrink-0 transition-colors ${
                          isActive
                            ? "text-action"
                            : "text-text-muted group-hover:text-text"
                        }`}
                      />
                      {!collapsed && <span>{item.label}</span>}
                    </div>

                    {!collapsed && item.badge !== undefined && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          isActive
                            ? "bg-action text-white"
                            : "bg-surface-subtle text-text-muted"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>
        ))}
      </div>

      {/* Footer Profile Pill */}
      <div className="border-t border-border p-3">
        <div className="flex items-center gap-3 rounded-xl bg-surface-subtle p-2.5">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-text text-white text-xs font-semibold">
            JI
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="truncate text-xs font-medium text-text">
                Jamilu Ibrahim
              </p>
              <p className="truncate text-[11px] text-text-muted">
                Super Admin · All Access
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-canvas text-text font-sans antialiased">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:block transition-all duration-200 shrink-0 ${
          collapsed ? "w-16" : "w-64"
        }`}
      >
        <div className="fixed inset-y-0 z-30 flex flex-col w-inherit">
          {sidebarContent}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative flex w-72 flex-col bg-surface shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Viewport */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top Navbar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border bg-surface/95 px-4 sm:px-6 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden rounded-lg p-2 text-text-muted hover:bg-surface-subtle hover:text-text"
              aria-label="Open navigation menu"
            >
              <Menu className="size-5" />
            </button>

            {/* Campus Selector */}
            <div className="hidden sm:flex items-center gap-2 rounded-lg border border-border bg-surface-subtle px-2.5 py-1 text-xs font-medium text-text">
              <Building2 className="size-3.5 text-text-muted" />
              <select
                value={selectedCampus}
                onChange={(e) => setSelectedCampus(e.target.value)}
                className="bg-transparent text-xs font-medium text-text focus:outline-none cursor-pointer"
              >
                <option value="all">All Campuses (Consolidated)</option>
                {campuses.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Date Range Selector */}
            <div className="hidden lg:flex items-center gap-2 rounded-lg border border-border bg-surface-subtle px-2.5 py-1 text-xs font-medium text-text">
              <Calendar className="size-3.5 text-text-muted" />
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="bg-transparent text-xs font-medium text-text focus:outline-none cursor-pointer"
              >
                <option value="today">Today (Live)</option>
                <option value="7d">Last 7 Days</option>
                <option value="30d">This Month</option>
                <option value="all">All Time</option>
              </select>
            </div>
          </div>

          {/* Right Header Utilities */}
          <div className="flex items-center gap-2.5">
            {/* Global Search shortcut */}
            <div className="relative hidden md:block w-48 xl:w-64">
              <Search className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-text-muted" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search orders, users..."
                className="h-8 w-full rounded-lg border border-border bg-surface-subtle pl-8 pr-2.5 text-xs text-text placeholder:text-text-muted/70 focus:border-action focus:bg-surface focus:outline-none"
              />
            </div>

            {/* Alerts notification icon */}
            <Link
              href={routes.admin.support}
              className="relative rounded-lg p-2 text-text-muted hover:bg-surface-subtle hover:text-text"
              title="Support & Safety Incidents"
            >
              <Bell className="size-4" />
              {pendingTicketsCount > 0 && (
                <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-danger" />
              )}
            </Link>

            {/* Operator Badge */}
            <div className="flex items-center gap-2 border-l border-border pl-2.5 sm:pl-3">
              <span className="hidden xl:inline-block text-xs font-medium text-text">
                Jamilu Ibrahim
              </span>
              <span className="inline-flex items-center rounded-md bg-success-soft px-2 py-0.5 text-[11px] font-medium text-success">
                Online
              </span>
            </div>
          </div>
        </header>

        {/* Global Toast Alert Banner */}
        {notificationMessage && (
          <div className="sticky top-16 z-20 flex items-center justify-between border-b border-action/20 bg-surface-brand-soft px-6 py-2.5 text-xs font-medium text-action animate-in slide-in-from-top duration-150">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="size-4 shrink-0 text-action" />
              <span>{notificationMessage}</span>
            </div>
          </div>
        )}

        {/* Page Content Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {children}
        </main>
      </div>
    </div>
  );
}
