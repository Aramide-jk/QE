"use client";

import React, { useState } from "react";
import {
  MapPin,
  Building2,
  Plus,
  Users,
  Store,
  Bike,
  Package,
  CheckCircle,
  Clock,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";
import { useAdmin } from "../admin-context";
import { AdminStatusBadge } from "../components/admin-status-badge";
import { AdminModal } from "../components/admin-modal";
import type { Campus } from "../types";

export function CampusesModule() {
  const { campuses, notify } = useAdmin();

  const [selectedCampus, setSelectedCampus] = useState<Campus | null>(null);
  const [addCampusOpen, setAddCampusOpen] = useState(false);

  // New campus state
  const [newCampus, setNewCampus] = useState({
    name: "",
    shortCode: "",
    city: "",
    state: "",
    managerName: "",
    managerEmail: "",
  });

  const handleAddCampus = (e: React.FormEvent) => {
    e.preventDefault();
    notify(`New campus entity created in pilot state: ${newCampus.name}.`);
    setAddCampusOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-text sm:text-2xl tracking-tight">
            Campuses & Delivery Corridors
          </h1>
          <p className="mt-1 text-xs text-text-muted">
            Multi-location operations, hostel geofences, campus managers, and localized service boundaries.
          </p>
        </div>

        <button
          onClick={() => setAddCampusOpen(true)}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-action px-3.5 text-xs font-semibold text-white shadow-xs hover:bg-action-hover"
        >
          <Plus className="size-4" />
          Add Campus
        </button>
      </div>

      {/* Campuses Grid */}
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {campuses.map((campus) => (
          <div
            key={campus.id}
            className="rounded-card border border-border bg-surface p-5 shadow-sm space-y-4 text-xs flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="font-semibold text-sm text-text">{campus.name}</h2>
                  <p className="text-[11px] text-text-muted">
                    {campus.city}, {campus.state} · Code: {campus.shortCode}
                  </p>
                </div>
                <AdminStatusBadge
                  tone={
                    campus.status === "active"
                      ? "success"
                      : campus.status === "pilot"
                        ? "info"
                        : "neutral"
                  }
                >
                  {campus.status}
                </AdminStatusBadge>
              </div>

              {/* Metrics */}
              <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-surface-subtle p-3 text-center">
                <div>
                  <span className="text-[10px] text-text-muted block">Vendors</span>
                  <span className="font-semibold text-text text-sm">{campus.vendorCount}</span>
                </div>
                <div>
                  <span className="text-[10px] text-text-muted block">Runners</span>
                  <span className="font-semibold text-text text-sm">{campus.runnerCount}</span>
                </div>
                <div>
                  <span className="text-[10px] text-text-muted block">Orders Today</span>
                  <span className="font-semibold text-text text-sm">{campus.ordersToday}</span>
                </div>
              </div>

              {/* Manager & Zones */}
              <div className="mt-4 space-y-1.5 pt-1">
                <div className="flex justify-between text-text-muted">
                  <span>Campus Manager:</span>
                  <span className="font-medium text-text">{campus.managerName}</span>
                </div>
                <div className="flex justify-between text-text-muted">
                  <span>Defined Zones:</span>
                  <span className="font-medium text-text">{campus.zones.length} corridors</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-border flex justify-end">
              <button
                onClick={() => setSelectedCampus(campus)}
                className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-text hover:bg-surface-subtle"
              >
                Inspect Zones & Controls
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Campus Details Modal */}
      {selectedCampus && (
        <AdminModal
          isOpen={Boolean(selectedCampus)}
          onClose={() => setSelectedCampus(null)}
          title={`Campus Operations: ${selectedCampus.name}`}
          description={`City: ${selectedCampus.city}, ${selectedCampus.state} · Operational Status: ${selectedCampus.status.toUpperCase()}`}
          size="lg"
          footer={
            <div className="flex justify-between w-full">
              <button
                onClick={() => notify(`Campus settings updated for ${selectedCampus.name}.`)}
                className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-text hover:bg-surface-subtle"
              >
                Save Boundaries
              </button>
              <button
                onClick={() => setSelectedCampus(null)}
                className="rounded-lg bg-action px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-action-hover"
              >
                Close
              </button>
            </div>
          }
        >
          <div className="space-y-4 text-xs">
            <div className="rounded-xl border border-border p-3.5 space-y-1 bg-surface-subtle">
              <p className="font-semibold text-text">Campus Manager Assignment</p>
              <p className="text-text-muted">
                {selectedCampus.managerName} ({selectedCampus.managerEmail})
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="font-semibold text-text">Active Hostels & Delivery Corridors</h3>
              <div className="space-y-2">
                {selectedCampus.zones.map((zone) => (
                  <div
                    key={zone.id}
                    className="flex items-center justify-between rounded-xl border border-border p-3"
                  >
                    <div>
                      <p className="font-semibold text-text">{zone.name}</p>
                      <p className="text-[11px] text-text-muted">Boundary: {zone.boundaries}</p>
                    </div>
                    <AdminStatusBadge tone={zone.active ? "success" : "neutral"}>
                      {zone.active ? "Active Corridor" : "Inactive"}
                    </AdminStatusBadge>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </AdminModal>
      )}

      {/* Add Campus Modal */}
      {addCampusOpen && (
        <AdminModal
          isOpen={addCampusOpen}
          onClose={() => setAddCampusOpen(false)}
          title="Add New Campus Location"
          description="Register a new tertiary institution campus for future platform rollout."
          size="md"
        >
          <form onSubmit={handleAddCampus} className="space-y-3 text-xs">
            <div>
              <label className="font-medium text-text block">Campus Full Name</label>
              <input
                required
                type="text"
                value={newCampus.name}
                onChange={(e) => setNewCampus({ ...newCampus, name: e.target.value })}
                placeholder="e.g. Bayero University Kano — New Campus"
                className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-text focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-medium text-text block">Short Code</label>
                <input
                  required
                  type="text"
                  value={newCampus.shortCode}
                  onChange={(e) => setNewCampus({ ...newCampus, shortCode: e.target.value })}
                  placeholder="e.g. BUK-NEW"
                  className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-text focus:outline-none"
                />
              </div>
              <div>
                <label className="font-medium text-text block">City</label>
                <input
                  required
                  type="text"
                  value={newCampus.city}
                  onChange={(e) => setNewCampus({ ...newCampus, city: e.target.value })}
                  placeholder="e.g. Kano"
                  className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-text focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="font-medium text-text block">Campus Operations Manager Name</label>
              <input
                required
                type="text"
                value={newCampus.managerName}
                onChange={(e) => setNewCampus({ ...newCampus, managerName: e.target.value })}
                placeholder="Manager name"
                className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-text focus:outline-none"
              />
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAddCampusOpen(false)}
                className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-text hover:bg-surface-subtle"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-action px-4 py-1.5 text-xs font-semibold text-white hover:bg-action-hover"
              >
                Create Campus
              </button>
            </div>
          </form>
        </AdminModal>
      )}
    </div>
  );
}
