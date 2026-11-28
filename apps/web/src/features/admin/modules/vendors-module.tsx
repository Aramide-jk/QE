"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Store,
  CheckCircle,
  Clock,
  AlertCircle,
  Ban,
  FileText,
  Star,
  DollarSign,
  ShieldCheck,
  ChevronRight,
  ExternalLink,
} from "lucide-react";
import { useAdmin } from "../admin-context";
import { AdminFilterBar } from "../components/admin-filter-bar";
import { AdminStatusBadge } from "../components/admin-status-badge";
import { AdminModal } from "../components/admin-modal";
import { AdminConfirmDialog } from "../components/admin-confirm-dialog";
import { formatNaira } from "@/lib/buyer/format";
import {
  vendorApplicationsApi,
  type VendorApplicationDto,
} from "@/lib/api/vendor-applications.api";
import type { Vendor, VerificationStatus } from "../types";

export function VendorsModule() {
  const { vendors, orders, updateVendorStatus, selectedCampus } = useAdmin();

  const [search, setSearch] = useState("");
  const [activeQueueTab, setActiveQueueTab] = useState<
    VerificationStatus | "all"
  >("all");
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const [detailTab, setDetailTab] = useState<
    "overview" | "catalog" | "orders" | "hours" | "compliance"
  >("overview");
  const [liveApplications, setLiveApplications] = useState<
    VendorApplicationDto[] | null
  >(null);
  const [applicationError, setApplicationError] = useState("");
  const [reviewingApplicationId, setReviewingApplicationId] = useState("");

  const loadLiveApplications = useCallback(async () => {
    try {
      setApplicationError("");
      setLiveApplications(await vendorApplicationsApi.list());
    } catch {
      // The endpoint intentionally remains unavailable to non-admin accounts.
      setLiveApplications([]);
      setApplicationError(
        "Live applications are unavailable. Sign in with the seeded Super Admin account after applying the vendor-application migrations.",
      );
    }
  }, []);

  useEffect(() => {
    void loadLiveApplications();
  }, [loadLiveApplications]);

  async function reviewLiveApplication(
    application: VendorApplicationDto,
    approved: boolean,
  ) {
    if (approved && !window.confirm(`Approve ${application.business_name}?`)) {
      return;
    }
    const reason = approved
      ? "Approved after operations review."
      : (window.prompt("Reason for rejection (shown to the applicant):") ?? "");
    if (!approved && !reason.trim()) return;
    setReviewingApplicationId(application.id);
    try {
      await vendorApplicationsApi.review(application.id, approved, reason);
      await loadLiveApplications();
    } catch {
      setApplicationError(
        "The review could not be completed. The application may be specialist-gated or no longer pending.",
      );
    } finally {
      setReviewingApplicationId("");
    }
  }

  // Confirmation dialog state
  const [confirmState, setConfirmState] = useState<{
    isOpen: boolean;
    vendor: Vendor | null;
    targetStatus: VerificationStatus;
  }>({
    isOpen: false,
    vendor: null,
    targetStatus: "verified",
  });

  const filteredVendors = vendors.filter((v) => {
    const matchesSearch =
      v.name.toLowerCase().includes(search.toLowerCase()) ||
      v.ownerName.toLowerCase().includes(search.toLowerCase()) ||
      v.category.toLowerCase().includes(search.toLowerCase()) ||
      v.serviceArea.toLowerCase().includes(search.toLowerCase());

    const matchesQueue =
      activeQueueTab === "all" || v.status === activeQueueTab;

    const matchesCampus =
      selectedCampus === "all" || v.campus.includes(selectedCampus);

    return matchesSearch && matchesQueue && matchesCampus;
  });

  const vendorOrders = selectedVendor
    ? orders.filter((o) => o.vendor?.id === selectedVendor.id)
    : [];

  const queueCounts = {
    all: vendors.length,
    pending: vendors.filter((v) => v.status === "pending").length,
    review: vendors.filter((v) => v.status === "review").length,
    changes_requested: vendors.filter((v) => v.status === "changes_requested")
      .length,
    verified: vendors.filter((v) => v.status === "verified").length,
    suspended: vendors.filter((v) => v.status === "suspended").length,
    rejected: vendors.filter((v) => v.status === "rejected").length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold text-text sm:text-2xl tracking-tight">
          Vendor Operations & Approval Centre
        </h1>
        <p className="mt-1 text-xs text-text-muted">
          Campus food vendors, provision marts, pharmacies, and gas refill
          safety verification.
        </p>
      </div>

      <section className="rounded-card border border-border bg-surface p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-medium text-text">
              Live Supabase applications
            </h2>
            <p className="mt-1 text-xs leading-5 text-text-muted">
              This queue is authoritative. The simulated vendor table below is
              retained only as a UI preview. Pharmacy, gas, and laundry cannot
              be activated from this ordinary review flow.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadLiveApplications()}
            className="rounded-lg border border-border px-3 py-2 text-xs font-medium text-text hover:bg-surface-subtle"
          >
            Refresh
          </button>
        </div>
        {applicationError && (
          <p className="mt-3 rounded-lg border border-warning/20 bg-warning-soft p-3 text-xs leading-5 text-text-muted">
            {applicationError}
          </p>
        )}
        {liveApplications === null ? (
          <p className="mt-4 text-sm text-text-muted">Loading applications…</p>
        ) : liveApplications.length === 0 ? (
          <p className="mt-4 text-sm text-text-muted">
            No pending vendor applications are available.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border text-text-muted">
                <tr>
                  <th className="px-2 py-2 font-medium">Business</th>
                  <th className="px-2 py-2 font-medium">Service</th>
                  <th className="px-2 py-2 font-medium">Location</th>
                  <th className="px-2 py-2 font-medium">Status</th>
                  <th className="px-2 py-2 text-right font-medium">Review</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {liveApplications.map((application) => (
                  <tr key={application.id}>
                    <td className="px-2 py-3">
                      <p className="font-medium text-text">
                        {application.business_name}
                      </p>
                      <p className="mt-0.5 text-text-muted">
                        {application.contact_phone}
                      </p>
                    </td>
                    <td className="px-2 py-3 text-text-muted">
                      {application.category.replaceAll("_", " ")}
                    </td>
                    <td className="px-2 py-3 text-text-muted">
                      {application.address_text}
                    </td>
                    <td className="px-2 py-3 text-text-muted">
                      {application.status.toLowerCase()}
                    </td>
                    <td className="px-2 py-3 text-right">
                      {application.status === "PENDING" ? (
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            disabled={reviewingApplicationId === application.id}
                            onClick={() =>
                              void reviewLiveApplication(application, true)
                            }
                            className="rounded-lg bg-success px-3 py-1.5 font-medium text-white disabled:opacity-60"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            disabled={reviewingApplicationId === application.id}
                            onClick={() =>
                              void reviewLiveApplication(application, false)
                            }
                            className="rounded-lg border border-danger/30 px-3 py-1.5 font-medium text-danger disabled:opacity-60"
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-text-muted">Reviewed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Approval Status Tab Navigation */}
      <div className="flex border-b border-border overflow-x-auto">
        {[
          { id: "all", label: `All Vendors (${queueCounts.all})` },
          { id: "pending", label: `Pending (${queueCounts.pending})` },
          { id: "review", label: `Under Review (${queueCounts.review})` },
          {
            id: "changes_requested",
            label: `Changes Requested (${queueCounts.changes_requested})`,
          },
          {
            id: "verified",
            label: `Approved / Active (${queueCounts.verified})`,
          },
          { id: "suspended", label: `Suspended (${queueCounts.suspended})` },
          { id: "rejected", label: `Rejected (${queueCounts.rejected})` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveQueueTab(tab.id as any)}
            className={`border-b-2 px-3.5 py-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
              activeQueueTab === tab.id
                ? "border-action text-action font-semibold"
                : "border-transparent text-text-muted hover:text-text"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Filter Bar */}
      <AdminFilterBar
        searchQuery={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search vendor name, owner, category, or service area..."
        totalCount={vendors.length}
        filteredCount={filteredVendors.length}
        onReset={() => setSearch("")}
      />

      {/* Vendor Table */}
      <div className="overflow-hidden rounded-card border border-border bg-surface shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-surface-subtle text-text-muted font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="px-5 py-3.5">Vendor Business</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Owner & Contact</th>
                <th className="px-4 py-3.5">Campus Area</th>
                <th className="px-4 py-3.5">Storefront</th>
                <th className="px-4 py-3.5">Rating / Orders</th>
                <th className="px-4 py-3.5">Verification</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredVendors.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-text-muted">
                    No vendors found in this queue.
                  </td>
                </tr>
              ) : (
                filteredVendors.map((vendor) => (
                  <tr
                    key={vendor.id}
                    className="hover:bg-surface-subtle/60 transition-colors"
                  >
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-text">
                        {vendor.name}
                      </div>
                      <div className="text-[11px] text-text-muted">
                        ID: {vendor.id}{" "}
                        {vendor.businessRegNumber
                          ? `· ${vendor.businessRegNumber}`
                          : ""}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-md bg-surface-subtle px-2 py-0.5 text-xs text-text-muted font-medium">
                        {vendor.category}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-text-muted">
                      <div className="font-medium text-text">
                        {vendor.ownerName}
                      </div>
                      <div className="text-[11px]">{vendor.phone}</div>
                    </td>
                    <td className="px-4 py-3.5 text-text-muted">
                      <div className="truncate max-w-[150px]">
                        {vendor.serviceArea}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <AdminStatusBadge
                        tone={vendor.isOpen ? "success" : "neutral"}
                      >
                        {vendor.isOpen ? "Open" : "Closed"}
                      </AdminStatusBadge>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1 font-medium text-text">
                        <Star className="size-3 text-star fill-star" />
                        <span>{vendor.rating > 0 ? vendor.rating : "New"}</span>
                      </div>
                      <div className="text-[11px] text-text-muted">
                        {vendor.orderCount} orders
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <AdminStatusBadge
                        tone={
                          vendor.status === "verified"
                            ? "success"
                            : vendor.status === "review"
                              ? "warning"
                              : vendor.status === "suspended"
                                ? "danger"
                                : "neutral"
                        }
                      >
                        {vendor.status.replace(/_/g, " ")}
                      </AdminStatusBadge>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => {
                          setSelectedVendor(vendor);
                          setDetailTab("overview");
                        }}
                        className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-text hover:bg-surface-subtle"
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Vendor Detail Drawer */}
      {selectedVendor && (
        <AdminModal
          isOpen={Boolean(selectedVendor)}
          onClose={() => setSelectedVendor(null)}
          title={`Vendor Details: ${selectedVendor.name}`}
          description={`${selectedVendor.category} · Owner: ${selectedVendor.ownerName} · ID: ${selectedVendor.id}`}
          size="drawer"
          footer={
            <div className="flex items-center justify-between w-full">
              <span className="text-xs text-text-muted">
                Status:{" "}
                <span className="font-semibold capitalize text-text">
                  {selectedVendor.status.replace(/_/g, " ")}
                </span>
              </span>
              <div className="flex items-center gap-2">
                {selectedVendor.status !== "verified" && (
                  <button
                    onClick={() =>
                      setConfirmState({
                        isOpen: true,
                        vendor: selectedVendor,
                        targetStatus: "verified",
                      })
                    }
                    className="rounded-lg bg-success px-3.5 py-1.5 text-xs font-medium text-white hover:bg-success/90"
                  >
                    Approve Application
                  </button>
                )}
                {selectedVendor.status === "verified" && (
                  <button
                    onClick={() =>
                      setConfirmState({
                        isOpen: true,
                        vendor: selectedVendor,
                        targetStatus: "suspended",
                      })
                    }
                    className="rounded-lg bg-danger px-3 py-1.5 text-xs font-medium text-white hover:bg-danger/90"
                  >
                    Suspend Vendor
                  </button>
                )}
                {selectedVendor.status !== "rejected" &&
                  selectedVendor.status !== "verified" && (
                    <button
                      onClick={() =>
                        setConfirmState({
                          isOpen: true,
                          vendor: selectedVendor,
                          targetStatus: "rejected",
                        })
                      }
                      className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-text hover:bg-surface-subtle"
                    >
                      Reject with Reason
                    </button>
                  )}
              </div>
            </div>
          }
        >
          <div className="space-y-5">
            {/* Drawer Tabs */}
            <div className="flex border-b border-border">
              {[
                { id: "overview", label: "Business Profile" },
                {
                  id: "catalog",
                  label: `Catalog (${selectedVendor.productsCount})`,
                },
                { id: "orders", label: `Orders (${vendorOrders.length})` },
                { id: "hours", label: "Operating Hours" },
                { id: "compliance", label: "Legal & Permits" },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setDetailTab(t.id as any)}
                  className={`border-b-2 px-3 py-2 text-xs font-medium transition-colors ${
                    detailTab === t.id
                      ? "border-action text-action font-semibold"
                      : "border-transparent text-text-muted hover:text-text"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Tab: Overview */}
            {detailTab === "overview" && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 rounded-xl border border-border p-4 text-xs">
                  <div>
                    <span className="text-text-muted block">Business Name</span>
                    <span className="font-semibold text-text mt-0.5 block">
                      {selectedVendor.name}
                    </span>
                  </div>
                  <div>
                    <span className="text-text-muted block">Category</span>
                    <span className="font-semibold text-text mt-0.5 block">
                      {selectedVendor.category}
                    </span>
                  </div>
                  <div>
                    <span className="text-text-muted block">
                      Owner / Manager
                    </span>
                    <span className="font-semibold text-text mt-0.5 block">
                      {selectedVendor.ownerName}
                    </span>
                  </div>
                  <div>
                    <span className="text-text-muted block">Direct Phone</span>
                    <span className="font-semibold text-text mt-0.5 block">
                      {selectedVendor.phone}
                    </span>
                  </div>
                  <div>
                    <span className="text-text-muted block">
                      Business Email
                    </span>
                    <span className="font-semibold text-text mt-0.5 block">
                      {selectedVendor.email}
                    </span>
                  </div>
                  <div>
                    <span className="text-text-muted block">
                      Campus & Service Area
                    </span>
                    <span className="font-semibold text-text mt-0.5 block">
                      {selectedVendor.campus} ({selectedVendor.serviceArea})
                    </span>
                  </div>
                </div>

                {/* Settlement Bank Details */}
                <div className="rounded-xl border border-border bg-surface-subtle p-4 text-xs space-y-2">
                  <h3 className="font-semibold text-text">
                    Settlement Bank Account
                  </h3>
                  <div className="grid grid-cols-3 gap-2 text-text-muted">
                    <div>
                      Bank:{" "}
                      <span className="font-medium text-text">
                        {selectedVendor.bankAccount.bank}
                      </span>
                    </div>
                    <div>
                      Account:{" "}
                      <span className="font-medium text-text">
                        {selectedVendor.bankAccount.accountNumber}
                      </span>
                    </div>
                    <div>
                      Name:{" "}
                      <span className="font-medium text-text">
                        {selectedVendor.bankAccount.accountName}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab: Catalog */}
            {detailTab === "catalog" && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-text-muted">
                    Showing menu lines configured by vendor (
                    {selectedVendor.productsCount} items)
                  </span>
                </div>
                <div className="rounded-xl border border-border bg-surface-subtle p-3.5 text-xs text-text-muted">
                  <p className="font-semibold text-text">Catalog Invariant</p>
                  <p className="mt-0.5">
                    Vendors control their own products, portions, and line
                    pricing. Super Admin does not arbitrarily edit prices on a
                    vendor's behalf.
                  </p>
                </div>
              </div>
            )}

            {/* Tab: Orders */}
            {detailTab === "orders" && (
              <div className="space-y-3">
                {vendorOrders.length === 0 ? (
                  <p className="py-6 text-center text-xs text-text-muted">
                    No recent orders routed to this vendor in the active
                    snapshot.
                  </p>
                ) : (
                  vendorOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="rounded-xl border border-border p-3 space-y-1 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-text">
                          {ord.id}
                        </span>
                        <AdminStatusBadge tone="success">
                          {ord.status.replace(/_/g, " ")}
                        </AdminStatusBadge>
                      </div>
                      <p className="text-text-muted">{ord.itemsDescription}</p>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Tab: Hours */}
            {detailTab === "hours" && (
              <div className="space-y-2 text-xs">
                {selectedVendor.weeklyHours.map((h, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between rounded-lg border border-border p-3"
                  >
                    <span className="font-medium text-text">{h.day}</span>
                    <span className="text-text-muted">
                      {h.isOpen ? `${h.open} - ${h.close}` : "Closed"}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Tab: Compliance */}
            {detailTab === "compliance" && (
              <div className="space-y-3 text-xs">
                {selectedVendor.complianceNotes && (
                  <div className="rounded-xl border border-warning/30 bg-warning-soft p-3.5 text-warning">
                    <p className="font-semibold">Compliance Note:</p>
                    <p className="mt-1">{selectedVendor.complianceNotes}</p>
                  </div>
                )}

                <div className="space-y-2">
                  <p className="font-semibold text-text">
                    Submitted Verification Documents:
                  </p>
                  {selectedVendor.documents.map((doc, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between rounded-xl border border-border p-3"
                    >
                      <div className="flex items-center gap-2">
                        <FileText className="size-4 text-action" />
                        <div>
                          <p className="font-medium text-text">{doc.name}</p>
                          <p className="text-[11px] text-text-muted">
                            File Format: {doc.type}
                          </p>
                        </div>
                      </div>
                      <AdminStatusBadge
                        tone={doc.status === "verified" ? "success" : "warning"}
                      >
                        {doc.status}
                      </AdminStatusBadge>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </AdminModal>
      )}

      {/* Confirmation Dialog */}
      <AdminConfirmDialog
        isOpen={confirmState.isOpen}
        onClose={() =>
          setConfirmState({
            isOpen: false,
            vendor: null,
            targetStatus: "verified",
          })
        }
        title={`Confirm Vendor ${confirmState.targetStatus}`}
        description={`You are changing the verification status of ${confirmState.vendor?.name} to "${confirmState.targetStatus}". This decision requires documented review evidence.`}
        confirmLabel={`Set to ${confirmState.targetStatus}`}
        tone={
          confirmState.targetStatus === "suspended" ||
          confirmState.targetStatus === "rejected"
            ? "danger"
            : "action"
        }
        onConfirm={(reason) => {
          if (confirmState.vendor) {
            updateVendorStatus(
              confirmState.vendor.id,
              confirmState.targetStatus,
              reason,
            );
            if (selectedVendor?.id === confirmState.vendor.id) {
              setSelectedVendor({
                ...selectedVendor,
                status: confirmState.targetStatus,
                isOpen: confirmState.targetStatus === "verified",
              });
            }
          }
        }}
      />
    </div>
  );
}
