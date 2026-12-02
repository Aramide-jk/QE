/**
 * Public, read-only statement of what the single-app prototype currently
 * supports. This is deliberately separate from UI state so callers cannot
 * mistake a visible demo flow for an enabled marketplace capability.
 */
export const CAPABILITY_STATE = "unavailable" as const;
export const LIMITED_CAPABILITY_STATE = "limited" as const;

export interface DisabledCapability {
  readonly state: typeof CAPABILITY_STATE;
  readonly reason: string;
}

export interface LimitedCapability {
  readonly state: typeof LIMITED_CAPABILITY_STATE;
  readonly reason: string;
}

export interface PrototypeCapabilities {
  readonly mode: "prototype";
  readonly operations: {
    readonly payment: DisabledCapability;
    readonly settlement: DisabledCapability;
    readonly payout: DisabledCapability;
    readonly gasOrdering: DisabledCapability;
    readonly orderMutation: LimitedCapability;
    readonly inquiryMutation: LimitedCapability;
    readonly orderChatPersistence: DisabledCapability;
    readonly pushNotificationDelivery: DisabledCapability;
    readonly dispatchMutation: DisabledCapability;
    readonly storageMutation: DisabledCapability;
  };
}
