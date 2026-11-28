"use client";

import React, { useState } from "react";
import {
  BarChart3,
  Download,
  Calendar,
  Building2,
  TrendingUp,
  Users,
  Store,
  Bike,
  Package,
  DollarSign,
} from "lucide-react";
import { useAdmin } from "../admin-context";
import { AdminStatsCard } from "../components/admin-stats-card";
import { formatNaira } from "@/lib/buyer/format";

export function AnalyticsModule() {
  const { financials, orders, vendors, runners, buyers, selectedCampus, notify } = useAdmin();

  const [activeReport, setActiveReport] = useState<
    "growth" | "orders" | "vendors" | "runners" | "finance"
  >("growth");

  const handleExportCSV = (reportName: string) => {
    notify(`Exported ${reportName} dataset to CSV.`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-text sm:text-2xl tracking-tight">
            Analytics & Operations Intelligence
          </h1>
          <p className="mt-1 text-xs text-text-muted">
            Cross-campus marketplace metrics, vendor fulfillment benchmarks, runner fleet efficiency, and financial reporting.
          </p>
        </div>

        <button
          onClick={() => handleExportCSV(activeReport)}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 text-xs font-semibold text-text hover:bg-surface-subtle shadow-xs"
        >
          <Download className="size-3.5" />
          Export CSV Report
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border overflow-x-auto">
        {[
          { id: "growth", label: "Marketplace Growth" },
          { id: "orders", label: "Orders & Fulfillment" },
          { id: "vendors", label: "Vendor Performance" },
          { id: "runners", label: "Runner Fleet Metrics" },
          { id: "finance", label: "Financial Reports" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveReport(tab.id as any)}
            className={`border-b-2 px-3.5 py-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
              activeReport === tab.id
                ? "border-action text-action font-semibold"
                : "border-transparent text-text-muted hover:text-text"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Report: Growth */}
      {activeReport === "growth" && (
        <div className="space-y-5">
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            <AdminStatsCard
              label="Total Registered Users"
              value="1,420"
              change="+22.4%"
              trend="up"
              subtitle="ABU Samaru & Kongo"
              icon={Users}
            />
            <AdminStatsCard
              label="Active Monthly Buyers"
              value="890"
              change="+18.1%"
              trend="up"
              subtitle="Placed >= 2 orders"
              icon={Users}
            />
            <AdminStatsCard
              label="Approved Campus Vendors"
              value={vendors.filter((v) => v.status === "verified").length}
              subtitle="Restaurants & Provisions"
              icon={Store}
            />
            <AdminStatsCard
              label="Active Runner Fleet"
              value={runners.filter((r) => r.status === "verified").length}
              subtitle="Verified student runners"
              icon={Bike}
            />
          </div>

          <div className="rounded-card border border-border bg-surface p-5 shadow-sm space-y-4 text-xs">
            <h2 className="font-semibold text-sm text-text">Weekly New User Registrations (October)</h2>
            <div className="grid grid-cols-4 gap-4 h-40 items-end pt-4">
              {[
                { week: "Week 1", count: 180, label: "180" },
                { week: "Week 2", count: 240, label: "240" },
                { week: "Week 3", count: 390, label: "390" },
                { week: "Week 4", count: 520, label: "520 (Peak Orientation)" },
              ].map((w) => (
                <div key={w.week} className="flex flex-col items-center gap-1.5 h-full justify-end">
                  <span className="font-semibold text-text">{w.count}</span>
                  <div
                    style={{ height: `${(w.count / 550) * 100}%` }}
                    className="w-full max-w-[48px] rounded-t-lg bg-action"
                  />
                  <span className="text-text-muted">{w.week}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Report: Orders */}
      {activeReport === "orders" && (
        <div className="space-y-4 text-xs">
          <div className="grid gap-3.5 sm:grid-cols-3">
            <div className="rounded-xl border border-border bg-surface p-4">
              <span className="text-text-muted">Order Completion Rate</span>
              <p className="mt-1 text-2xl font-bold text-success">96.8%</p>
              <p className="mt-1 text-[11px] text-text-muted">Across all campus services</p>
            </div>
            <div className="rounded-xl border border-border bg-surface p-4">
              <span className="text-text-muted">Cancellation Rate</span>
              <p className="mt-1 text-2xl font-bold text-text">2.4%</p>
              <p className="mt-1 text-[11px] text-text-muted">Predominantly out-of-stock items</p>
            </div>
            <div className="rounded-xl border border-border bg-surface p-4">
              <span className="text-text-muted">Average Fulfillment Time</span>
              <p className="mt-1 text-2xl font-bold text-action">23.5 mins</p>
              <p className="mt-1 text-[11px] text-text-muted">Order placed to delivery handover</p>
            </div>
          </div>
        </div>
      )}

      {/* Report: Finance */}
      {activeReport === "finance" && (
        <div className="space-y-4 text-xs">
          <div className="rounded-card border border-border bg-surface p-5 shadow-sm space-y-3">
            <h2 className="font-semibold text-sm text-text">Platform Financial Breakdown</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-text-muted pt-2">
              <div>
                <span className="text-[11px] block">Gross Merch. Value (GMV)</span>
                <span className="font-bold text-text text-base">{formatNaira(financials.gmv)}</span>
              </div>
              <div>
                <span className="text-[11px] block">Net Platform Revenue</span>
                <span className="font-bold text-text text-base">{formatNaira(financials.platformRevenue)}</span>
              </div>
              <div>
                <span className="text-[11px] block">Total Delivery Charges</span>
                <span className="font-bold text-text text-base">{formatNaira(financials.deliveryCharges)}</span>
              </div>
              <div>
                <span className="text-[11px] block">Runner Earnings Paid Out</span>
                <span className="font-bold text-text text-base">{formatNaira(financials.completedPayouts)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Report: Vendors */}
      {activeReport === "vendors" && (
        <div className="rounded-card border border-border bg-surface p-5 shadow-sm space-y-3 text-xs">
          <h2 className="font-semibold text-sm text-text">Vendor Performance Rankings</h2>
          <div className="divide-y divide-border">
            {vendors.map((v) => (
              <div key={v.id} className="py-3 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-text">{v.name}</p>
                  <p className="text-[11px] text-text-muted">Category: {v.category} · Rating: {v.rating} / 5.0</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-text">{v.orderCount} orders fulfilled</p>
                  <p className="text-[11px] text-success font-medium">{v.acceptanceRate}% acceptance</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Report: Runners */}
      {activeReport === "runners" && (
        <div className="rounded-card border border-border bg-surface p-5 shadow-sm space-y-3 text-xs">
          <h2 className="font-semibold text-sm text-text">Runner Fleet Benchmarks</h2>
          <div className="divide-y divide-border">
            {runners.map((r) => (
              <div key={r.id} className="py-3 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-text">{r.name}</p>
                  <p className="text-[11px] text-text-muted">Transport: {r.transportMethod} · Rating: {r.rating}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-text">{r.completedJobs} errands</p>
                  <p className="text-[11px] text-action font-medium">Earnings: {formatNaira(r.availableEarnings + r.totalPaidOut)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
