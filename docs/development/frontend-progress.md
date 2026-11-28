# Frontend Delivery Progress

**Status:** frontend-only implementation complete for the currently approved flows.  
**Updated:** 25 October 2026.

This document records the production `apps/web` frontend. It does not claim that
the corresponding marketplace, payments, dispatch, identity, location, wallet,
or operations capabilities are live. All data and actions remain simulated until
the NestJS/API, provider, compliance, and operating gates are approved.

## Phase 1 — foundation and buyer entry

Completed:

- Next.js App Router, strict TypeScript, Tailwind semantic tokens and supplied
  QuickErrand assets.
- Shared accessible Buyer shell, desktop header, mobile bottom navigation,
  reusable inputs, buttons, notices, pills, and tabs.
- Approved solid-color Welcome and Buyer Home experiences.
- Responsive layouts and no-gradient design rule.

## Phase 2 — Buyer frontend

Completed:

- Simulated account entry, Food and Grocery discovery, vendor storefronts,
  configurable catalog items, one-vendor cart and demo checkout.
- Send Package and safe Custom Errand request forms with ASAP/scheduled windows,
  matching preferences, safety acknowledgement and fee previews.
- Compliance-gated Gas and later-phase Laundry states.
- Orders, service timelines, cancellation/refund display, Buyer Wallet,
  conversations/structured quotes, saved places and profile preferences.
- Cross-feature mock state with immutable-looking order, payment and refund
  records. Buyer credits, real payments, and money movement remain unavailable.

## Phase 3 — Runner frontend

Completed:

- Dashboard, explicit availability toggle, offer list, provisional acceptance
  messaging, jobs, runner earnings/payout presentation, messages and profile.
- Runner wallet is distinct from Buyer Wallet.
- Gas eligibility remains explicitly separate from ordinary runner availability.

## Phase 4 — Vendor frontend

Completed:

- Overview, order response/preparation flow, compact catalog management,
  simulated structured inquiries/quotes, earnings and Business Settings.
- Availability includes an editable weekly-hours editor and Open/Busy/Paused
  status controls.
- Verification, bank settlement and specialist permissions are clearly shown as
  admin-controlled rather than vendor self-approval.

## Phase 5 — Operations/Admin frontend

Completed:

- Operations overview, guarded manual reassignment, people/provider review,
  service-zone and Gas safety gate, future pricing policy, finance,
  support/disputes and audit views.
- Sensitive operations are labelled simulated and preserve distinctions between
  authorization, capture, refund, payout, custody, qualifications and release
  gates.

## Phase 6 — integration readiness

Completed:

- Feature-based routes, typed route constants, shared presentation components
  and typed mock state/reducers keep UI code ready for HTTP adapters.
- UI does not implement NestJS, a database, real authentication, payments,
  payouts, maps, live location, or notifications.
- Mockup assets are copied into `apps/web/public` when needed; `mockup/` is not
  imported at runtime.

## Verification evidence

- `pnpm typecheck:web`: passed after Buyer, Runner, Vendor and Admin additions.
- `pnpm lint:web`: passed before the final integration pass; re-run in CI before
  merge.
- `pnpm test:web`: six suites / sixteen tests passed before final integration
  fixes. Subsequent local execution is blocked by a Windows sandbox ACL error
  reading an installed Babel runtime helper, not a test assertion failure. The
  corrected test source is present and should be rerun in CI or an unrestricted
  local shell.
- `pnpm build:web`: passed before the final role-workspace additions. Final
  production build should be run in CI/an unrestricted shell because the local
  sandbox intermittently denies access to installed Next.js compiled modules.
- HTTP smoke check against the local Next development server returned `200` for
  all Runner, Vendor and Admin routes on 25 October 2026.

## Backend handoff boundary

Before connecting these screens to NestJS, replace the demo providers/reducers
with authenticated, role- and resource-scoped API adapters. Keep authoritative
pricing, payment, refund, dispatch, provider eligibility, audit and settlement
rules on the server. Do not use the frontend mock state as a business-rules
implementation.
