# QuickErrand Design System and Role-Based UX

**Status:** Proposed design contract; not an implemented UI or approved brand specification. This document describes reusable presentation patterns for the agreed product scope. Decisions marked **Open** require product/design approval.

Related: [MVP scope](../product/mvp-scope.md) · [User flows](../product/user-flows.md) · [Architecture baseline](../architecture/architecture-baseline.md) · [Development roadmap](../operations/roadmap.md)

## Design goals

- Make the six student-facing services recognizable and distinct while sharing navigation, account, pricing, tracking, messaging, and support patterns.
- Optimize for mobile-first campus use, intermittent connectivity, quick scanning, and clear next actions.
- Give buyers, runners, vendors, and operations interfaces appropriate to their work; do not make role differences depend on hidden UI alone. The API remains responsible for authorization.
- Explain fees, service windows, confirmations, assignment, custody, and refund progress before users commit.
- Extend a single token/component vocabulary rather than creating service-specific visual systems.

This is a proposed QuickErrand system, **not a copy of Prechop's brand, assets, code, or exact styling**. Final logo, brand colors, illustration style, and typeface are **Open** pending brand review and contrast testing.

## Roles, navigation, and responsive shell

### Buyer

Primary navigation: **Home | Orders | Wallet | Messages | Profile**. On narrow screens use a fixed bottom navigation with text labels and icons; account for safe-area insets and keep content/action bars above it. On larger screens use a compact top navigation or left rail, selected consistently across buyer pages. Avoid icon-only navigation.

Home starts with the active campus/zone context, service availability, and service cards. Orders exposes active and past requests with clear status and service type. Wallet separates refunds/approved buyer credits from runner funds (see Wallet). Messages groups vendor inquiries and support conversations with participant and order context. Profile contains personal details, saved locations, preferences, safety/help, and role access.

### Runner

Primary navigation: **Dashboard | Jobs | Wallet | Messages | Profile**. Use the same mobile bottom-navigation and desktop-shell rules. Dashboard summarizes availability, active job, new eligible work, and a concise earnings snapshot. Jobs separates offers, active work, and history. Location/availability controls must explain when presence is shared and provide a clear stop control. Only eligible services/jobs appear; gas qualification is a separate reviewed capability, not implied by ordinary runner approval.

### Vendor

Provide a responsive vendor workspace with a persistent store identity/status header and navigation for **Overview, Orders, Catalog, Inquiries, Availability, Earnings, Settings**. On mobile, use a compact menu and prioritize order actions; do not place accept/reject or quote decisions behind a non-obvious overflow. Each action shows the order, deadline, proposed change, and resulting buyer-visible terms. Vendor staff see only stores and orders authorized to them.

### Operations / administration

Use a desktop-first operations console with navigation for **Queue, Orders/Tasks, People & Providers, Services & Zones, Finance, Support/Disputes, Audit**. Make role/permission context visible, require reason and confirmation for sensitive overrides, and show a preview of the effect before committing. Provide a usable narrow-screen read/triage experience, but defer high-impact configuration to a wide layout if safe editing cannot be supported on mobile.

### Guest browse, onboarding, and role access

Guests may browse available services and public vendor/provider catalogs; require authentication before creating a request, sending a private inquiry, or viewing private order data. Preserve a browsed service/store/cart context across sign-in where it is still valid, and clearly flag stale price or availability requiring refresh. Do not silently submit an order after authentication.

Buyer onboarding collects only needed profile/location data and explains campus-zone limits before checkout. Runner onboarding is an application and approval flow; service-specific qualifications (especially gas) have explicit review status. Vendor onboarding remains approval-gated. If one person holds buyer and runner access, provide an explicit role switch in Profile/account menu; switching changes the workspace and navigation without creating another identity. Preserve drafts, warn before leaving a consequential form, and never imply that role switching grants approval.

## Service discovery and availability

Render service cards in this order unless product analytics or research recommends otherwise: **Food & Drinks, Groceries & Shops, Send Package, Custom Errand, Cooking Gas Refill, Laundry & Dry Cleaning**. Cards show a plain-language purpose, availability in the current zone, and the next step. Availability comes from server policy/configuration, not hard-coded client assumptions.

- **Food & Drinks — MVP:** open storefront/menu; cards and item details expose variants/add-ons, availability, preparation estimate where known, and pickup/delivery choices.
- **Groceries & Shops — MVP:** store/product discovery with units and quantities; “Ask Store” is visibly an inquiry/quote flow, not an order or guaranteed stock. A quote shows item, unit, price, expiry, and approval action.
- **Send Package — MVP:** separate pickup and recipient/drop-off locations, package constraints, allowed-contents confirmation, timing, matching preference, and handover/proof expectations.
- **Custom Errand — MVP:** defined safe category first, then relevant task details/locations. Explain that eligibility review may be needed; unsupported tasks cannot proceed to payment/dispatch.
- **Cooking Gas Refill — intended MVP, hard activation gate:** show as available only in approved zones after compliance, provider, safety, insurance, and operations gates pass. Otherwise use a non-interactive “Coming soon in your area” card; do not collect a request or imply runner qualification. If enabled, use a dedicated provider/cylinder/quantity-confirmation flow, not the generic errand form.
- **Laundry & Dry Cleaning — later:** mark “Coming later” or omit according to launch communication policy. Do not present an actionable booking until its provider, custody, collection, cleaning, and return flow is ready.

**Open:** final service order, iconography/illustrations, whether unavailable services are shown or hidden, and exact copy for gated/coming-soon cards.

## Shared visual language and Tailwind convention

Use **Tailwind CSS** as the approved web styling convention, backed by semantic CSS custom properties and theme tokens. Native runner UI should consume the same semantic design decisions through its platform-appropriate theme; do not force web CSS implementation onto React Native.

### Token contract

Use role-based tokens, never raw hex values scattered through components:

- **Color:** `color.canvas`, `color.surface`, `color.surfaceRaised`, `color.text`, `color.textMuted`, `color.border`, `color.action`, `color.actionHover`, `color.onAction`, `color.accent`, `color.success`, `color.warning`, `color.danger`, `color.info`, `color.focus`, and status-specific foreground/background pairs. Define light and dark themes only if both are product requirements; dark mode is **Open**.
- **Spacing:** base 4px scale: `space.1=4`, `.2=8`, `.3=12`, `.4=16`, `.5=24`, `.6=32`, `.7=48`, `.8=64` CSS px. Prefer these named steps; exceptions require layout rationale.
- **Typography:** a readable sans-serif family with robust system fallback; define tokens for `display`, `heading1..3`, `body`, `bodySmall`, `label`, and `caption`, each with size, line-height, and weight. Use tabular numerals for prices, fees, quantities, and timestamps. Final typeface and exact ramp are **Open** pending brand/accessibility checks.
- **Shape/elevation:** tokens for small/medium/large radius, control radius, card shadow, overlay shadow. Favor borders and spacing over excessive elevation.
- **Layout/motion:** shared content max-widths, breakpoints based on content fit, minimum touch target 44x44 CSS px, and reduced-motion-aware transitions. Avoid animation that delays confirmation or hides state changes.

Components consume semantic tokens through Tailwind utilities and CSS variables. Prefer named component variants (`tone`, `size`, `appearance`) over arbitrary caller-provided classes for product UI. Keep business rules and data fetching outside visual primitives. Keep global CSS limited to Tailwind imports, tokens, reset, typography defaults, and documented accessibility utilities. Do not use gradient utilities or CSS gradients; QuickErrand production UI surfaces use solid colours.

**Open:** exact brand palette, typeface, dark mode, breakpoint values, icon library, and whether the runner app uses a shared token package. These should be decided before detailed screen implementation.

## Component contracts

These are behavioral contracts, not component code:

- **AppShell / RoleNavigation:** accepts authorized role/workspace and selected destination; shows active item, accessible labels, safe-area spacing, and role switch. Unknown/expired role state falls back to an access explanation, never a blank shell.
- **ServiceCard:** service identity, availability state, concise description, and action. Disabled states are non-interactive and explain why/when availability may change.
- **PriceBreakdown:** server quote version/expiry, currency, line items (goods/task, delivery, platform/tax where applicable, tip), total, and any amount held/authorized. Never calculate authoritative totals in the component. Expiry/changed quote requires explicit refresh/approval.
- **TimeWindowPicker:** ASAP or date/window selection within server-provided availability; show timezone and the fact that a window is not an exact-time guarantee. Reject unavailable/stale windows with recovery choices.
- **RunnerPreference:** automatic, preferred (eligible runner selection), or open request only where supported. Explain preferred fallback and open-request assignment; prevent selection of ineligible runners.
- **InquiryComposer / QuoteCard:** messages are not binding price changes. A structured quote displays issuer, item/quantity, total/expiry, and explicit accept/decline; expired quotes cannot be accepted.
- **OrderTimeline / JobStatus:** present service-specific milestones from authoritative order, payment, dispatch, and fulfillment state; show last-updated/retry guidance if stale. Do not flatten internal states into misleading “confirmed” language.
- **ProofOfHandover:** capture only required proof; distinguish pickup from recipient delivery, explain privacy, support PIN/exception path, and acknowledge success only after server confirmation.
- **WalletSummary / TransactionList:** buyer and runner variants use separate labels/data contracts, never a shared fungible “balance” abstraction. Transactions show status, date, amount, reference, and detail/recovery action.
- **MessageThread:** participant identity/role and linked request; send errors preserve draft and retry without duplicating a message.
- **StatusNotice / InlineFieldError / EmptyState / OfflineBanner / PermissionGate:** reusable accessible status and recovery patterns, with specific next action when possible.

All actions expose pending, disabled, success, and failure states. Disable only the action currently in flight; prevent duplicate financial/assignment submits with server idempotency as well as UI feedback. Destructive or financial decisions show exact consequence before confirmation.

## Service-specific screen patterns

| Service | Main sequence and distinct UI needs |
|---|---|
| Food & Drinks | Vendor directory → store/menu → item variants/add-ons → single-vendor cart → pickup/delivery and ASAP/window → vendor confirmation/revision → quote/payment → tracking/proof. Show vendor status, item option selections, cutoff/availability, and buyer approval for changes. |
| Groceries & Shops | Store → products/units/quantity → cart → Ask Store for unlisted item → structured expiring quote → explicit buyer acceptance → checkout → fulfillment. State substitution and variable-weight policies before checkout; do not imply quote acceptance is automatic. |
| Send Package | Pickup/drop-off → package category/size/contents → ASAP/window → calculated quote → runner preference → payment → pickup proof → recipient handoff/PIN or exception. Limit private recipient details until assignment where operationally feasible. |
| Custom Errand | Safe category → task details and locations → eligibility/review result → ASAP/window → calculated fee and runner earnings disclosure → runner preference → payment → progress/proof. Ineligible/review-pending tasks explain status and support route; no dispatch while blocked. |
| Cooking Gas Refill | Approved provider/station → cylinder and requested quantity → provider inspection/price/availability confirmation → explicit buyer quote approval/payment → qualified specialist assignment → collection/refill/return custody milestones → measured quantity/receipt and reconciliation. Do not launch any step unless zone/provider/runner eligibility gates are active. |
| Laundry & Dry Cleaning | Later-phase only: provider/services → item/condition inventory → collection window → provider intake/quote → cleaning status → return window/proof. Requires separate custody and damage/loss support contract before becoming actionable. |

## Wallet experience

One **Wallet** navigation destination may host two visually distinct experiences under an account that has buyer and runner access; role context must be explicit and balances must never be combined.

- **Buyer view:** refund history and status, destination, and provider settlement progress; show available QuickErrand credits only when the compliant credit model is enabled. Never turn refunds into credits by default. No top-ups, transfers, or withdrawals in the current scope.
- **Runner view:** pending earnings, available-for-payout earnings, completed payout history, tips, and payout status/actions. State that ledger earnings are an amount owed/available under policy and are not themselves a bank deposit. Failed/uncertain payouts remain visibly unresolved until verified.

Use distinct tabs/headers, explanatory copy, and transaction categories. Empty wallet is a useful zero-state, not an error. Credit usage must be hidden/disabled until legal and payment approval. This UX does not assert that QuickErrand holds customer funds; financial meaning and provider capability remain governed by the payments/ledger design.

## Required states across every flow

- **Loading:** preserve page structure with skeletons or progress labels; announce meaningful async status to assistive tech; avoid skeletons for sensitive monetary values if stale figures could mislead.
- **Empty:** explain what belongs here and offer an allowed next action (browse, apply, retry, or adjust filters); distinguish “nothing yet” from “none available now.”
- **Error:** state what failed in plain language, retain safe form/cart/message inputs, offer retry or support, and do not claim a payment, assignment, quote, or refund succeeded without confirmation.
- **Offline/poor connection:** visible offline/stale indicator; cache public/catalog read views only when safe; queue no financial, assignment, acceptance, or proof action as if successful. On reconnect, fetch authoritative state and ask confirmation if a quote/window changed.
- **Permission denied / unavailable:** explain missing approval, wrong role, out-of-zone service, or expired access; give an application/switch-role/support route where appropriate. Never reveal whether another user's private resource exists.
- **Expired/conflict:** for quote expiry, unavailable capacity, competing open-request acceptance, or changed vendor status, explain the conflict and offer refresh/requote/alternative; do not silently overwrite accepted terms.
- **Success:** confirm the persisted result and next milestone; include reference/support route for financial or custody transitions.

## Accessibility and content rules

- Meet WCAG 2.2 AA as the target: keyboard-operable web flows, visible focus, semantic headings/landmarks, labels and instructions, status/error announcements, contrast-tested text and controls, and no color-only status encoding.
- Maintain 44x44 CSS px minimum interactive targets on touch layouts; support zoom/reflow and avoid horizontal scrolling for primary tasks.
- Pair icons with labels in primary navigation and critical actions. Inputs have persistent labels, inline errors linked to fields, and accessible validation summaries for long forms.
- Use plain language and concise Nigerian English; display NGN and locale-aware amount/date formatting, but preserve exact quote values and explicit `Africa/Lagos` service-window context. Avoid promising exact arrival times.
- Respect reduced-motion preferences. Provide text alternatives for maps/location and a non-map way to confirm addresses.
- Ask for location/notification permissions contextually, explain purpose and effect, allow manual location entry, and keep a usable fallback when permission is denied.

## Acceptance checks for UI implementation

1. Buyer and runner nav labels/order match this contract on narrow and wide layouts; active page is announced, targets are at least 44px, and no fixed nav obscures content or primary actions.
2. A guest can browse service/provider listings but cannot create/view private requests; sign-in preserves a valid draft and revalidation is explicit before submission.
3. The six service cards accurately reflect server-provided availability; gas cannot be ordered when the compliance gate is off, and later Laundry cannot accidentally enter checkout.
4. Food customization, grocery quote acceptance, package handoff, custom-task review, and gated gas screens each show their service-specific required fields and blocked/error states.
5. Quote expiry/change, vendor rejection, no runner, preferred runner unavailable, open-request race loss, scheduled-window revalidation failure, offline submit, and payment uncertainty all have a non-misleading recovery state.
6. Buyer refund records and runner earnings/payouts remain distinct in navigation, labels, empty states, details, and accessible names; unapproved buyer credits are absent or clearly unavailable.
7. Vendor and operations layouts are resource-scoped; override confirmation captures consequence/reason and sensitive controls are absent for unauthorized roles.
8. Keyboard and screen-reader checks cover dialogs, menus, cart controls, quote decisions, status/timeline updates, field errors, wallet transactions, and proof capture. Contrast and reduced-motion checks pass for each theme supported.
9. Tailwind output renders deterministically across server render and hydration, semantic tokens are used consistently, and no component embeds authoritative pricing, permission, or workflow decisions.

