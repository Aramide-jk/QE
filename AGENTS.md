# QuickErrand contributor instructions

QuickErrand is a campus vendor marketplace and task-fulfillment platform. This repository is currently in planning; do not claim that planned behavior is implemented. Follow these sources in order:

1. [Current product scope](docs/product/mvp-scope.md) and [decision log](docs/DECISIONS.md)
2. [User flows](docs/product/user-flows.md), [architecture](docs/architecture/architecture-baseline.md), and [order/payment/dispatch workflows](docs/architecture/order-workflows.md)
3. [Security](docs/SECURITY.md), [database design](docs/architecture/database-design.md), [API design](docs/architecture/api-design.md), [design system](docs/design/design-system.md), [roadmap](docs/operations/roadmap.md), and [testing strategy](docs/TESTING_STRATEGY.md)
4. [Original master blueprint](QuickErrand_Master_Product_Blueprint.md), subject to the current-decision addendum and newer approved decisions above.

## Product invariants

- Six student-facing services are planned: Food & Drinks, Groceries & Shops, Send Package, Custom Errand, Cooking Gas Refill, and Laundry & Dry Cleaning. Five are intended MVP scope; Gas activation is compliance/safety-gated; Laundry is later.
- Gas runner signup interest is not qualification. Gas jobs require explicit, current, separately approved service eligibility; never send them to the ordinary runner pool by default.
- Keep vendor-backed and task-based services’ workflows distinct while reusing shared pricing, payment, dispatch, scheduling, notification, messaging and support capabilities.
- Buyer and runner Wallet views/financial records remain separate. Do not implement buyer credits, top-ups, transfers or cash-out until their legal/provider model is approved. Original-method refunds are not automatically credits.
- Keep vendor decisions, order/fulfillment states, payment, dispatch, ledger, runner earnings and payout histories distinct. Price and assignment decisions are server-controlled.

## Engineering conventions

- Preserve a TypeScript modular-monolith boundary. Business rules belong in domain services/workflows, not controllers or UI components.
- Use strict TypeScript, validated request schemas, explicit interfaces, integer minor currency units, explicit currency, UTC instants, and named timezone for scheduled windows.
- Authorize actor and resource on every read/write. Treat client input, browser redirects, screenshots, stale messages, and unverified webhooks as untrusted.
- Make payment, refund, payout, quote, dispatch and job handlers idempotent. Persist domain state and outbox intent atomically; reconcile external outcomes. Never claim a provider action succeeded without authoritative evidence.
- Prefer clean, cohesive folders/files and code that is explicit and readable. Use Tailwind CSS with shared semantic design tokens for web as defined in [design system](docs/design/design-system.md). Prechop is a reference only for organizational/style conventions—do not copy its code, features, brand, or assumptions.
- Use reviewed additive migrations and database constraints for enforceable invariants. Keep financial history append-only.
- Keep logs free of credentials, payment secrets, identity documents, precise addresses, and unnecessary location history. No production secrets in repository.
- Do not enable public service zones, specialist tasks, tariffs, wallets/credits or onboarding without the documented approval gates.

## Delivery practice

- Work as vertical slices with user outcome, scope, authorization, state transitions, failure recovery, tests, telemetry, support owner, rollout and rollback; see [feature-planning conventions](docs/development/feature-planning.md).
- Add focused tests for transition rules, authorization, idempotency, concurrency, provider/webhook edge cases, refunds/payouts, scheduling and mobile recovery.
- Run the narrowest relevant checks first, then documented package checks once application code exists. Report what actually ran and any environment blockers; never describe unrun checks as passing.
- Use ADRs for consequential module, payment/wallet, state, retention, provider, and repository-layout choices. Update relevant docs when behavior changes.
- Preserve user work; avoid unrelated edits. Do not read/print secret environment files.
