# ADR-0004: Wallet UI and Financial Boundaries

- **Status:** Proposed; legal, provider, accounting, and product approval required before stored credits or live payouts
- **Decision date:** 2026-10-22

## Context

The product request adds Wallet navigation for buyers and runners. Buyers need refund history and may later have QuickErrand credits; runners need earnings, tips, and bank payout status. These concepts represent different obligations and may carry different regulatory/provider requirements. A single displayed “balance” risks implying fungible stored funds or mixing customer credits with runner compensation.

## Proposed decision

Use a shared Wallet destination but separate role-specific views and distinct ledger account classes. Buyer refund records are not wallet deposits; refunds return to the original method where supported/policy requires. Buyer credit balances are disabled until a qualified Nigerian legal review and PSP contract approve the precise arrangement. No unrestricted top-up, peer transfer or cash-out in MVP. Runner Wallet is a read model for pending/payable earnings, tips and payout states; external payouts run through an approved provider. All financial balances derive from an append-only double-entry ledger reconciled to PSP/bank records. A QuickErrand ledger liability is not proof of funds held or safeguarded by an authorized institution.

## Alternatives and trade-offs

- **No Wallet tab:** lower complexity but hides refund and payout transparency central to the requested experience.
- **One fungible cash balance for everyone:** simple-looking UX but conflates legal/accounting obligations and creates high-risk transfer/top-up/cash-out scope.
- **One Wallet destination with separate buyer/runner accounts and gated capabilities (proposed):** preserves navigation and transparency while limiting financial scope; requires distinct labels/data models and provider/legal approval for any value storage.

## Consequences and revisit conditions

Before implementation, approve refund destination/state model, runner earning availability/payout timing, PSP payout rails, fee treatment, reconciliation owner, and legal classification of any buyer credits. Revisit only with provider contracts, compliance analysis, safeguarding/reconciliation design, and approved product terms. This ADR does not authorize wallet issuance or public credits.
