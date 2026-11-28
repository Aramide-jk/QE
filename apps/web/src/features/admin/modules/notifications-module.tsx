"use client";

import React, { useState } from "react";
import {
  Bell,
  Send,
  MessageSquare,
  Users,
  Smartphone,
  Mail,
  CheckCircle,
  AlertCircle,
  Radio,
} from "lucide-react";
import { useAdmin } from "../admin-context";
import { AdminStatusBadge } from "../components/admin-status-badge";
import { AdminModal } from "../components/admin-modal";

export function NotificationsModule() {
  const { notify } = useAdmin();

  const [activeTab, setActiveTab] = useState<"broadcast" | "templates">("broadcast");

  // Broadcast form state
  const [targetAudience, setTargetAudience] = useState("all_students");
  const [targetCampus, setTargetCampus] = useState("all");
  const [channel, setChannel] = useState("in_app");
  const [broadcastTitle, setBroadcastTitle] = useState("");
  const [broadcastBody, setBroadcastBody] = useState("");

  const handleSendBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastTitle.trim() || !broadcastBody.trim()) return;
    notify(`Platform broadcast queued for delivery: "${broadcastTitle}".`);
    setBroadcastTitle("");
    setBroadcastBody("");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold text-text sm:text-2xl tracking-tight">
          Notifications & Campus Communications
        </h1>
        <p className="mt-1 text-xs text-text-muted">
          Manage system notification templates, automated trigger events, and dispatch broadcast announcements.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border">
        <button
          onClick={() => setActiveTab("broadcast")}
          className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-medium transition-colors ${
            activeTab === "broadcast"
              ? "border-action text-action font-semibold"
              : "border-transparent text-text-muted hover:text-text"
          }`}
        >
          <Radio className="size-4" />
          Broadcast Announcement
        </button>
        <button
          onClick={() => setActiveTab("templates")}
          className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-medium transition-colors ${
            activeTab === "templates"
              ? "border-action text-action font-semibold"
              : "border-transparent text-text-muted hover:text-text"
          }`}
        >
          <MessageSquare className="size-4" />
          Lifecycle Trigger Templates
        </button>
      </div>

      {/* Tab: Broadcast */}
      {activeTab === "broadcast" && (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Form */}
          <form
            onSubmit={handleSendBroadcast}
            className="rounded-card border border-border bg-surface p-5 shadow-sm space-y-4 text-xs"
          >
            <div>
              <h2 className="font-semibold text-sm text-text">Compose Platform Broadcast</h2>
              <p className="mt-0.5 text-text-muted">
                Push high-priority announcements, service notices, or campus-wide updates.
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="font-medium text-text block">Target User Role</label>
                <select
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-2.5 text-xs text-text focus:outline-none"
                >
                  <option value="all_students">All Campus Users (Buyers & Runners)</option>
                  <option value="runners_only">Active Runner Fleet Only</option>
                  <option value="vendors_only">Campus Vendors Only</option>
                </select>
              </div>

              <div>
                <label className="font-medium text-text block">Target Campus Corridor</label>
                <select
                  value={targetCampus}
                  onChange={(e) => setTargetCampus(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-2.5 text-xs text-text focus:outline-none"
                >
                  <option value="all">All Campuses</option>
                  <option value="abu-samaru">ABU Zaria — Samaru Campus</option>
                  <option value="abu-kongo">ABU Zaria — Kongo Campus</option>
                </select>
              </div>

              <div>
                <label className="font-medium text-text block">Announcement Headline</label>
                <input
                  required
                  type="text"
                  value={broadcastTitle}
                  onChange={(e) => setBroadcastTitle(e.target.value)}
                  placeholder="e.g. Weather Alert: Heavy rain around North Gate corridor"
                  className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-text focus:outline-none focus:border-action"
                />
              </div>

              <div>
                <label className="font-medium text-text block">Message Content</label>
                <textarea
                  required
                  rows={4}
                  value={broadcastBody}
                  onChange={(e) => setBroadcastBody(e.target.value)}
                  placeholder="Type the announcement details..."
                  className="mt-1 w-full rounded-lg border border-border bg-surface p-2.5 text-xs text-text focus:outline-none focus:border-action"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-action px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-action-hover"
              >
                <Send className="size-3.5" />
                Dispatch Broadcast
              </button>
            </div>
          </form>

          {/* Live Device Preview */}
          <div className="rounded-card border border-border bg-surface p-5 shadow-sm space-y-4 text-xs">
            <h2 className="font-semibold text-sm text-text">Mobile In-App Notification Preview</h2>
            <div className="mx-auto max-w-sm rounded-2xl border-2 border-border bg-surface-subtle p-4 shadow-md space-y-3">
              <div className="flex items-center justify-between text-[11px] text-text-muted">
                <span className="font-semibold text-action">QuickErrand Live</span>
                <span>Just now</span>
              </div>
              <div className="rounded-xl border border-border bg-surface p-3.5 space-y-1 shadow-xs">
                <p className="font-bold text-text">
                  {broadcastTitle || "Preview: Urgent Campus Service Notice"}
                </p>
                <p className="text-text-muted leading-relaxed">
                  {broadcastBody ||
                    "Sample notification message will appear on student, runner, and vendor mobile dashboards."}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Templates */}
      {activeTab === "templates" && (
        <div className="rounded-card border border-border bg-surface p-5 shadow-sm space-y-3 text-xs">
          <h2 className="font-semibold text-sm text-text">System Automated Trigger Templates</h2>
          <div className="divide-y divide-border">
            {[
              {
                event: "Order Vendor Accepted",
                channel: "In-App Push + SMS",
                template: "Great news! MamaT Kitchen accepted order #{orderId}. Prep is in progress.",
              },
              {
                event: "Runner Dispatch Offer",
                channel: "Runner App Modal",
                template: "New #{service} request near {corridor}. Expected earnings: {earnings}. Accept within 45s.",
              },
              {
                event: "Card Payment Captured",
                channel: "Email Receipt",
                template: "Payment of {amount} confirmed via Paystack for #{orderId}.",
              },
              {
                event: "Package Handover Completed",
                channel: "Push Notification",
                template: "Your parcel #{orderId} has been securely handed to the recipient at {destination}.",
              },
            ].map((t, i) => (
              <div key={i} className="py-3 flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-text">{t.event}</span>
                    <span className="rounded bg-surface-subtle border border-border px-1.5 py-0.5 text-[10px] text-text-muted">
                      {t.channel}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-[11px] text-text-muted bg-surface-subtle p-2 rounded-lg">
                    {t.template}
                  </p>
                </div>
                <button
                  onClick={() => notify(`Preview sent for ${t.event}.`)}
                  className="rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-text hover:bg-surface-subtle shrink-0"
                >
                  Test Trigger
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
