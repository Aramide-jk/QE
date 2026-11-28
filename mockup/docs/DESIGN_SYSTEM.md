# QuickErrand mockup design system and component contract

This extends the proposed vocabulary in `docs/design/design-system.md`: semantic colors, 4 px spacing steps, `display/heading1–3/body/bodySmall/label/caption` typography, shared shape/elevation, and role-specific shells. The existing document leaves exact typeface, ramp, radii and breakpoints open; values below are **mockup-only proposals for review**, not a replacement production brand specification. Implement with plain CSS custom properties and reusable classes in the vanilla prototype. All provider data, prices, qualifications, approvals, and transactions must carry a visible **Demo data** indication. This is a component **target contract**, not a claim that each component is complete. See [SCREEN_INVENTORY.md](SCREEN_INVENTORY.md) for actual partial/planned status.

The current implementation is a single `css/style.css` and `js/app.js`/`js/data.js` prototype with internal view state. It has a transient `index.html` splash, mobile buyer/runner bottom navigation, desktop buyer top navigation, and vendor/admin sidebars. A live product subtotal, two-cylinder gas input/summary, offline banner/action block, reschedule and reasoned reassignment dialogs, Admin Pricing form, and payout status controls are now coded. Their rendered and keyboard behavior remains unverified in this documentation pass. Focus trapping is coded; focus return and several specialized failure/permission dialogs still need verification or implementation. The exact token/component values below remain design guidance until rendered behavior is checked.

The buyer home has since been visually matched to the supplied desktop reference. It uses a green greeting hero, six colored service rows, three photo-led vendor cards, an errand callout, sample runner profiles, and recent activity cards. Search lives in the top navigation only and reflows beneath the brand on narrow screens. Its five new raster assets are original generated fiction stored in `mockup/assets/`; service icons remain code-native SVG. Home layout and navigation were browser-checked at 390 px and 1450 px widths with no horizontal overflow. This does not validate the other incomplete flows in the screen inventory.

## Tokens

| Token | Mockup value | Use |
|---|---|---|
| `--color-action` | `#008236` | Primary action, selected navigation |
| `--color-action-hover` | `#006B2B` | Hover/pressed action; verify contrast in browser |
| `--color-accent` | `#43A047` | Secondary green accent, never sole status cue |
| `--color-accent-soft` | `#C8E6C9` | Calm highlights, selected filter background |
| `--color-canvas` | `#F5F5F5` | Page background |
| `--color-surface`, `--color-surface-raised` | `#FFFFFF` | Cards/dialogs/sheets |
| `--color-text` | `#1E2939` | Primary copy |
| `--color-text-muted` | `#475467` | Secondary copy; confirm AA contrast |
| `--color-border` | `#E5E7EB` | Dividers and field borders |
| `--color-on-action` | `#FFFFFF` | Primary button text |
| `--color-success`, `--color-success-bg` | `#087443`, `#EAF7EF` | Verified completion, with text/icon label |
| `--color-warning`, `--color-warning-bg` | `#9A4D00`, `#FFF4DE` | Pending/expiry/risk, with text/icon label |
| `--color-danger`, `--color-danger-bg` | `#B42318`, `#FEECEB` | Error/destructive, with text/icon label |
| `--color-info`, `--color-info-bg` | `#175CD3`, `#EAF2FF` | Informational notice |
| `--color-focus` | `#155EEF` | Visible 2–3 px focus ring with offset |
| `--color-disabled`, `--color-disabled-bg` | `#667085`, `#F2F4F7` | Disabled controls with adjacent explanation |

Spacing follows existing `space.1=4`, `.2=8`, `.3=12`, `.4=16`, `.5=24`, `.6=32`, `.7=48`, `.8=64` px, mapped to `--space-1` … `--space-8`. Use 16 px mobile page gutters, 24 px tablet, 32 px desktop; card interiors use 16 or 24 px; form rows use 16 px. Exceptions must be purposeful (e.g. 1 px borders or safe-area offsets).

Typeface: system sans stack `system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif` to avoid an external dependency. Proposed ramp: `display` 36/44/700; `heading1` 30/38/700; `heading2` 24/32/700; `heading3` 20/28/650; `body` 16/24/400; `bodySmall` 14/20/400; `label` 14/20/600; `caption` 12/18/500 (CSS px/line-height/weight). Mobile display may step to 30/38. Do not use 12 px for essential financial or form content. Use tabular numerals for amounts, expiry, timelines and IDs. Show `₦` and locale-formatted numbers; retain exact accepted quote values.

Proposed shapes: `--radius-sm: 8px`, `--radius-md: 12px`, `--radius-lg: 20px`, `--radius-pill: 999px`; control radius 10 px. Use a subtle card shadow `0 2px 12px rgb(16 24 40 / .06)` and modal shadow `0 16px 48px rgb(16 24 40 / .18)`; prefer border and whitespace to elevation. Controls and touch targets are at least 44×44 px. Motion is 120–180 ms for feedback, with `prefers-reduced-motion: reduce` removing nonessential transitions. No forced wait for the splash or payment simulation.

Content max widths: buyer reading/form 720 px, buyer listing 1200 px, vendor/admin workspace 1440 px. Breakpoints are content-fit proposals: narrow `<640px`, medium `640–1023px`, wide `≥1024px`. At narrow widths, buyer/runner use labeled 5-item bottom bars and sticky primary actions above safe-area/bottom nav; vendor/admin use a labeled menu plus visible top-priority action, never icon-only. At medium widths, cards become 2–3 columns and dashboards can use a compact side rail. At wide widths, buyer uses top navigation; runner/vendor/admin use left sidebar plus content/detail columns. Tables reflow to labeled record cards on narrow widths; no horizontal overflow for a primary task.

## Shared component contracts

| Component | Structure and input | States and interaction |
|---|---|---|
| `AppShell/RoleNavigation` | Role, active route, zone/store identity, navigation items, notifications, account menu | Active destination uses `aria-current`; denied/expired role goes to access explanation; mobile bar respects safe area; role switch never grants permissions. |
| `ServiceCard` | Name, one-line purpose, availability, icon/illustration, destination | Food & Drinks; Groceries & Shops; Send Package; Custom Errand; Cooking Gas Refill; Laundry & Dry Cleaning in that order. Unavailable gas is non-orderable with gate reason; Laundry says Coming Soon and review preview is separate. |
| `VendorCard/ProductCard/RunnerCard` | Identity, relevant status, location/fee or price, key qualifiers, action | Closed/busy/out-of-stock/runner-ineligible never appear selectable; disabled reason readable. Runner card hides private contact until assigned. |
| `Button/IconButton` | Primary, secondary, quiet, danger; label and optional icon | Pending changes label to progress and blocks duplicate submission; disabled has reason; focus visible; icon-only buttons have accessible name. Destructive action opens consequence confirmation. |
| `TextField/Select/Radio/Checkbox` | Persistent label, hint, required marker, value, error ID | `aria-describedby` joins hint/error; invalid is not color-only; preserve safe input on failure. Use radio for exclusive runner mode/time choice, checkbox for allowed-content acknowledgment. |
| `LocationPicker/TimeWindowPicker` | Saved/manual address, current zone, ASAP or available date/window, timezone | Geolocation permission rationale/denied fallback; invalid/out-of-zone; stale window requires reselect; scheduling never promises exact time. |
| `PriceBreakdown` | Immutable mock quote version/expiry, goods/refill/task amount, delivery/round-trip, platform/other fees, zero-default optional tip, total | Changed/expired quote blocks payment until explicit approval; never imply client-calculated amount is authoritative. Pickup omits runner/delivery fee. |
| `RunnerPreference` | Automatic, Choose My Runner, Post to Available Runners; eligible runner cards | Only supported modes; preferred decline asks before fallback; first open winner; no bids/counteroffers; pending/expired/no-runner recovery. |
| `ProductOptionsSheet` | Product heading/price, required options, add-ons, quantity, instructions, subtotal, add action | Mobile bottom sheet/desktop dialog; required option validation; live subtotal; close restores origin; focus trapped while open and returned on close. |
| `CartLine/QuoteCard` | Item/options/unit/quantity/current price; structured quote issuer/expiry/terms | Edit/remove; vendor mismatch blocks cross-vendor cart; expired or revised quote disables acceptance and offers requote. Chat message alone never alters price. |
| `StatusBadge/Notice/Timeline` | Text, icon, tone, timestamp, next action | Service-specific milestones; separate vendor/payment/runner/custody state; stale/pending/retryable/terminal states; status announced to assistive tech. |
| `OrderDetail/ProofPanel` | Parties, fee, timeline, assigned-only contact, pickup/delivery or custody proof | PIN/exception route; collection and delivery proofs distinct; failure never silently completes; support action visible. |
| `WalletSummary/TransactionRow` | Buyer refund/payment or runner earnings/tip/payout type, date, reference, amount, status, detail route | Buyer credits gated separately; pending != completed, earnings != bank deposit; failed/reversed state and next action; no mixed balance label. |
| `MessageThread/InquiryComposer` | Participant role, linked order/store, messages, draft, send | Failed send retains draft; guest auth gate; structured quote is separate from conversational text. |
| `Dialog/BottomSheet/Toast` | Heading, context, actions, close | Escape/close/backdrop where safe, focus trap/return, `aria-modal`; confirmation states exact consequence; toasts are supplementary to persistent result. |
| `StatePanel` | Loading, empty, offline, retryable error, terminal error, permission denied | Specific explanation and route to retry/browse/apply/switch/support; never render blank shell or report uncertain financial action as success. |

## Service and role-specific composition

Food detail composes vendor header + menu categories + product cards + `ProductOptionsSheet`; checkout composes cart + `TimeWindowPicker` + `RunnerPreference` (delivery only) + `PriceBreakdown`. Grocery adds unit/size controls and `InquiryComposer/QuoteCard`. Package has address/contact steps, allowed-content confirmation and PIN proof. Custom Errand starts with safe category and eligibility review; the fee is fixed by the mock engine. Gas has station header, repeating cylinder rows, qualified fulfillment selector, measured kg/receipt and chain-of-custody timeline; every preview surface says it is gated illustrative work. Laundry has condition inventory and two-leg collection/return timeline behind Coming Soon preview.

Runner dashboard composes availability, offers, active job, earnings snapshot and gas eligibility. Vendor dashboard composes store status, decision queue, service-specific catalog/inquiry tools and settlement list. Admin console composes exception queue, table/detail inspector, effect-preview confirmation, finance reconciliation and audit. Vendor/admin record lists are resource-scoped and sensitive controls absent or explicitly denied when the simulated role lacks access.

## Accessibility, content, and verification contract

Use semantic `header/nav/main/section/form/dialog` landmarks and one page-level heading. Every actionable item works by keyboard; custom dialog/sheet opens to its heading or first meaningful control, traps focus, closes with Escape unless a critical pending action requires waiting, and returns focus to opener. Provide visible focus, persistent labels, inline errors linked to controls, and a validation summary for long forms. Use `aria-live` sparingly for status changes and never rely on color or icons alone. Aim for WCAG 2.2 AA contrast; palette values above require visual/contrast verification in the actual rendered mockup. Respect zoom, reduced motion and non-map address entry. Avoid unexplained jargon: say “payment being confirmed,” “runner has accepted provisionally,” or “refund processing” as appropriate.

An implemented component is review-ready only when it works at small phone, standard phone, tablet and desktop widths; has loading, empty, validation, pending, success, error, offline/stale and permission/unavailable states as applicable; supports keyboard/focus behavior; and links to a useful recovery or return route. Review scenarios A–E must mutate one shared demo record set consistently across Buyer, Runner, Vendor and Admin. The inventory remains the completion source of truth and must be updated from **planned** only after actual browser evidence.
