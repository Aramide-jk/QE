# QuickErrand

QuickErrand is a proposed campus-based marketplace and task-fulfillment platform, starting at Ahmadu Bello University (ABU), Samaru, Zaria. The repository contains product and architecture documentation, an approved HTML mockup, and the production web frontend under `apps/web`.

## Product scope

Six student-facing services are planned. Five are intended for MVP scope: Food & Drinks, Groceries & Shops, Send Package, Custom Errand, and Cooking Gas Refill. Gas Refill is a hard-gated service: it must remain unavailable for public ordering until the provider, transport, safety, insurance, campus, and applicable regulatory approvals are verified. Laundry & Dry Cleaning is deferred to a later release. See [MVP scope](docs/product/mvp-scope.md).

## Architecture direction

The current recommendation is a TypeScript modular monolith, with service-specific workflows and shared platform capabilities for identity, locations, pricing, payments/ledger, dispatch, scheduling, notifications, messaging, support, and audit. This is a target design, not an implemented stack. See [architecture baseline](docs/architecture/architecture-baseline.md), [database design](docs/architecture/database-design.md), and [API design](docs/architecture/api-design.md).

## Documentation map

- [Product scope](docs/product/mvp-scope.md) and [user flows](docs/product/user-flows.md)
- [Architecture](docs/architecture/architecture-baseline.md), [order workflows](docs/architecture/order-workflows.md), [database](docs/architecture/database-design.md), and [API](docs/architecture/api-design.md)
- [Design system](docs/design/design-system.md), [Phase 1 frontend contract](docs/design/phase-1-frontend-contract.md), and [security](docs/SECURITY.md)
- [Roadmap](docs/operations/roadmap.md), [testing strategy](docs/TESTING_STRATEGY.md), [decisions](docs/DECISIONS.md)
- [Development standards](docs/development/standards.md), [feature planning](docs/development/feature-planning.md), and [Codex instructions](AGENTS.md)
- [Master blueprint](QuickErrand_Master_Product_Blueprint.md) (with current-decision precedence note)

## Current status

The Next.js prototype is under `apps/web`; its Route Handlers and browser UI can
be deployed together as one Vercel project. The legacy NestJS app under
`apps/api` remains in the repository only as a migration reference for
unmigrated functionality; it is not required to run the migrated prototype
slices.

Reviewed Supabase migrations and Next.js handlers currently cover:

- Supabase Auth identity profiles and role-safe browser sessions;
- active-campus, approved-vendor, available-catalog, vendor-detail, and
  landmark discovery;
- buyer-owned saved delivery locations; and
- authenticated, server-priced manual vendor order requests and their
  buyer-owned order reads.

Apply the reviewed SQL files in `supabase/migrations/` in chronological order
before using database-backed flows. The deployment setup, required public
Supabase variables, and migration boundaries are documented in
[`docs/deployment/vercel-single-app-prototype.md`](docs/deployment/vercel-single-app-prototype.md).

This is **not** a production marketplace implementation. Live payments,
refunds, settlements, payouts, wallets/credits, inventory reservation, runner
dispatch or tracking, provider/vendor administration, messaging, push delivery,
public gas ordering, and public service-zone activation remain unimplemented or
deliberately disabled. No illustrative fee, approval, or availability in the
UI is an approved operational promise.

## Local prototype

Install workspace dependencies, configure the two public Supabase values in
`apps/web/.env.local`, then run:

```bash
pnpm dev:web
```

Visit `http://localhost:3000`. Do not start `apps/api` for the migrated Next.js
prototype endpoints. Start it only when explicitly comparing or working on an
unmigrated legacy NestJS feature.

## Before later frontend and backend phases

Approve Phase 1 before continuing to the remaining Buyer screens. Resolve the relevant approval items in [DECISIONS.md](docs/DECISIONS.md) before backend or regulated-service implementation, then continue with vertical slices, tests, and operational recovery paths.
