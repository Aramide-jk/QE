import "server-only";

import {
  CAPABILITY_STATE,
  LIMITED_CAPABILITY_STATE,
  type DisabledCapability,
  type LimitedCapability,
  type PrototypeCapabilities,
} from "./capabilities.contract";

const unavailable = (reason: string): DisabledCapability => ({
  state: CAPABILITY_STATE,
  reason,
});
const limited = (reason: string): LimitedCapability => ({
  state: LIMITED_CAPABILITY_STATE,
  reason,
});

/**
 * This service is the single source for the public prototype capability
 * declaration. Migrated domain services must update it only when their
 * corresponding server-side behavior and safeguards are actually available.
 */
export function getPrototypeCapabilities(): PrototypeCapabilities {
  return {
    mode: "prototype",
    operations: {
      payment: unavailable(
        "Live payment processing is not enabled in the prototype.",
      ),
      settlement: unavailable(
        "Vendor settlement is not enabled in the prototype.",
      ),
      payout: unavailable("Runner payouts are not enabled in the prototype."),
      gasOrdering: unavailable(
        "Cooking Gas Refill remains unavailable pending safety approvals.",
      ),
      orderMutation: limited(
        "After the reviewed Supabase migrations are applied, authenticated buyers can submit manual vendor order requests. Payment, reservation, dispatch, refunds, and payouts remain disabled.",
      ),
      inquiryMutation: limited(
        "After the reviewed inquiry migrations are applied, authenticated buyers and participating vendor owners can exchange non-payment inquiries and quotes.",
      ),
      orderChatPersistence: unavailable(
        "Order chat is not persisted until a reviewed messaging workflow is enabled.",
      ),
      pushNotificationDelivery: unavailable(
        "Push notification subscriptions and delivery are not enabled in the prototype.",
      ),
      dispatchMutation: unavailable(
        "Dispatch mutations have not migrated to the Next.js server boundary.",
      ),
      storageMutation: unavailable(
        "Storage mutations have not migrated to the Next.js server boundary.",
      ),
    },
  };
}
