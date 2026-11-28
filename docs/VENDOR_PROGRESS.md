# Vendor Dashboard Progress

## Scope

The Vendor Portal is a frontend-only, unified workspace for approved Food & Drinks, Grocery, Pharmacy & Wellness, Cooking Gas Refill and future Laundry providers. Send Package and Custom Errand are runner/dispatch services and are intentionally not vendor-store workspaces.

## Audit baseline

The existing frontend preview routes already used one shared workspace and seven routes: Overview, Orders, Catalog, Inquiries, Availability, Earnings and Settings. The prior implementation had active-business-scoped catalog, order, quote, hours, settings, staff and settlement mock state, but lacked a documented capability model, pharmacy workspace data, scoped notification state, consistent order detail lifecycle coverage and a fuller inbox/financial operations surface.

The approved `mockup/` source was inspected as a visual and interaction reference. It is not modified by this work.

## Shared foundation completed

- Typed vendor business capabilities and service workflows are centralized in `vendor-types.ts` and `vendor-state.ts`.
- Active business data remains isolated for orders, products, inquiries, settlements and notifications.
- Food, grocery, pharmacy, gas and laundry fixtures are represented through the same portal contract.
- Pharmacy restricted products remain hidden and compliance-controlled; no pharmacy approval is simulated.
- Gas ordinary-runner delivery remains disabled until an operations-controlled specialist arrangement exists.
- Vendor roles expose presentation permissions for Owner, Manager, Order Staff, Catalog Staff and Finance Staff. Backend enforcement remains required.
- Vendor document submissions remain pending review; frontend state never grants self-approval.

## Completed frontend workspace

- Overview now derives operational metrics, decision queues, catalog alerts, inquiries, availability and settlement indicators from active-business state.
- Orders support search, status filtering, detail views, activity timelines and service-safe vendor transitions. Delivery completion remains outside vendor control; vendors cannot assign runners.
- Catalog supports food variants/add-ons, grocery stock indicators, permitted pharmacy categories and regulated-item gates, plus gas refill pricing/cylinder fields.
- Inquiries provide a responsive conversation workspace, unread state, replies, structured quotes and escalation feedback.
- Availability supports status, hours, pauses and scheduling preferences, while permission and compliance guards protect mutation paths.
- Earnings provides overview, transactions, settlements, refund/adjustment and report states without claiming a bank transfer or allowing a vendor to fabricate a refund.
- Settings covers business profile, verification evidence, settlement requests, staff roles, notification preferences, service safeguards and security preferences.
- The shared portal includes an active-business switcher, role-aware navigation, notification centre and active-business data isolation.

## Frontend limitations and backend integration points

- All records and actions are simulated client-side; payment, settlement, approval, timeout, dispatch and permissions require server-side authorization and durable event processing.
- Vendor availability needs server-calculated timezone, capacity and exception enforcement before it drives buyer availability.
- Product/stock, pharmacy eligibility, gas provider compliance, audit records and staff permissions require backend validation.
- End-to-end visual checks still need completion at 320 px, 375 px, 430 px, tablet and desktop widths. A browser verification attempt was deliberately stopped by the user before interaction automation continued.

## Verification log

- `pnpm typecheck:web` passed after the shared contract update.
- `pnpm --filter @quickerrand/web exec eslint src/features/vendor` passed.
- `pnpm test:web` passed: 12 files and 63 tests.
- Focused vendor-state checks passed for business scoping, role restrictions, compliance-gated availability, buyer pickup completion and the rule that vendor staff cannot complete QuickErrand deliveries.
- `pnpm build:web` produced the optimized Next.js build; the generated route manifest contains all seven `/vendor/*` routes.
- The existing local development server returned HTTP 200 for `/vendor/overview`, `/vendor/orders` and `/vendor/settings`.

