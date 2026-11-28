"use client";

import React from "react";
import Link from "next/link";
import {
  Users,
  Store,
  Bike,
  Package,
  TrendingUp,
  AlertTriangle,
  Clock,
  CheckCircle,
  Banknote,
  DollarSign,
  ArrowRight,
  ShieldAlert,
  Flame,
  Activity,
  ChevronRight,
} from "lucide-react";
import { routes } from "@/lib/routes";
import { useAdmin } from "../admin-context";
import { AdminStatsCard } from "../components/admin-stats-card";
import { AdminStatusBadge } from "../components/admin-status-badge";
import { formatNaira } from "@/lib/buyer/format";

export function OverviewModule() {
  const {
    buyers,
    vendors,
    runners,
    orders,
    dispatchJobs,
    tickets,
    financials,
    selectedCampus,
  } = useAdmin();

  // Filtered counts based on campus selection
  const campusFilter = (itemCampus: string) =>
    selectedCampus === "all" || itemCampus.includes(selectedCampus);

  const activeBuyers = buyers.filter((b) => campusFilter(b.campus));
  const approvedVendors = vendors.filter(
    (v) => v.status === "verified" && campusFilter(v.campus)
  );
  const pendingVendors = vendors.filter((v) => v.status === "review" || v.status === "pending");
  const approvedRunners = runners.filter(
    (r) => r.status === "verified" && campusFilter(r.campus)
  );
  const onlineRunners = approvedRunners.filter((r) => r.isOnline);
  const pendingRunners = runners.filter((r) => r.status === "review" || r.status === "pending");

  const campusOrders = orders.filter((o) => campusFilter(o.campus));
  const activeDeliveries = campusOrders.filter(
    (o) => o.status === "in_transit" || o.status === "runner_assigned"
  );
  const pendingVendorOrders = campusOrders.filter(
    (o) => o.status === "pending_vendor"
  );
  const unassignedJobs = dispatchJobs.filter(
    (j) => j.matchingStatus !== "assigned"
  );
  const openTickets = tickets.filter((t) => t.status === "open");

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-text sm:text-2xl tracking-tight">
            Platform Control Centre
          </h1>
          <p className="mt-1 text-xs text-text-muted">
            Live operational health, dispatch queue, approvals, and revenue monitoring for{" "}
            <span className="font-medium text-text">
              {selectedCampus === "all" ? "all campus zones" : selectedCampus}
            </span>
            .
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={routes.admin.dispatch}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-action px-3.5 text-xs font-semibold text-white shadow-xs hover:bg-action-hover"
          >
            <Activity className="size-3.5" />
            Dispatch Centre
          </Link>
        </div>
      </div>

      {/* Top Statistic Cards Matrix */}
      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <AdminStatsCard
          label="Total Orders Today"
          value={campusOrders.length * 28 + 12}
          change="+14.2%"
          trend="up"
          subtitle="vs yesterday"
          icon={Package}
        />
        <AdminStatsCard
          label="Active Deliveries"
          value={activeDeliveries.length}
          subtitle={`${unassignedJobs.length} unassigned in queue`}
          icon={Bike}
          badge={unassignedJobs.length > 0 ? "Action needed" : undefined}
        />
        <AdminStatsCard
          label="Gross Merch. Value (GMV)"
          value={formatNaira(financials.gmv)}
          change="+18.5%"
          trend="up"
          subtitle="Platform NGN volume"
          icon={Banknote}
        />
        <AdminStatsCard
          label="Platform Revenue"
          value={formatNaira(financials.platformRevenue)}
          change="+12.0%"
          trend="up"
          subtitle="Net commissions & fees"
          icon={DollarSign}
        />
      </div>

      {/* Secondary Operational Counters */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex items-center justify-between rounded-xl border border-border bg-surface p-3.5">
          <div>
            <p className="text-xs text-text-muted">Registered Buyers</p>
            <p className="mt-1 text-lg font-semibold text-text">{activeBuyers.length * 140 + 22}</p>
          </div>
          <span className="rounded-lg bg-surface-subtle p-2 text-text-muted">
            <Users className="size-4" />
          </span>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-border bg-surface p-3.5">
          <div>
            <p className="text-xs text-text-muted">Online Runners</p>
            <p className="mt-1 text-lg font-semibold text-text">
              {onlineRunners.length}{" "}
              <span className="text-xs font-normal text-text-muted">
                / {approvedRunners.length} approved
              </span>
            </p>
          </div>
          <span className="rounded-lg bg-success-soft p-2 text-success">
            <Bike className="size-4" />
          </span>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-border bg-surface p-3.5">
          <div>
            <p className="text-xs text-text-muted">Active Campus Vendors</p>
            <p className="mt-1 text-lg font-semibold text-text">
              {approvedVendors.length}{" "}
              <span className="text-xs font-normal text-text-muted">open now</span>
            </p>
          </div>
          <span className="rounded-lg bg-surface-subtle p-2 text-text-muted">
            <Store className="size-4" />
          </span>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-border bg-surface p-3.5">
          <div>
            <p className="text-xs text-text-muted">Open Support Cases</p>
            <p className="mt-1 text-lg font-semibold text-danger">{openTickets.length}</p>
          </div>
          <span className="rounded-lg bg-danger-soft p-2 text-danger">
            <AlertTriangle className="size-4" />
          </span>
        </div>
      </div>

      {/* Analytics Visual Breakdown */}
      <div className="grid gap-5 lg:grid-cols-3">
        {/* Orders Volume Trend (Bar Visualizer) */}
        <div className="rounded-card border border-border bg-surface p-5 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between border-b border-border pb-3.5">
            <div>
              <h2 className="text-sm font-semibold text-text">
                Hourly Fulfillment Volume (Today)
              </h2>
              <p className="text-xs text-text-muted">
                Peak campus meal and errand hours around ABU Samaru
              </p>
            </div>
            <span className="rounded-md bg-surface-subtle px-2 py-1 text-xs font-medium text-text-muted">
              Live Tracker
            </span>
          </div>

          <div className="mt-5 grid grid-cols-8 items-end gap-2 h-44 pt-6">
            {[
              { time: "08:00", count: 12, label: "12" },
              { time: "10:00", count: 28, label: "28" },
              { time: "12:00", count: 64, label: "64" },
              { time: "14:00", count: 86, label: "86 (Peak)" },
              { time: "16:00", count: 48, label: "48" },
              { time: "18:00", count: 72, label: "72" },
              { time: "20:00", count: 54, label: "54" },
              { time: "22:00", count: 18, label: "18" },
            ].map((slot) => {
              const heightPercent = Math.min(100, Math.round((slot.count / 90) * 100));
              return (
                <div key={slot.time} className="flex flex-col items-center gap-1.5 h-full justify-end">
                  <span className="text-[10px] font-medium text-text-muted">
                    {slot.count}
                  </span>
                  <div
                    style={{ height: `${heightPercent}%` }}
                    className={`w-full max-w-[36px] rounded-t-md transition-all ${
                      slot.time === "14:00"
                        ? "bg-action"
                        : "bg-surface-brand-soft hover:bg-action/60"
                    }`}
                  />
                  <span className="text-[10px] text-text-muted">{slot.time}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Orders by Service Distribution */}
        <div className="rounded-card border border-border bg-surface p-5 shadow-sm">
          <div className="border-b border-border pb-3.5">
            <h2 className="text-sm font-semibold text-text">Service Distribution</h2>
            <p className="text-xs text-text-muted">Share of completed errands today</p>
          </div>

          <div className="mt-4 space-y-3">
            {[
              { name: "Food & Drinks", percent: 58, count: "88 orders", color: "bg-action" },
              { name: "Groceries & Shops", percent: 21, count: "32 orders", color: "bg-info" },
              { name: "Send Package", percent: 14, count: "26 parcels", color: "bg-purple-600" },
              { name: "Custom Errand", percent: 7, count: "14 tasks", color: "bg-warning" },
            ].map((srv) => (
              <div key={srv.name} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-text">{srv.name}</span>
                  <span className="text-text-muted">
                    {srv.count} ({srv.percent}%)
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-surface-subtle overflow-hidden">
                  <div
                    style={{ width: `${srv.percent}%` }}
                    className={`h-full rounded-full ${srv.color}`}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 rounded-xl border border-border bg-surface-subtle p-3 text-xs text-text-muted">
            <div className="flex items-center gap-1.5 font-medium text-text">
              <ShieldAlert className="size-3.5 text-danger" />
              <span>Regulated Services Gated</span>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed">
              Cooking Gas Refill & Pharmacy remain blocked pending NMDPRA transport safety certification and PCN premise clearance.
            </p>
          </div>
        </div>
      </div>

      {/* Operational Queues & Priority Action Cards */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Active Deliveries / Intervention */}
        <div className="rounded-card border border-border bg-surface p-5 shadow-sm">
          <div className="flex items-center justify-between border-b border-border pb-3.5">
            <div>
              <h2 className="text-sm font-semibold text-text">Recent Orders & Requests</h2>
              <p className="text-xs text-text-muted">Real-time status across campus corridors</p>
            </div>
            <Link
              href={routes.admin.orders}
              className="flex items-center gap-1 text-xs font-medium text-action hover:underline"
            >
              View all ({orders.length})
              <ChevronRight className="size-3.5" />
            </Link>
          </div>

          <div className="mt-4 divide-y divide-border">
            {orders.slice(0, 4).map((order) => (
              <div key={order.id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-xs text-text">{order.id}</span>
                    <span className="text-[11px] text-text-muted uppercase">
                      · {order.service}
                    </span>
                    <AdminStatusBadge
                      tone={
                        order.status === "delivered"
                          ? "success"
                          : order.status === "in_transit"
                            ? "info"
                            : "warning"
                      }
                    >
                      {order.status.replace(/_/g, " ")}
                    </AdminStatusBadge>
                  </div>
                  <p className="truncate mt-1 text-xs text-text-muted">
                    {order.buyer.name} · {order.itemsDescription}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs font-semibold text-text">
                    {formatNaira(order.financialBreakdown.total)}
                  </p>
                  <p className="text-[11px] text-text-muted">{order.createdAt}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Verification & Approval Queue */}
        <div className="rounded-card border border-border bg-surface p-5 shadow-sm">
          <div className="flex items-center justify-between border-b border-border pb-3.5">
            <div>
              <h2 className="text-sm font-semibold text-text">Pending Approvals Queue</h2>
              <p className="text-xs text-text-muted">
                {pendingVendors.length} vendors & {pendingRunners.length} runner applications
              </p>
            </div>
            <Link
              href={routes.admin.vendors}
              className="flex items-center gap-1 text-xs font-medium text-action hover:underline"
            >
              Open Approvals
              <ChevronRight className="size-3.5" />
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            {pendingVendors.map((vendor) => (
              <div
                key={vendor.id}
                className="flex items-center justify-between rounded-xl border border-border p-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-xs text-text">{vendor.name}</span>
                    <span className="rounded bg-surface-subtle px-1.5 py-0.5 text-[10px] text-text-muted">
                      {vendor.category}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-text-muted">
                    Owner: {vendor.ownerName} · {vendor.documents.length} verification files submitted
                  </p>
                </div>
                <Link
                  href={routes.admin.vendors}
                  className="rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-text hover:bg-surface-subtle"
                >
                  Review
                </Link>
              </div>
            ))}

            {pendingRunners.map((runner) => (
              <div
                key={runner.id}
                className="flex items-center justify-between rounded-xl border border-border p-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-xs text-text">{runner.name}</span>
                    <span className="rounded bg-surface-subtle px-1.5 py-0.5 text-[10px] text-text-muted">
                      Runner Application
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-text-muted">
                    {runner.matricNumber} · Transport: {runner.transportMethod}
                  </p>
                </div>
                <Link
                  href={routes.admin.runners}
                  className="rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-text hover:bg-surface-subtle"
                >
                  Inspect
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
