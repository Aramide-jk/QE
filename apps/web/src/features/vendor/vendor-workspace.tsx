"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { BarChart3, Bell, CalendarClock, CheckCircle2, ClipboardList, FolderKanban, MapPin, MessageCircle, Plus, Search, Settings, WalletCards } from "lucide-react";
import { useState, type FormEvent } from "react";
import { WorkspaceShell, type WorkspaceNavItem } from "@/components/layout/workspace-shell";
import { Button } from "@/components/ui/button";
import { TextInput } from "@/components/ui/form-field";
import { StatusPill } from "@/components/ui/status-pill";
import { cn } from "@/lib/cn";
import { VendorCatalogTab, VendorOrdersTab, VendorOverviewTab } from "@/features/vendor/vendor-commerce-tabs";
import { VendorAvailabilityTab, VendorEarningsTab, VendorInquiriesTab, VendorSettingsTab } from "@/features/vendor/vendor-operations-tabs";
import { useVendorWorkspace, VendorWorkspaceProvider } from "@/features/vendor/vendor-state";
import { routes } from "@/lib/routes";

type VendorView = "overview" | "orders" | "catalog" | "inquiries" | "availability" | "earnings" | "settings";

const navigation: Record<VendorView, WorkspaceNavItem> = {
  overview: { label: "Overview", href: routes.vendor.overview, icon: BarChart3 },
  orders: { label: "Orders", href: routes.vendor.orders, icon: ClipboardList },
  catalog: { label: "Catalog", href: routes.vendor.catalog, icon: FolderKanban },
  inquiries: { label: "Inquiries", href: routes.vendor.inquiries, icon: MessageCircle },
  availability: { label: "Availability", href: routes.vendor.availability, icon: CalendarClock },
  earnings: { label: "Earnings", href: routes.vendor.earnings, icon: WalletCards },
  settings: { label: "Settings", href: routes.vendor.settings, icon: Settings },
};

const pageCopy: Record<VendorView, { eyebrow: string; title: string; description: string }> = {
  overview: { eyebrow: "Vendor dashboard", title: "Vendor Dashboard", description: "Review current work, customer requests and business performance." },
  orders: { eyebrow: "Store workspace", title: "Orders", description: "Confirm stock and accepted terms before buyers complete payment." },
  catalog: { eyebrow: "Store management", title: "Catalog", description: "Manage approved products and the availability buyers see." },
  inquiries: { eyebrow: "Customer messages", title: "Inquiries & quotes", description: "Reply to buyer questions and send structured, expiring quotes." },
  availability: { eyebrow: "Store operations", title: "Availability", description: "Set current service status, hours and supported booking windows." },
  earnings: { eyebrow: "Sales & settlement", title: "Earnings", description: "Review sales and settlement records without implying funds have moved." },
  settings: { eyebrow: "Vendor workspace", title: "Business settings", description: "Manage the profile, people, approvals and permitted preferences." },
};

export function VendorWorkspace({ view }: { view: VendorView }) {
  return <VendorWorkspaceProvider><VendorWorkspaceContent view={view} /></VendorWorkspaceProvider>;
}

function VendorWorkspaceContent({ view }: { view: VendorView }) {
  const router = useRouter();
  const { business, state, permissions, notifications, selectBusiness, markNotificationRead, markAllNotificationsRead } = useVendorWorkspace();
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const copy = pageCopy[view];
  const nav = (["overview", "orders", "catalog", "inquiries", "availability", "earnings", "settings"] as VendorView[])
    .filter((item) => (item === "orders" ? permissions.manageOrders : item === "catalog" ? permissions.manageCatalog : item === "earnings" ? permissions.viewEarnings : item === "settings" ? permissions.manageSettings : true))
    .map((item) => navigation[item]);
  const currentAllowed = nav.some((item) => item.href === navigation[view].href);
  const unread = notifications.filter((item) => !item.read).length;

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = String(new FormData(event.currentTarget).get("query") ?? "").trim();
    setNotice(query ? `Search for “${query}” is available in the relevant workspace section.` : "Enter an order ID, product or customer to search within a workspace section.");
  }

  return (
    <WorkspaceShell label="Vendor workspace" nav={nav.length ? nav : [navigation.overview]}>
      <div className="space-y-5">
        <section className="rounded-card border border-border bg-surface p-3 sm:p-4" aria-label="Vendor workspace controls">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
            <form className="relative min-w-0 flex-1" onSubmit={submitSearch}>
              <label className="sr-only" htmlFor="vendor-workspace-search">Search this workspace</label>
              <Search className="pointer-events-none absolute left-3 top-3 size-4 text-text-muted" aria-hidden="true" />
              <TextInput id="vendor-workspace-search" name="query" className="w-full pl-9" placeholder="Search orders, products, or customers" />
            </form>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Button variant="secondary" className="min-h-10 max-w-full px-3" aria-expanded={switcherOpen} aria-controls="vendor-business-switcher" onClick={() => setSwitcherOpen((open) => !open)}>
                  <Image src={business.settings.profile.logo} alt="" width={28} height={28} className="size-7 rounded-lg object-cover" />
                  <span className="max-w-32 truncate">{business.settings.profile.name}</span>
                </Button>
                {switcherOpen && <div id="vendor-business-switcher" className="absolute right-0 z-30 mt-2 w-72 rounded-card border border-border bg-surface p-2 shadow-card" role="dialog" aria-label="Switch business">
                  <p className="px-2 py-1 text-xs text-text-muted">Your businesses</p>
                  {state.businesses.map((item) => <button key={item.id} type="button" onClick={() => { selectBusiness(item.id); setSwitcherOpen(false); }} className={cn("flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-surface-subtle", item.id === business.id && "bg-surface-brand-soft")}>
                    <Image src={item.settings.profile.logo} alt="" width={36} height={36} className="size-9 rounded-lg object-cover" />
                    <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{item.settings.profile.name}</span><span className="block truncate text-xs text-text-muted">{item.settings.profile.category} · {item.settings.verification === "verified" ? "Approved" : "Review pending"}</span></span>
                  </button>)}
                  <button type="button" className="mt-1 flex min-h-10 w-full items-center gap-2 rounded-xl px-2 text-sm text-action hover:bg-surface-brand-soft" onClick={() => { setSwitcherOpen(false); setNotice("Business registration will be available when the operations onboarding flow is connected."); }}><Plus className="size-4" />Register another business</button>
                </div>}
              </div>
              <span className="hidden h-7 border-l border-border sm:block" aria-hidden="true" />
              <span className="hidden items-center gap-2 text-xs text-text-muted md:inline-flex"><span className="grid size-8 place-items-center rounded-lg bg-surface-brand-soft text-action"><CheckCircle2 className="size-4" /></span><span><strong className="block font-medium text-text">Vendor workspace</strong>Manage your business</span></span>
              <div className="relative">
                <button type="button" aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`} aria-expanded={notificationsOpen} aria-controls="vendor-notifications" onClick={() => setNotificationsOpen((open) => !open)} className="relative grid size-10 place-items-center rounded-xl border border-border text-text-muted hover:bg-surface-subtle"><Bell className="size-4" />{unread > 0 && <span className="absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full bg-action px-1 text-[10px] leading-5 text-on-action">{unread}</span>}</button>
                {notificationsOpen && <section id="vendor-notifications" className="absolute right-0 z-30 mt-2 w-[min(22rem,calc(100vw-2.5rem))] rounded-card border border-border bg-surface p-3 shadow-card" aria-label="Vendor notifications">
                  <div className="flex items-center justify-between gap-2"><h2 className="text-sm font-medium">Notifications</h2><button type="button" className="text-xs text-action hover:underline" onClick={markAllNotificationsRead}>Mark all read</button></div>
                  <div className="mt-2 max-h-80 overflow-y-auto divide-y divide-border">{notifications.length ? notifications.map((item) => <button key={item.id} type="button" onClick={() => { markNotificationRead(item.id); setNotificationsOpen(false); if (item.href) router.push(item.href); }} className={cn("w-full px-1 py-3 text-left", !item.read && "bg-surface-brand-soft/40")}><p className="text-sm font-medium">{item.title}</p><p className="mt-0.5 text-xs leading-5 text-text-muted">{item.body}</p><p className="mt-1 text-[11px] text-text-muted">{new Date(item.createdAt).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" })}</p></button>) : <p className="px-1 py-6 text-center text-sm text-text-muted">You are up to date.</p>}</div>
                </section>}
              </div>
            </div>
          </div>
          {notice && <p className="mt-3 rounded-xl bg-surface-brand-soft px-3 py-2 text-xs leading-5 text-action" role="status">{notice}</p>}
        </section>
        <header className="flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0"><p className="text-[11px] font-semibold tracking-[0.1em] text-action uppercase">{copy.eyebrow}</p><h1 className="mt-1 text-2xl font-semibold tracking-[-0.02em] sm:text-[1.85rem]">{copy.title}</h1><p className="mt-1.5 max-w-2xl text-sm leading-6 text-text-muted">{copy.description}</p>{view === "overview" && <p className="mt-2 text-sm text-text-muted">{business.settings.profile.name} · {business.settings.profile.category}</p>}</div>
          <div className="flex flex-wrap items-center gap-2 text-xs"><StatusPill tone={business.status === "Open" ? "success" : business.status === "Busy" ? "warning" : "neutral"}>{business.status === "Open" ? "Open now" : business.status}</StatusPill><span className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-text-muted"><MapPin className="size-3.5" />ABU Samaru</span>{business.settings.verification !== "verified" && <StatusPill tone="warning">Operations review pending</StatusPill>}</div>
        </header>
        {currentAllowed ? <div>{view === "overview" && <VendorOverviewTab />}{view === "orders" && <VendorOrdersTab />}{view === "catalog" && <VendorCatalogTab />}{view === "inquiries" && <VendorInquiriesTab />}{view === "availability" && <VendorAvailabilityTab />}{view === "earnings" && <VendorEarningsTab />}{view === "settings" && <VendorSettingsTab />}</div> : <section className="rounded-card border border-warning/20 bg-warning-soft p-4" role="status"><h2 className="text-sm font-medium">This section is restricted for your role</h2><p className="mt-1 text-sm text-text-muted">Ask the business owner to update your workspace permissions.</p></section>}
      </div>
    </WorkspaceShell>
  );
}
