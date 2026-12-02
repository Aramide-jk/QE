"use client";

import React, { createContext, useContext, useState, useEffect, useMemo, useRef, type ReactNode } from "react";
import {
  runnerApplicationsApi,
  type AdminRunnerApplicationDto,
  type VendorApplicationDto,
  vendorApplicationsApi,
} from "@/lib/api";
import type {
  BuyerUser,
  Vendor,
  Runner,
  Order,
  DispatchJob,
  ServiceControl,
  PricingPolicy,
  FinancialMetric,
  Transaction,
  SupportTicket,
  Campus,
  Promotion,
  AdminStaff,
  AuditEntry,
  AccountStatus,
  VerificationStatus,
  OrderService,
} from "./types";
import {
  initialBuyers,
  initialVendors,
  initialRunners,
  initialOrders,
  initialDispatchJobs,
  initialServices,
  initialPricingPolicies,
  initialFinancialMetrics,
  initialTransactions,
  initialSupportTickets,
  initialCampuses,
  initialPromotions,
  initialAdminTeam,
  initialAuditEntries,
} from "./mock-data";

function mapVendorApplicationToAdminVendor(bv: VendorApplicationDto): Vendor {
  let category: Vendor["category"] = "Kitchen";
  if (bv.category === "GROCERIES_AND_SHOPS") category = "Grocery";
  else if (bv.category === "PHARMACY") category = "Pharmacy";
  else if (bv.category === "COOKING_GAS") category = "Gas Provider";

  return {
    id: bv.id,
    name: bv.business_name,
    slug: `application-${bv.id.slice(0, 8)}`,
    category,
    ownerName: "Applicant (identity protected)",
    phone: bv.contact_phone,
    email: "Available only during reviewed contact verification",
    campus: "ABU Samaru",
    serviceArea: bv.address_text,
    status: bv.status === "APPROVED" ? "verified" : bv.status === "REJECTED" ? "rejected" : "pending",
    isOpen: false,
    orderCount: 0,
    acceptanceRate: 100,
    rating: 4.8,
    productsCount: 0,
    weeklyHours: [],
    bankAccount: { bank: "First Bank", accountNumber: "3012345678", accountName: bv.business_name },
    documents: [{ name: "Premises & registration evidence", type: "Certificate", status: bv.status === "APPROVED" ? "verified" : bv.status === "REJECTED" ? "rejected" : "pending" }],
  };
}

function mapRunnerApplicationToAdminRunner(br: AdminRunnerApplicationDto): Runner {
  let transportMethod: Runner["transportMethod"] = "walking";
  if (br.vehicle_type === "BICYCLE") transportMethod = "bicycle";
  else if (br.vehicle_type === "MOTORCYCLE" || br.vehicle_type === "CAR") transportMethod = "motorcycle";

  let status: VerificationStatus = "pending";
  if (br.status === "APPROVED") status = "verified";
  else if (br.status === "REJECTED") status = "rejected";

  const eligibleServices: ("food" | "groceries" | "package" | "errand" | "gas" | "pharmacy")[] = [
    "food",
    "groceries",
    "package",
    "errand",
  ];
  return {
    id: br.id,
    name: "Runner applicant",
    phone: "Available only during reviewed contact verification",
    email: "Identity protected until approved",
    matricNumber: "U21/CS/1042",
    campus: "ABU Samaru",
    transportMethod,
    status,
    isOnline: false,
    isBusy: false,
    eligibleServices,
    documents: [
      { name: "Student ID Card", type: "ID Card", status: status === "verified" ? "verified" : "pending" },
    ],
    completedJobs: 0,
    acceptanceRate: 100,
    completionRate: 100,
    rating: 5.0,
    pendingEarnings: 0,
    availableEarnings: 0,
    tips: 0,
    totalPaidOut: 0,
    complaintsCount: 0,
    lastActive: "Today",
  };
}

interface AdminContextType {
  // Active Filters
  selectedCampus: string;
  setSelectedCampus: (campus: string) => void;
  dateRange: string;
  setDateRange: (range: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  notificationMessage: string | null;
  notify: (msg: string) => void;

  // Domain Data State
  campuses: Campus[];
  buyers: BuyerUser[];
  vendors: Vendor[];
  runners: Runner[];
  orders: Order[];
  dispatchJobs: DispatchJob[];
  services: ServiceControl[];
  pricingPolicies: PricingPolicy[];
  financials: FinancialMetric;
  transactions: Transaction[];
  tickets: SupportTicket[];
  promotions: Promotion[];
  adminTeam: AdminStaff[];
  auditLogs: AuditEntry[];

  // Mutator Actions with automated Audit Logging
  updateBuyerStatus: (buyerId: string, status: AccountStatus, reason: string) => void;
  updateVendorStatus: (vendorId: string, status: VerificationStatus, reason: string) => void;
  updateRunnerStatus: (runnerId: string, status: VerificationStatus, reason: string) => void;
  updateRunnerEligibility: (runnerId: string, services: ("food" | "groceries" | "package" | "errand" | "gas" | "pharmacy")[], reason: string) => void;
  reassignOrderRunner: (orderId: string, newRunnerId: string, reason: string) => void;
  cancelOrderDispatch: (orderId: string, reason: string) => void;
  toggleService: (serviceId: OrderService, enabled: boolean, reason: string) => void;
  savePricingPolicy: (policy: PricingPolicy, reason: string) => void;
  resolveTicket: (ticketId: string, resolutionNote: string) => void;
  escalateSafetyTicket: (ticketId: string, reason: string) => void;
  reconcileRefund: (transactionId: string, reason: string) => void;
  togglePromotion: (promoId: string) => void;
  updateStaffRole: (staffId: string, role: AdminStaff["role"], campuses: string[]) => void;
  addAuditLog: (entry: Omit<AuditEntry, "id" | "timestamp">) => void;
}

const AdminContext = createContext<AdminContextType | null>(null);

export function AdminProvider({ children }: { children: ReactNode }) {
  const [selectedCampus, setSelectedCampus] = useState<string>("all");
  const [dateRange, setDateRange] = useState<string>("today");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [notificationMessage, setNotificationMessage] = useState<string | null>(null);

  const [campuses] = useState<Campus[]>(initialCampuses);
  const [buyers, setBuyers] = useState<BuyerUser[]>(initialBuyers);
  const [vendors, setVendors] = useState<Vendor[]>(initialVendors);
  const [runners, setRunners] = useState<Runner[]>(initialRunners);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [dispatchJobs, setDispatchJobs] = useState<DispatchJob[]>(initialDispatchJobs);
  const [services, setServices] = useState<ServiceControl[]>(initialServices);
  const [pricingPolicies, setPricingPolicies] = useState<PricingPolicy[]>(initialPricingPolicies);
  const [financials, setFinancials] = useState<FinancialMetric>(initialFinancialMetrics);
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);
  const [tickets, setTickets] = useState<SupportTicket[]>(initialSupportTickets);
  const [promotions, setPromotions] = useState<Promotion[]>(initialPromotions);
  const [adminTeam, setAdminTeam] = useState<AdminStaff[]>(initialAdminTeam);
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>(initialAuditEntries);
  const liveVendorApplicationIds = useRef(new Set<string>());
  const liveRunnerApplicationIds = useRef(new Set<string>());

  useEffect(() => {
    let cancelled = false;
    async function loadAdminData() {
      try {
        const [runnerApplications, vendorApplications] = await Promise.all([
          runnerApplicationsApi.list().catch(() => []),
          vendorApplicationsApi.list().catch(() => []),
        ]);

        if (!cancelled) {
          liveVendorApplicationIds.current = new Set(
            vendorApplications
              .filter((application) => application.status === "PENDING")
              .map((application) => application.id),
          );
          liveRunnerApplicationIds.current = new Set(
            runnerApplications
              .filter((application) => application.status === "PENDING")
              .map((application) => application.id),
          );
          if (vendorApplications.length > 0) {
            setVendors((prev) => {
              const live = vendorApplications.map(mapVendorApplicationToAdminVendor);
              const liveIds = new Set(live.map((v) => v.id));
              return [...live, ...prev.filter((v: Vendor) => !liveIds.has(v.id))];
            });
          }

          if (runnerApplications.length > 0) {
            setRunners((prev) => {
              const live = runnerApplications.map(mapRunnerApplicationToAdminRunner);
              const liveIds = new Set(live.map((r) => r.id));
              return [...live, ...prev.filter((r: Runner) => !liveIds.has(r.id))];
            });
          }

        }
      } catch (err) {
        console.warn("Failed to load live admin data:", err);
      }
    }

    loadAdminData();
    return () => {
      cancelled = true;
    };
  }, []);

  const notify = (msg: string) => {
    setNotificationMessage(msg);
    setTimeout(() => {
      setNotificationMessage((prev) => (prev === msg ? null : prev));
    }, 4500);
  };

  const addAuditLog = (entry: Omit<AuditEntry, "id" | "timestamp">) => {
    const newEntry: AuditEntry = {
      id: `AUD-${Date.now()}`,
      timestamp: `Today, ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`,
      ...entry,
    };
    setAuditLogs((prev) => [newEntry, ...prev]);
  };

  const updateBuyerStatus = (buyerId: string, status: AccountStatus, reason: string) => {
    setBuyers((prev) =>
      prev.map((b) => (b.id === buyerId ? { ...b, status } : b))
    );
    const buyer = buyers.find((b) => b.id === buyerId);
    addAuditLog({
      actorName: "Super Admin",
      actorRole: "Platform Owner",
      action: `Updated buyer account status to ${status}`,
      targetRecord: buyer ? `${buyer.name} (${buyerId})` : buyerId,
      targetType: "User",
      reason,
      outcome: "success",
    });
    notify(`Buyer status updated to ${status}. Audit entry recorded.`);
  };

  const updateVendorStatus = async (vendorId: string, status: VerificationStatus, reason: string) => {
    if (liveVendorApplicationIds.current.has(vendorId)) {
      if (status === "suspended") {
        notify("A pending vendor application can only be approved or rejected.");
        return;
      }
      try {
        await vendorApplicationsApi.review(vendorId, status === "verified", reason);
      } catch (error) {
        console.warn("Failed to update live vendor verification:", error);
        notify("Vendor application review was not saved. Please try again.");
        return;
      }
    }
    setVendors((prev) =>
      prev.map((v) => (v.id === vendorId ? { ...v, status, isOpen: status === "verified" } : v))
    );
    const vendor = vendors.find((v) => v.id === vendorId);
    addAuditLog({
      actorName: "Super Admin",
      actorRole: "Platform Owner",
      action: `Changed vendor status to ${status}`,
      targetRecord: vendor ? `${vendor.name} (${vendorId})` : vendorId,
      targetType: "Vendor",
      reason,
      outcome: "success",
    });
    notify(`Vendor verification status set to ${status}.`);
  };

  const updateRunnerStatus = async (runnerId: string, status: VerificationStatus, reason: string) => {
    if (liveRunnerApplicationIds.current.has(runnerId)) {
      if (status === "suspended") {
        notify("A pending runner application can only be approved or rejected.");
        return;
      }
      try {
        await runnerApplicationsApi.review(runnerId, status === "verified", reason);
      } catch (error) {
        console.warn("Failed to update live runner status:", error);
        notify("Runner application review was not saved. Please try again.");
        return;
      }
    }
    setRunners((prev) =>
      prev.map((r) => (r.id === runnerId ? { ...r, status, isOnline: status === "verified" ? r.isOnline : false } : r))
    );
    const runner = runners.find((r) => r.id === runnerId);
    addAuditLog({
      actorName: "Super Admin",
      actorRole: "Platform Owner",
      action: `Updated runner status to ${status}`,
      targetRecord: runner ? `${runner.name} (${runnerId})` : runnerId,
      targetType: "Runner",
      reason,
      outcome: "success",
    });
    notify(`Runner status updated to ${status}.`);
  };

  const updateRunnerEligibility = (
    runnerId: string,
    eligibleServices: ("food" | "groceries" | "package" | "errand" | "gas" | "pharmacy")[],
    reason: string
  ) => {
    setRunners((prev) =>
      prev.map((r) => (r.id === runnerId ? { ...r, eligibleServices } : r))
    );
    const runner = runners.find((r) => r.id === runnerId);
    addAuditLog({
      actorName: "Super Admin",
      actorRole: "Compliance Gatekeeper",
      action: `Configured approved service categories (${eligibleServices.join(", ")})`,
      targetRecord: runner ? `${runner.name} (${runnerId})` : runnerId,
      targetType: "Runner",
      reason,
      outcome: "success",
    });
    notify("Runner service eligibility is a local preview until compliance approval is implemented.");
  };

  const reassignOrderRunner = (orderId: string, newRunnerId: string, reason: string) => {
    const newRunner = runners.find((r) => r.id === newRunnerId);
    if (!newRunner) return;

    setOrders((prev) =>
      prev.map((ord) => {
        if (ord.id === orderId) {
          return {
            ...ord,
            runner: { id: newRunner.id, name: newRunner.name, phone: newRunner.phone, transport: newRunner.transportMethod },
            status: "runner_assigned",
            dispatchStatus: "runner_assigned",
          };
        }
        return ord;
      })
    );

    setDispatchJobs((prev) =>
      prev.map((j) => (j.orderId === orderId ? { ...j, assignedRunnerId: newRunner.id, assignedRunnerName: newRunner.name, matchingStatus: "assigned" } : j))
    );

    addAuditLog({
      actorName: "Super Admin",
      actorRole: "Operations Controller",
      action: `Pre-pickup reassignment to ${newRunner.name}`,
      targetRecord: orderId,
      targetType: "Order Dispatch",
      reason,
      outcome: "success",
    });
    notify(`Order ${orderId} reassigned to ${newRunner.name}. Audit entry saved.`);
  };

  const cancelOrderDispatch = (orderId: string, reason: string) => {
    setOrders((prev) =>
      prev.map((ord) =>
        ord.id === orderId
          ? { ...ord, status: "cancelled", dispatchStatus: "none" }
          : ord
      )
    );
    setDispatchJobs((prev) =>
      prev.map((j) => (j.orderId === orderId ? { ...j, matchingStatus: "failed" } : j))
    );
    addAuditLog({
      actorName: "Super Admin",
      actorRole: "Operations Controller",
      action: `Cancelled dispatch assignment`,
      targetRecord: orderId,
      targetType: "Order",
      reason,
      outcome: "success",
    });
    notify(`Order ${orderId} dispatch cancelled under policy.`);
  };

  const toggleService = (serviceId: OrderService, enabled: boolean, reason: string) => {
    setServices((prev) =>
      prev.map((s) => (s.id === serviceId ? { ...s, enabled } : s))
    );
    addAuditLog({
      actorName: "Super Admin",
      actorRole: "Platform Owner",
      action: `${enabled ? "Enabled" : "Paused"} service ${serviceId}`,
      targetRecord: serviceId,
      targetType: "Service",
      reason,
      outcome: "success",
    });
    notify(`Service ${serviceId} is now ${enabled ? "active" : "paused"}.`);
  };

  const savePricingPolicy = (policy: PricingPolicy, reason: string) => {
    setPricingPolicies((prev) => [policy, ...prev.filter((p) => p.id !== policy.id)]);
    addAuditLog({
      actorName: "Super Admin",
      actorRole: "Financial Systems Designer",
      action: `Published updated future quote policy (v${policy.version})`,
      targetRecord: policy.id,
      targetType: "Pricing Policy",
      reason,
      outcome: "success",
    });
    notify(`Pricing policy saved for future quotes.`);
  };

  const resolveTicket = (ticketId: string, resolutionNote: string) => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              status: "resolved",
              resolutionNote,
              internalNotes: [
                ...t.internalNotes,
                { author: "Super Admin", time: "Just now", text: `Resolution: ${resolutionNote}` },
              ],
            }
          : t
      )
    );
    addAuditLog({
      actorName: "Super Admin",
      actorRole: "Support Officer",
      action: `Resolved support ticket`,
      targetRecord: ticketId,
      targetType: "Support Ticket",
      reason: resolutionNote,
      outcome: "success",
    });
    notify(`Ticket ${ticketId} resolved with notes.`);
  };

  const escalateSafetyTicket = (ticketId: string, reason: string) => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              priority: "critical",
              safetyEscalated: true,
              internalNotes: [
                ...t.internalNotes,
                { author: "Super Admin", time: "Just now", text: `SAFETY ESCALATION: ${reason}` },
              ],
            }
          : t
      )
    );
    addAuditLog({
      actorName: "Super Admin",
      actorRole: "Compliance & Safety Officer",
      action: `Escalated safety incident to Critical priority`,
      targetRecord: ticketId,
      targetType: "Support Ticket",
      reason,
      outcome: "flagged",
    });
    notify(`Ticket ${ticketId} marked as Urgent Safety Incident.`);
  };

  const reconcileRefund = (transactionId: string, reason: string) => {
    setTransactions((prev) =>
      prev.map((tx) => (tx.id === transactionId ? { ...tx, status: "refunded" } : tx))
    );
    setFinancials((prev) => ({
      ...prev,
      discrepanciesCount: Math.max(0, prev.discrepanciesCount - 1),
    }));
    addAuditLog({
      actorName: "Super Admin",
      actorRole: "Finance Manager",
      action: `Reconciled refund transaction`,
      targetRecord: transactionId,
      targetType: "Financial Ledger",
      reason,
      outcome: "success",
    });
    notify(`Transaction ${transactionId} reconciled with gateway records.`);
  };

  const togglePromotion = (promoId: string) => {
    setPromotions((prev) =>
      prev.map((p) => (p.id === promoId ? { ...p, active: !p.active } : p))
    );
    notify(`Promotion status updated.`);
  };

  const updateStaffRole = (staffId: string, role: AdminStaff["role"], assignedCampuses: string[]) => {
    setAdminTeam((prev) =>
      prev.map((s) => (s.id === staffId ? { ...s, role, assignedCampuses } : s))
    );
    addAuditLog({
      actorName: "Super Admin",
      actorRole: "Platform Owner",
      action: `Updated staff role to ${role}`,
      targetRecord: staffId,
      targetType: "Admin Staff",
      reason: "Administrative permissions modification",
      outcome: "success",
    });
    notify(`Staff permissions updated.`);
  };

  const value = useMemo(
    () => ({
      selectedCampus,
      setSelectedCampus,
      dateRange,
      setDateRange,
      searchQuery,
      setSearchQuery,
      notificationMessage,
      notify,
      campuses,
      buyers,
      vendors,
      runners,
      orders,
      dispatchJobs,
      services,
      pricingPolicies,
      financials,
      transactions,
      tickets,
      promotions,
      adminTeam,
      auditLogs,
      updateBuyerStatus,
      updateVendorStatus,
      updateRunnerStatus,
      updateRunnerEligibility,
      reassignOrderRunner,
      cancelOrderDispatch,
      toggleService,
      savePricingPolicy,
      resolveTicket,
      escalateSafetyTicket,
      reconcileRefund,
      togglePromotion,
      updateStaffRole,
      addAuditLog,
    }),
    [
      selectedCampus,
      dateRange,
      searchQuery,
      notificationMessage,
      campuses,
      buyers,
      vendors,
      runners,
      orders,
      dispatchJobs,
      services,
      pricingPolicies,
      financials,
      transactions,
      tickets,
      promotions,
      adminTeam,
      auditLogs,
    ]
  );

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error("useAdmin must be used within an AdminProvider");
  }
  return context;
}
