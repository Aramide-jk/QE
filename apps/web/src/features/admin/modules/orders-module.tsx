"use client";

import React, { useState } from "react";
import {
  Package,
  Search,
  CheckCircle,
  Clock,
  AlertTriangle,
  User,
  Store,
  Bike,
  CreditCard,
  ChevronRight,
  ShieldAlert,
  ArrowRight,
  MapPin,
} from "lucide-react";
import { useAdmin } from "../admin-context";
import { AdminFilterBar } from "../components/admin-filter-bar";
import { AdminStatusBadge } from "../components/admin-status-badge";
import { AdminModal } from "../components/admin-modal";
import { AdminConfirmDialog } from "../components/admin-confirm-dialog";
import { formatNaira } from "@/lib/buyer/format";
import type { Order, OrderService, OrderStatus } from "../types";

export function OrdersModule() {
  const {
    orders,
    runners,
    reassignOrderRunner,
    cancelOrderDispatch,
    selectedCampus,
  } = useAdmin();

  const [search, setSearch] = useState("");
  const [serviceFilter, setServiceFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Reassignment dialog state
  const [reassignState, setReassignState] = useState<{
    isOpen: boolean;
    order: Order | null;
    selectedRunnerId: string;
  }>({
    isOpen: false,
    order: null,
    selectedRunnerId: "",
  });

  // Cancel order dialog state
  const [cancelState, setCancelState] = useState<{
    isOpen: boolean;
    order: Order | null;
  }>({
    isOpen: false,
    order: null,
  });

  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      o.id.toLowerCase().includes(search.toLowerCase()) ||
      o.buyer.name.toLowerCase().includes(search.toLowerCase()) ||
      (o.vendor && o.vendor.name.toLowerCase().includes(search.toLowerCase())) ||
      (o.runner && o.runner.name.toLowerCase().includes(search.toLowerCase())) ||
      o.itemsDescription.toLowerCase().includes(search.toLowerCase());

    const matchesService =
      serviceFilter === "all" || o.service === serviceFilter;

    const matchesStatus =
      statusFilter === "all" || o.status === statusFilter;

    const matchesCampus =
      selectedCampus === "all" || o.campus.includes(selectedCampus);

    return matchesSearch && matchesService && matchesStatus && matchesCampus;
  });

  const openReassignDialog = (order: Order) => {
    // Check invariant: Manual reassignment is allowed ONLY before physical pickup / custody
    if (order.custodyStatus === "in_transit" || order.custodyStatus === "handed_over") {
      alert("Manual reassignment is strictly prohibited once the runner has collected physical custody.");
      return;
    }
    const availableRunner = runners.find(
      (r) => r.status === "verified" && r.id !== order.runner?.id
    );
    setReassignState({
      isOpen: true,
      order,
      selectedRunnerId: availableRunner ? availableRunner.id : "",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold text-text sm:text-2xl tracking-tight">
          Unified Orders & Service Requests
        </h1>
        <p className="mt-1 text-xs text-text-muted">
          Cross-service order lifecycle oversight, payment statuses, physical custody tracking, and dispatch interventions.
        </p>
      </div>

      {/* Filter Bar */}
      <AdminFilterBar
        searchQuery={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search order reference, buyer, vendor, runner, items..."
        primaryFilter={{
          label: "Service",
          value: serviceFilter,
          options: [
            { label: "All Services", value: "all" },
            { label: "Food & Drinks", value: "food" },
            { label: "Groceries & Shops", value: "groceries" },
            { label: "Send Package", value: "package" },
            { label: "Custom Errand", value: "errand" },
          ],
          onChange: setServiceFilter,
        }}
        secondaryFilter={{
          label: "Status",
          value: statusFilter,
          options: [
            { label: "All Statuses", value: "all" },
            { label: "In Transit", value: "in_transit" },
            { label: "Runner Assigned", value: "runner_assigned" },
            { label: "Preparing", value: "preparing" },
            { label: "Delivered", value: "delivered" },
          ],
          onChange: setStatusFilter,
        }}
        totalCount={orders.length}
        filteredCount={filteredOrders.length}
        onReset={() => {
          setSearch("");
          setServiceFilter("all");
          setStatusFilter("all");
        }}
      />

      {/* Orders Table */}
      <div className="overflow-hidden rounded-card border border-border bg-surface shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-surface-subtle text-text-muted font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="px-5 py-3.5">Order Ref</th>
                <th className="px-4 py-3.5">Service & Mode</th>
                <th className="px-4 py-3.5">Buyer</th>
                <th className="px-4 py-3.5">Vendor / Route</th>
                <th className="px-4 py-3.5">Runner Assignment</th>
                <th className="px-4 py-3.5">Status & Custody</th>
                <th className="px-4 py-3.5">Amount</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-text-muted">
                    No orders match the specified filters.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="hover:bg-surface-subtle/60 transition-colors"
                  >
                    <td className="px-5 py-3.5 font-semibold text-text">
                      <div>{order.id}</div>
                      <div className="text-[11px] font-normal text-text-muted">
                        {order.createdAt}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="rounded bg-surface-subtle px-1.5 py-0.5 text-[10px] font-semibold uppercase text-text-muted">
                        {order.service}
                      </span>
                      <div className="text-[11px] text-text-muted capitalize mt-0.5">
                        {order.fulfillmentType}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-text-muted">
                      <div className="font-medium text-text">{order.buyer.name}</div>
                      <div className="text-[11px]">{order.buyer.phone}</div>
                    </td>
                    <td className="px-4 py-3.5 text-text-muted">
                      {order.vendor ? (
                        <div className="font-medium text-text">{order.vendor.name}</div>
                      ) : (
                        <div className="truncate max-w-[140px] text-[11px]">
                          {order.pickupAddress}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-text-muted">
                      {order.fulfillmentType === "pickup" ? (
                        <span className="text-[11px] text-text-muted italic">Personal pickup</span>
                      ) : order.runner ? (
                        <div>
                          <div className="font-medium text-text">{order.runner.name}</div>
                          <div className="text-[11px] capitalize">{order.runner.transport}</div>
                        </div>
                      ) : (
                        <span className="rounded bg-warning-soft px-1.5 py-0.5 text-[10px] text-warning font-medium">
                          Matching runner...
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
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
                      <div className="text-[10px] text-text-muted mt-0.5">
                        Custody: {order.custodyStatus.replace(/_/g, " ")}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-text">
                      {formatNaira(order.financialBreakdown.total)}
                      <div className="text-[10px] font-normal text-text-muted uppercase">
                        {order.paymentStatus}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-text hover:bg-surface-subtle"
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail Drawer */}
      {selectedOrder && (
        <AdminModal
          isOpen={Boolean(selectedOrder)}
          onClose={() => setSelectedOrder(null)}
          title={`Order: ${selectedOrder.id} · ${selectedOrder.service.toUpperCase()}`}
          description={`Created ${selectedOrder.createdAt} · Campus: ${selectedOrder.campus}`}
          size="drawer"
          footer={
            <div className="flex items-center justify-between w-full">
              <span className="text-xs text-text-muted">
                Status: <span className="font-semibold text-text uppercase">{selectedOrder.status.replace(/_/g, " ")}</span>
              </span>
              <div className="flex items-center gap-2">
                {selectedOrder.fulfillmentType === "delivery" &&
                  selectedOrder.custodyStatus === "not_collected" &&
                  selectedOrder.status !== "delivered" &&
                  selectedOrder.status !== "cancelled" && (
                    <button
                      onClick={() => openReassignDialog(selectedOrder)}
                      className="rounded-lg border border-action bg-surface-brand-soft px-3 py-1.5 text-xs font-semibold text-action hover:bg-action hover:text-white transition-colors"
                    >
                      Reassign Runner (Pre-pickup)
                    </button>
                  )}
                {selectedOrder.status !== "delivered" && selectedOrder.status !== "cancelled" && (
                  <button
                    onClick={() => setCancelState({ isOpen: true, order: selectedOrder })}
                    className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-danger hover:bg-danger-soft"
                  >
                    Cancel Order
                  </button>
                )}
              </div>
            </div>
          }
        >
          <div className="space-y-5 text-xs">
            {/* Operational Banner for Custody Rules */}
            {selectedOrder.custodyStatus === "not_collected" && selectedOrder.fulfillmentType === "delivery" ? (
              <div className="rounded-xl border border-warning/30 bg-warning-soft p-3.5 text-warning flex items-start gap-2.5">
                <ShieldAlert className="size-4 shrink-0 mt-0.5" />
                <p>
                  <strong>Pre-pickup Status:</strong> Physical custody has not yet been collected. Manual reassignment is authorized with an operational reason.
                </p>
              </div>
            ) : selectedOrder.custodyStatus === "in_transit" ? (
              <div className="rounded-xl border border-info/30 bg-info-soft p-3.5 text-info flex items-start gap-2.5">
                <ShieldAlert className="size-4 shrink-0 mt-0.5" />
                <p>
                  <strong>In Transit Custody:</strong> Runner has physically verified custody. Reassignment is locked to protect parcel security.
                </p>
              </div>
            ) : null}

            {/* Request Details Card */}
            <div className="rounded-xl border border-border p-4 space-y-3">
              <h3 className="font-semibold text-text">Service Request Details</h3>
              <p className="text-sm font-medium text-text bg-surface-subtle p-3 rounded-lg">
                {selectedOrder.itemsDescription}
              </p>

              <div className="grid grid-cols-2 gap-3 text-text-muted pt-2 border-t border-border">
                <div>
                  <span className="block font-medium text-text">Pickup Point</span>
                  <span className="text-[11px] mt-0.5 block">{selectedOrder.pickupAddress}</span>
                </div>
                <div>
                  <span className="block font-medium text-text">Delivery Destination</span>
                  <span className="text-[11px] mt-0.5 block">{selectedOrder.dropoffAddress}</span>
                </div>
              </div>

              {selectedOrder.instructions && (
                <div className="text-[11px] text-text-muted bg-surface-subtle p-2.5 rounded-lg">
                  <span className="font-medium text-text">Instructions: </span>
                  {selectedOrder.instructions}
                </div>
              )}
            </div>

            {/* Participants Card */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-border p-3.5 space-y-1">
                <span className="text-text-muted text-[11px] block">Buyer</span>
                <p className="font-semibold text-text">{selectedOrder.buyer.name}</p>
                <p className="text-[11px] text-text-muted">{selectedOrder.buyer.phone}</p>
              </div>

              <div className="rounded-xl border border-border p-3.5 space-y-1">
                <span className="text-text-muted text-[11px] block">
                  {selectedOrder.fulfillmentType === "pickup" ? "Collection Mode" : "Assigned Runner"}
                </span>
                {selectedOrder.fulfillmentType === "pickup" ? (
                  <p className="font-semibold text-text">Self-Pickup by Buyer</p>
                ) : selectedOrder.runner ? (
                  <>
                    <p className="font-semibold text-text">{selectedOrder.runner.name}</p>
                    <p className="text-[11px] text-text-muted">
                      {selectedOrder.runner.phone} ({selectedOrder.runner.transport})
                    </p>
                  </>
                ) : (
                  <p className="font-medium text-warning">Matching in progress</p>
                )}
              </div>
            </div>

            {/* Timeline Progress */}
            <div className="rounded-xl border border-border p-4 space-y-3">
              <h3 className="font-semibold text-text">Lifecycle Progress Timeline</h3>
              <div className="space-y-2.5 border-l-2 border-border ml-2 pl-3">
                {selectedOrder.timeline.map((step, idx) => (
                  <div key={idx} className="relative">
                    <span
                      className={`absolute -left-[19px] top-1 size-2.5 rounded-full ${
                        step.completed
                          ? "bg-success"
                          : step.current
                            ? "bg-action ring-4 ring-action/20"
                            : "bg-border"
                      }`}
                    />
                    <div className="flex items-center justify-between">
                      <span className={`font-medium ${step.completed || step.current ? "text-text" : "text-text-muted"}`}>
                        {step.title}
                      </span>
                      <span className="text-[11px] text-text-muted">{step.timestamp}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Financial Breakdown */}
            <div className="rounded-xl border border-border bg-surface-subtle p-4 space-y-2">
              <div className="flex items-center justify-between border-b border-border pb-2">
                <h3 className="font-semibold text-text">Financial Settlement Breakdown</h3>
                <AdminStatusBadge
                  tone={selectedOrder.paymentStatus === "captured" ? "success" : "warning"}
                >
                  Payment {selectedOrder.paymentStatus}
                </AdminStatusBadge>
              </div>

              <div className="space-y-1 text-text-muted pt-1">
                <div className="flex justify-between">
                  <span>Subtotal (Items/Goods)</span>
                  <span>{formatNaira(selectedOrder.financialBreakdown.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Charge</span>
                  <span>{formatNaira(selectedOrder.financialBreakdown.deliveryFee)}</span>
                </div>
                {selectedOrder.financialBreakdown.urgencyFee > 0 && (
                  <div className="flex justify-between">
                    <span>Urgency Premium</span>
                    <span>{formatNaira(selectedOrder.financialBreakdown.urgencyFee)}</span>
                  </div>
                )}
                {selectedOrder.financialBreakdown.tip > 0 && (
                  <div className="flex justify-between">
                    <span>Runner Tip</span>
                    <span>{formatNaira(selectedOrder.financialBreakdown.tip)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Platform Fee</span>
                  <span>{formatNaira(selectedOrder.financialBreakdown.platformFee)}</span>
                </div>
                <div className="flex justify-between font-bold text-text pt-2 border-t border-border text-sm">
                  <span>Total Paid by Buyer</span>
                  <span>{formatNaira(selectedOrder.financialBreakdown.total)}</span>
                </div>
              </div>
            </div>
          </div>
        </AdminModal>
      )}

      {/* Reassign Runner Modal */}
      {reassignState.isOpen && (
        <AdminModal
          isOpen={reassignState.isOpen}
          onClose={() => setReassignState({ isOpen: false, order: null, selectedRunnerId: "" })}
          title={`Pre-pickup Reassignment for ${reassignState.order?.id}`}
          description="Select an approved replacement runner who is available and eligible for this service."
          size="md"
          footer={
            <button
              onClick={() => {
                if (!reassignState.order || !reassignState.selectedRunnerId) return;
                const reason = prompt("Enter the required operational reason for this audit log:");
                if (!reason || !reason.trim()) {
                  alert("An operational reason is strictly required.");
                  return;
                }
                reassignOrderRunner(reassignState.order.id, reassignState.selectedRunnerId, reason.trim());
                if (selectedOrder?.id === reassignState.order.id) {
                  const newRunner = runners.find((r) => r.id === reassignState.selectedRunnerId);
                  if (newRunner) {
                    setSelectedOrder({
                      ...selectedOrder,
                      runner: { id: newRunner.id, name: newRunner.name, phone: newRunner.phone, transport: newRunner.transportMethod },
                      status: "runner_assigned",
                    });
                  }
                }
                setReassignState({ isOpen: false, order: null, selectedRunnerId: "" });
              }}
              disabled={!reassignState.selectedRunnerId}
              className="rounded-lg bg-action px-4 py-2 text-xs font-semibold text-white hover:bg-action-hover disabled:opacity-50"
            >
              Confirm Reassignment
            </button>
          }
        >
          <div className="space-y-3 text-xs">
            <label className="font-semibold text-text block">Available Fleet Runners:</label>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {runners
                .filter((r) => r.status === "verified" && r.id !== reassignState.order?.runner?.id)
                .map((r) => (
                  <label
                    key={r.id}
                    className={`flex items-center justify-between rounded-xl border p-3 cursor-pointer ${
                      reassignState.selectedRunnerId === r.id
                        ? "border-action bg-surface-brand-soft"
                        : "border-border hover:bg-surface-subtle"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name="reassign-runner"
                        checked={reassignState.selectedRunnerId === r.id}
                        onChange={() => setReassignState({ ...reassignState, selectedRunnerId: r.id })}
                        className="text-action focus:ring-action"
                      />
                      <div>
                        <p className="font-semibold text-text">{r.name}</p>
                        <p className="text-[11px] text-text-muted">
                          {r.transportMethod} · Rating {r.rating} · {r.isOnline ? "Online" : "Offline"}
                        </p>
                      </div>
                    </div>
                  </label>
                ))}
            </div>
          </div>
        </AdminModal>
      )}

      {/* Cancel Order Dialog */}
      <AdminConfirmDialog
        isOpen={cancelState.isOpen}
        onClose={() => setCancelState({ isOpen: false, order: null })}
        title={`Cancel Order ${cancelState.order?.id}`}
        description="Cancelling this order will abort runner matching and trigger refund procedures according to cancellation policy."
        confirmLabel="Cancel Order Under Policy"
        tone="danger"
        onConfirm={(reason) => {
          if (cancelState.order) {
            cancelOrderDispatch(cancelState.order.id, reason);
            if (selectedOrder?.id === cancelState.order.id) {
              setSelectedOrder({ ...selectedOrder, status: "cancelled" });
            }
          }
        }}
      />
    </div>
  );
}
