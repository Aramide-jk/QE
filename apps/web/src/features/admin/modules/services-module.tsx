"use client";

import React, { useState } from "react";
import {
  Flame,
  Coffee,
  ShoppingBag,
  Package,
  Sparkles,
  Pill,
  Shirt,
  ShieldAlert,
  Clock,
  CheckCircle,
  Sliders,
  DollarSign,
  TrendingUp,
} from "lucide-react";
import { useAdmin } from "../admin-context";
import { AdminStatusBadge } from "../components/admin-status-badge";
import { AdminConfirmDialog } from "../components/admin-confirm-dialog";
import { formatNaira } from "@/lib/buyer/format";
import type { ServiceControl, OrderService } from "../types";

export function ServicesModule() {
  const { services, toggleService, selectedCampus } = useAdmin();

  const [confirmToggleState, setConfirmToggleState] = useState<{
    isOpen: boolean;
    service: ServiceControl | null;
    targetEnabled: boolean;
  }>({
    isOpen: false,
    service: null,
    targetEnabled: false,
  });

  const getServiceIcon = (id: OrderService) => {
    switch (id) {
      case "food":
        return Coffee;
      case "groceries":
        return ShoppingBag;
      case "package":
        return Package;
      case "errand":
        return Sparkles;
      case "gas":
        return Flame;
      case "pharmacy":
        return Pill;
      case "laundry":
        return Shirt;
      default:
        return Package;
    }
  };

  const handleToggleClick = (service: ServiceControl) => {
    // Check regulatory invariant:
    if (!service.enabled && service.complianceGated) {
      alert(
        `COMPLIANCE GATE ACTIVE: Activation of ${service.name} is legally restricted. A UI switch cannot bypass statutory safety certification (NMDPRA / Fire Service for Gas; PCN for Pharmacy).`
      );
      return;
    }

    setConfirmToggleState({
      isOpen: true,
      service,
      targetEnabled: !service.enabled,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold text-text sm:text-2xl tracking-tight">
          Platform Service Management & Safety Gating
        </h1>
        <p className="mt-1 text-xs text-text-muted">
          Activate campus offerings, set fulfillment methods, and enforce strict statutory safety gating for regulated services.
        </p>
      </div>

      {/* Services Grid */}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {services.map((service) => {
          const Icon = getServiceIcon(service.id);
          return (
            <div
              key={service.id}
              className={`rounded-card border p-5 shadow-sm transition-all flex flex-col justify-between ${
                service.enabled
                  ? "border-border bg-surface"
                  : service.complianceGated
                    ? "border-danger/30 bg-surface-subtle"
                    : "border-border/70 bg-surface/60 opacity-80"
              }`}
            >
              <div>
                {/* Card Header */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex size-10 items-center justify-center rounded-xl ${
                        service.enabled
                          ? "bg-surface-brand-soft text-action"
                          : service.complianceGated
                            ? "bg-danger-soft text-danger"
                            : "bg-surface-subtle text-text-muted"
                      }`}
                    >
                      <Icon className="size-5" />
                    </div>
                    <div>
                      <h2 className="font-semibold text-sm text-text">{service.name}</h2>
                      <p className="text-[11px] text-text-muted">
                        Hours: {service.operatingHours}
                      </p>
                    </div>
                  </div>

                  <AdminStatusBadge
                    tone={
                      service.enabled
                        ? "success"
                        : service.complianceGated
                          ? "danger"
                          : "neutral"
                    }
                  >
                    {service.enabled
                      ? "Active"
                      : service.complianceGated
                        ? "Gated"
                        : "Paused"}
                  </AdminStatusBadge>
                </div>

                {/* Description */}
                <p className="mt-3 text-xs text-text-muted leading-relaxed">
                  {service.description}
                </p>

                {/* Statutory Compliance Notice */}
                {service.complianceGated && (
                  <div className="mt-3 rounded-xl border border-danger/25 bg-danger-soft/60 p-3 text-[11px] text-danger space-y-1">
                    <div className="flex items-center gap-1.5 font-semibold">
                      <ShieldAlert className="size-3.5 shrink-0" />
                      <span>Statutory Safety Gate</span>
                    </div>
                    <p className="leading-relaxed">{service.complianceStatus}</p>
                  </div>
                )}

                {/* Daily Metrics */}
                {service.enabled && (
                  <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-surface-subtle p-3 text-xs">
                    <div>
                      <span className="text-text-muted text-[11px]">Today's Orders</span>
                      <p className="font-semibold text-text">{service.requestVolumeToday}</p>
                    </div>
                    <div>
                      <span className="text-text-muted text-[11px]">Revenue</span>
                      <p className="font-semibold text-text">{formatNaira(service.revenueToday)}</p>
                    </div>
                  </div>
                )}

                {/* Campus Coverage Badges */}
                <div className="mt-4 space-y-1 text-xs">
                  <span className="text-[11px] text-text-muted block">Active Campuses:</span>
                  <div className="flex flex-wrap gap-1">
                    {service.campuses.length > 0 ? (
                      service.campuses.map((c) => (
                        <span
                          key={c}
                          className="rounded-md bg-surface-subtle border border-border px-2 py-0.5 text-[10px] text-text-muted font-medium"
                        >
                          {c.split("—")[1]?.trim() || c}
                        </span>
                      ))
                    ) : (
                      <span className="text-[11px] text-text-muted italic">
                        Not launched on any campus
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Bottom Toggle Action */}
              <div className="mt-5 pt-3.5 border-t border-border flex items-center justify-between">
                <span className="text-xs text-text-muted">
                  Fulfillment: {service.fulfillmentMethods.join(", ")}
                </span>
                <button
                  onClick={() => handleToggleClick(service)}
                  disabled={service.complianceGated && !service.enabled}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    service.enabled
                      ? "border border-border text-danger hover:bg-danger-soft"
                      : service.complianceGated
                        ? "border border-border text-text-muted/60 cursor-not-allowed bg-surface-subtle"
                        : "bg-action text-white hover:bg-action-hover"
                  }`}
                >
                  {service.enabled ? "Pause Service" : "Enable Service"}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Confirmation Dialog */}
      <AdminConfirmDialog
        isOpen={confirmToggleState.isOpen}
        onClose={() => setConfirmToggleState({ isOpen: false, service: null, targetEnabled: false })}
        title={`Confirm Service Status Change: ${confirmToggleState.service?.name}`}
        description={`You are about to ${
          confirmToggleState.targetEnabled ? "ENABLE" : "PAUSE"
        } ${confirmToggleState.service?.name}. This change will take effect immediately across all active campus apps.`}
        confirmLabel={confirmToggleState.targetEnabled ? "Enable Service" : "Pause Service"}
        tone={confirmToggleState.targetEnabled ? "action" : "warning"}
        onConfirm={(reason) => {
          if (confirmToggleState.service) {
            toggleService(confirmToggleState.service.id, confirmToggleState.targetEnabled, reason);
          }
        }}
      />
    </div>
  );
}
