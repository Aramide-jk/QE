export type AdminView =
  | "overview"
  | "users"
  | "vendors"
  | "runners"
  | "orders"
  | "dispatch"
  | "services"
  | "pricing"
  | "finance"
  | "wallets"
  | "campuses"
  | "support"
  | "promotions"
  | "analytics"
  | "notifications"
  | "team"
  | "settings"
  | "audit"
  | "people";

export type VerificationStatus =
  | "verified"
  | "pending"
  | "review"
  | "changes_requested"
  | "suspended"
  | "rejected";

export type AccountStatus = "active" | "suspended" | "flagged" | "restricted";

export interface BuyerUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  matricNumber?: string;
  campus: string;
  registeredAt: string;
  verified: boolean;
  status: AccountStatus;
  orderCount: number;
  lastActive: string;
  walletBalance: number; // in NGN
  refundCredits: number;
  roles: ("buyer" | "runner")[];
  complaintCount: number;
  restrictions?: string[];
}

export interface Vendor {
  id: string;
  name: string;
  slug: string;
  category: "Restaurant" | "Kitchen" | "Grocery" | "Pharmacy" | "Gas Provider";
  ownerName: string;
  phone: string;
  email: string;
  campus: string;
  serviceArea: string;
  status: VerificationStatus;
  isOpen: boolean;
  orderCount: number;
  acceptanceRate: number; // percentage
  rating: number;
  businessRegNumber?: string;
  productsCount: number;
  weeklyHours: { day: string; open: string; close: string; isOpen: boolean }[];
  bankAccount: { bank: string; accountNumber: string; accountName: string };
  complianceNotes?: string;
  documents: { name: string; type: string; status: "verified" | "pending" | "rejected" }[];
}

export interface Runner {
  id: string;
  name: string;
  phone: string;
  email: string;
  matricNumber: string;
  campus: string;
  transportMethod: "walking" | "bicycle" | "motorcycle";
  status: VerificationStatus;
  isOnline: boolean;
  isBusy: boolean;
  activeJobId?: string;
  eligibleServices: ("food" | "groceries" | "package" | "errand" | "gas" | "pharmacy")[];
  documents: { name: string; type: string; status: "verified" | "pending" | "rejected" }[];
  completedJobs: number;
  acceptanceRate: number;
  completionRate: number;
  rating: number;
  pendingEarnings: number;
  availableEarnings: number;
  tips: number;
  totalPaidOut: number;
  complaintsCount: number;
  lastActive: string;
}

export type OrderService =
  | "food"
  | "groceries"
  | "package"
  | "errand"
  | "gas"
  | "pharmacy"
  | "laundry";

export type OrderStatus =
  | "pending_vendor"
  | "vendor_accepted"
  | "buyer_payment_pending"
  | "payment_captured"
  | "preparing"
  | "ready_for_pickup"
  | "runner_assigned"
  | "in_transit"
  | "delivered"
  | "picked_up"
  | "cancelled"
  | "rejected_by_vendor";

export interface Order {
  id: string;
  service: OrderService;
  buyer: { id: string; name: string; phone: string; matricNumber?: string };
  vendor?: { id: string; name: string; phone: string };
  runner?: { id: string; name: string; phone: string; transport: string };
  campus: string;
  fulfillmentType: "delivery" | "pickup";
  status: OrderStatus;
  paymentStatus: "authorized" | "captured" | "pending" | "failed" | "refunded";
  custodyStatus: "not_collected" | "in_transit" | "handed_over";
  dispatchStatus: "unassigned" | "matching" | "runner_assigned" | "rejected" | "none";
  createdAt: string;
  itemsDescription: string;
  pickupAddress: string;
  dropoffAddress: string;
  financialBreakdown: {
    subtotal: number;
    deliveryFee: number;
    urgencyFee: number;
    tip: number;
    platformFee: number;
    total: number;
  };
  timeline: {
    title: string;
    timestamp: string;
    completed: boolean;
    current?: boolean;
    detail?: string;
  }[];
  flags?: string[];
  instructions?: string;
}

export interface DispatchJob {
  id: string;
  orderId: string;
  service: OrderService;
  pickupLocation: string;
  dropoffLocation: string;
  requiredEligibility: string[];
  runnerEarnings: number;
  mode: "auto" | "choose_runner" | "preferred" | "open";
  matchingStatus: "unassigned" | "matching" | "assigned" | "delayed" | "failed";
  urgency: "normal" | "urgent";
  createdAt: string;
  assignedRunnerId?: string;
  assignedRunnerName?: string;
  retryCount: number;
  delayMinutes: number;
}

export interface ServiceControl {
  id: OrderService;
  name: string;
  description: string;
  enabled: boolean;
  campuses: string[];
  fulfillmentMethods: ("delivery" | "pickup")[];
  requiresSpecialEligibility: boolean;
  complianceGated: boolean;
  complianceStatus?: string;
  operatingHours: string;
  requestVolumeToday: number;
  completionRate: number;
  cancellationRate: number;
  revenueToday: number;
}

export interface PricingPolicy {
  id: string;
  name: string;
  service: OrderService;
  campus: string;
  baseFee: number;
  distanceRatePerKm: number;
  minimumFee: number;
  packageSizeAdjustment: number;
  packageWeightAdjustment: number;
  urgentFee: number;
  platformFee: number;
  runnerSharePercent: number;
  status: "active" | "draft" | "archived";
  effectiveDate: string;
  version: number;
}

export interface FinancialMetric {
  gmv: number;
  platformRevenue: number;
  deliveryCharges: number;
  platformCommissions: number;
  totalCollected: number;
  pendingTransactions: number;
  failedPayments: number;
  refundAmount: number;
  runnerPayable: number;
  completedPayouts: number;
  discrepanciesCount: number;
}

export interface Transaction {
  id: string;
  reference: string;
  orderId?: string;
  payerName: string;
  beneficiary: string;
  amount: number;
  provider: "Paystack" | "Flutterwave" | "Direct Bank";
  type: "charge" | "refund" | "payout" | "commission";
  status: "captured" | "authorized" | "pending" | "failed" | "refunded";
  createdAt: string;
  failureReason?: string;
}

export interface SupportTicket {
  id: string;
  reference: string;
  reporterName: string;
  reporterRole: "buyer" | "runner" | "vendor";
  reporterPhone: string;
  orderId?: string;
  service?: OrderService;
  category:
    | "Delivery delay"
    | "Missing items"
    | "Wrong address"
    | "Payment issue"
    | "Refund request"
    | "Safety incident"
    | "Account restriction";
  priority: "critical" | "high" | "medium" | "low";
  assignedStaff?: string;
  status: "open" | "investigating" | "resolved" | "closed";
  createdAt: string;
  subject: string;
  description: string;
  internalNotes: { author: string; time: string; text: string }[];
  resolutionNote?: string;
  safetyEscalated?: boolean;
}

export interface Campus {
  id: string;
  name: string;
  shortCode: string;
  city: string;
  state: string;
  status: "active" | "pilot" | "paused";
  activeServices: OrderService[];
  vendorCount: number;
  runnerCount: number;
  ordersToday: number;
  managerName: string;
  managerEmail: string;
  zones: { id: string; name: string; boundaries: string; active: boolean }[];
}

export interface Promotion {
  id: string;
  code: string;
  title: string;
  type: "coupon" | "first_order" | "delivery_discount" | "runner_incentive";
  service: string;
  campus: string;
  discountValue: string;
  fundedBy: "platform" | "vendor";
  maxRedemptions: number;
  currentRedemptions: number;
  budget: number;
  spent: number;
  startDate: string;
  endDate: string;
  active: boolean;
}

export interface AdminStaff {
  id: string;
  name: string;
  email: string;
  role:
    | "Super Admin"
    | "Operations Manager"
    | "Vendor Manager"
    | "Runner Manager"
    | "Finance Manager"
    | "Support Agent"
    | "Compliance & Safety Officer"
    | "Campus Manager"
    | "Read-only Analyst";
  assignedCampuses: string[];
  status: "active" | "suspended";
  lastLogin: string;
  permissions: string[];
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: string;
  action: string;
  targetRecord: string;
  targetType: string;
  previousValue?: string;
  newValue?: string;
  reason: string;
  outcome: "success" | "denied" | "flagged";
}
