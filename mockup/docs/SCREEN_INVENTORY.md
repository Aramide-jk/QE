# QuickErrand mockup screen inventory

Audited against `js/app.js`, `js/data.js`, `index.html`, and parent-reported browser smoke checks on 22 October 2026. Late changes listed below were inspected statically but have not been independently browser-tested here. The prototype navigates through in-memory `state.view` values, not URL routes. A transient splash exists in `index.html` before deferred JavaScript renders; it has no fixed delay. The “View” column uses actual internal names or `—` where no separate view exists. Dynamic records use `ui.currentOrder` and `ui.selectedVendor`.

Status key: **complete** = the full row, including important failure variants, was exercised; **partial** = some working surface exists but required behavior is missing or unverified; **planned** = no meaningful implementation. Parent smoke checks support only the specific paths identified below. Code presence alone is not runtime proof. No row yet meets the complete threshold. All people, payments and approvals shown are fictional.

## Global entry and shared surfaces

| ID | Role / view | Required surface | Current coverage and gap | Status |
|---|---|---|---|---|
| G01 | All `index.html` splash | Brand initialization; first launch → welcome, returning → home, retry on failure | Transient splash and return path exist; failure/retry untested | partial |
| G02 | All `welcome` | One-time welcome, onboarding, guest/sign-in/create-account | Welcome/guest observed; no distinct onboarding steps or initialization failure | partial |
| G03 | All `login`, `signup` | Email and Google simulation, validation, draft return | Guest checkout auth return observed; no pending/error auth states | partial |
| G04 | All `forgot`, `reset`, `verify` | Recovery/verification, expired/resend/failure | Basic forms exist; expired/resend/failure missing | partial |
| G05 | Buyer `profile` | Profile and campus/place setup, manual entry, permission fallback | Profile/campus selector exists; no dedicated setup, saved places or permission fallback | partial |
| G06 | All `—` | Session-expired and access-denied explanations | No dedicated views or simulated expiry | planned |
| G07 | All review bar | Four-role switch, scenarios A–E, state controls, Reset Demo Data | Controls/fixtures and new offline toggle exist; several scenario paths observed; reset/all branches untested | partial |
| G08 | All `notifications`, `messages`; modal/toast | Search, messages, help, location, offline and leave confirmation | Notifications/messages/issue modal/toast/search and offline banner exist; location/leave recovery absent | partial |

## Buyer shared experience

Buyer navigation is Home | Orders | Wallet | Messages | Profile. CSS renders a mobile bottom bar and desktop top bar.

| ID | View | Required surface | Current coverage and gap | Status |
|---|---|---|---|---|
| B01 | `home` | Greeting/zone, six services, vendors/products/recent, quick actions | Mobile/desktop home observed; global offline banner added, but featured/recent and zone-unavailable states incomplete | partial |
| B02 | `home` → `food`/`grocery` | Universal search, service/category filters | Home search routes to Food; listing search/filter exists; no cross-service results | partial |
| B03 | `cart` | Single-vendor cart, edits, quantity, checkout | Restaurant cart observed; empty/vendor replacement coded; checkout stock revalidation absent | partial |
| B04 | `cart-options`, `checkout` | Fulfillment/place/window/runner mode/itemized quote/tip/payment choice | Restaurant review and guest auth observed; no payment method or expiring quote/window revalidation | partial |
| B05 | `order-detail` | Authorization → provisional acceptance → capture; fail/cancel/retry | Auth and runner acceptance/capture observed; capture uncertainty/release absent | partial |
| B06 | `orders` | Active/completed/cancelled/scheduled tabs and filters | Active/past lists and empty states; no dedicated tabs/filters or offline state | partial |
| B07 | `order-detail` | Service timeline, parties, proof, cancel/refund/issue/rate/tip | Restaurant/gas progress observed; schedule revalidation now opens reschedule dialog; other recovery branches incomplete | partial |
| B08 | `wallet` | Refund/payment history, destination, pending/completed/failed, gated credits | Pending original-method refund observed; completed action coded; no failed/reversed/detail view | partial |
| B09 | `messages` | Inquiry/support threads and private context | Grocery inquiry/quote observed; no conversational reply/retry or detailed thread | partial |
| B10 | `profile` | Account/places/preferences/help/role switch | Buyer→runner switch coded; place/preferences/permission controls incomplete | partial |
| B11 | Shared modal/actions | Price/schedule/runner/cancel/refund/issue/tip overlays | Product/quote/revision/issue/tip/PIN plus reschedule/reassignment dialogs; cancel uses native confirm; other overlays absent | partial |

## Food & Drinks and Groceries & Shops

| ID | Role / view | Required surface | Current coverage and gap | Status |
|---|---|---|---|---|
| F01 | Buyer `food` | Directory, search/filter, closed/busy/paused/empty | Directory/search/filter with busy/closed fixtures; paused/error simulation absent | partial |
| F02 | Buyer `store` | Identity/menu/categories/availability/fulfillment | Store/menu and stock status; hours/capacity detail limited | partial |
| F03 | Buyer product modal | Required variant, add-ons, quantity, instructions, live total, add | Customization/add observed; live variant/add-on/quantity subtotal now updates in code; keyboard/failure variants unverified | partial |
| F04 | Buyer `order-detail` | Vendor accept/reject/revise, buyer approval, payment/prep/pickup | Acceptance/payment observed; reject/revise coded; expiry and full pickup path unverified | partial |
| F05 | Buyer `grocery` | Shop listing, search/filter, states | Listing/search/filter/empty coded; global offline banner exists, but listing-specific error recovery absent | partial |
| F06 | Buyer `store` | Catalog, unit/size/quantity, stock/substitution | Products/cart/out-of-stock fixture; unit/size/substitution controls absent | partial |
| F07 | Buyer `ask-store`, `messages` | Unlisted inquiry and vendor communication | Inquiry observed; no thread reply, send failure or pending state | partial |
| F08 | Buyer `messages`, `cart` | Structured expiring quote, explicit accept/add | Vendor quote and buyer acceptance observed; expiry check coded; revision/checkout revalidation absent | partial |
| F09 | Buyer `order-detail` | Grocery revisions, fulfillment, receipt/proof | Generic timeline/change action; partial stock/substitution proof absent | partial |

## Send Package, Custom Errand and matching

| ID | Role / view | Required surface | Current coverage and gap | Status |
|---|---|---|---|---|
| P01 | Buyer `package` | Landing, restrictions and start | Form/allowed-content check; no separate landing or detailed policy | partial |
| P02 | Buyer `package` | Pickup/drop-off, contact, size/content, timing | Required fields/native validation; address policy/oversize review/draft restore absent | partial |
| P03 | Buyer `checkout` | Route fee, matching, payment/runner acceptance | Shared path coded; no-runner action; offer expiry/race handling incomplete | partial |
| P04 | Buyer `order-detail`, Runner `runner-job` | Pickup/transit/PIN/rating/tip and failure recovery | PIN path coded; package end-to-end not smoked; return/failure branches incomplete | partial |
| E01 | Buyer `errand` | Safe category, exclusions and start | Controlled category form/safety copy; no separate landing/review queue | partial |
| E02 | Buyer `errand` | Title/detail/attachment/stops/places/window/review | Form/keyword block; multiple stops and human-review state absent | partial |
| E03 | Buyer `checkout` | Fixed fee, runner choice, no prefinance | Standard fee/no bidding; vendor purchase quote integration absent | partial |
| E04 | Buyer `order-detail`, Runner `jobs` | Scheduled acceptance, progress/proof, recovery | Scheduled errand/open acceptance observed; failed revalidation → new-window dialog now coded; scope-change/proof recovery incomplete | partial |
| D01 | Buyer `cart-options`, `package`, `errand` | Automatic/preferred/open eligible matching | Three controls exist; fallback/open race/expiry partly represented | partial |

## Cooking Gas Refill and Laundry & Dry Cleaning

Gas is compliance-gated and illustrative. Laundry is Coming Soon outside explicit review preview.

| ID | Role / view | Required surface | Current coverage and gap | Status |
|---|---|---|---|---|
| S01 | Buyer `gas` | Gated state or station list/rate/contact | Gate/preview and one station selector; no separate list/contact or closed state | partial |
| S02 | Buyer `gas` | Station profile and qualified fulfillment | Method/rate fixture; no distinct provider detail/contact | partial |
| S03 | Buyer `gas` | Multiple cylinder-specific capacity/type/ID/kg, place/window | One or two distinct cylinder ID/capacity/kg rows and per-cylinder checkout summary now coded; type/condition and separate return address absent | partial |
| S04 | Buyer `checkout`, `order-detail` | Provider confirmation, quote, approval/payment, price change | Confirmation/payment observed; actual-weight change approval/refund absent | partial |
| S05 | Buyer `order-detail`, Vendor `orders` | Collection → inspection → receipt → return → PIN | Station-managed full path observed; failed collection/delay/custody and measured receipt detail incomplete | partial |
| L01 | Buyer `laundry` | Coming Soon and future provider preview/list | Gate and preview form; no provider listing | partial |
| L02 | Buyer `laundry` | Services/garments/condition/pickup+return windows | Service/count/notes form; no item condition or return window | partial |
| L03 | Buyer `order-detail` | Quote/payment, sealed collection, cleaning, separate return proof | Generic preview order; distinct custody legs/return runner absent | partial |

## Runner workspace

Runner navigation is Dashboard | Jobs | Wallet | Messages | Profile.

| ID | View | Required surface | Current coverage and gap | Status |
|---|---|---|---|---|
| R01 | `profile` | Application, identity/transport/payout review, pending/rejected/resubmit | Approval status/toggle only; application forms absent | planned |
| R02 | `dashboard` | Availability, offers, active job, earnings | Dashboard/online toggle; location sharing/permission and suspension absent | partial |
| R03 | `jobs` | Automatic/preferred/open; ASAP/scheduled/active/history | Offer/active/history and acceptance observed; no time tabs or real expiry/race | partial |
| R04 | `runner-job` | Earnings/accept/decline, assigned-only detail/proof | Acceptance/assigned job coded; provisional state synchronous with capture, no capture-fail release | partial |
| R05 | `runner-job` | Pickup/progress/PIN, failed delivery/incident | Progress/PIN coded; failure/return branches incomplete | partial |
| R06 | `wallet` | Pending/available earnings, tips, payout/status/history | Pending/available split and Processing/Completed/Failed payout demo coded; no reversal or detailed bank transaction view; late states untested | partial |
| R07 | `messages`, `profile` | Private thread, role switch, availability/incident | Shared messages/profile/issue action; no runner-specific private thread/access denial | partial |
| R08 | `profile` | Gas not eligible/pending/approved/suspended/expired | Interest/approved toggle/offer filter; suspended/expired states absent | partial |

## Vendor workspace

Vendor navigation is Overview | Orders | Catalog | Inquiries | Availability | Earnings | Settings.

| ID | View | Required surface | Current coverage and gap | Status |
|---|---|---|---|---|
| V01 | `settings` | Registration/verification/pending/rejected/resubmit | Approval label only; application/verification absent | planned |
| V02 | `overview` | Decision queue, capacity, sales, notices | Dashboard/empty queue; scoped permission/loading/error absent | partial |
| V03 | `orders` | Accept/reject/revise/prep/ready/handover | Restaurant acceptance and gas custody observed; timeout/proof/permission incomplete | partial |
| V04 | `catalog` | Product/category/unit/variant/price/availability editing | Read-only catalog; Edit button explains unavailable; create/edit absent | partial |
| V05 | `inquiries`, quote modal | Structured quote/expiry/history/buyer approval | Grocery quote observed; revision/decline/history/error incomplete | partial |
| V06 | `availability` | Open/Busy/Paused, hours/capacity | Status now persists per vendor workspace and affects its product cards; hours static, capacity/slots absent | partial |
| V07 | `earnings` | Sales/settlement/refund/dispute | Summary/pending reconciliation; detail/actions absent | partial |
| V08 | `settings` | Business/staff/notifications/permissions | Summary only; management absent | partial |
| V09 | `catalog`, `orders` gas workspace | Rate, inspection/receipt, qualified team/custody | Station collection/refill/return/PIN observed; rate/team management and recovery incomplete | partial |
| V10 | `catalog`, `orders` laundry workspace | Future menu/intake/cleaning/return | Preview copy only; separate custody management absent | partial |

## Super Admin / operations

Actual navigation: Overview | Orders | People | Services | Pricing | Finance | Support | Audit. Settings has no separate view.

| ID | View | Required surface | Current coverage and gap | Status |
|---|---|---|---|---|
| A01 | `overview` | KPIs, exceptions and approval queue | Dashboard/metrics; no dedicated queue/loading/error | partial |
| A02 | `orders`, `order-detail` | Detail/dispatch/reassignment with reason | Reason dialog and pre-pickup custody guard now coded with audit entry; permission/effect review and runtime check remain | partial |
| A03 | `people` | Buyer/runner/vendor review, gas qualification | Demo approval toggles; no evidence/rejection/permission control | partial |
| A04 | `services` | Service/zone gate evidence | Gate copy/preview toggle; no evidence workflow or zone edit | partial |
| A05 | `pricing` | Pricing/minimum earnings/schedule/timeout configuration | Demo form now edits delivery/package/errand/platform fees, runner minimum and vendor/runner timeouts for new quotes; no distance/scheduled controls or runtime check | partial |
| A06 | `finance` | Payment/refund/payout/settlement/reconciliation | Refund pending shared state and demo payout settlement/failure actions coded; no full records/reconciliation | partial |
| A07 | `support` | Tickets/complaints/safety/disputes | Issue list; triage/resolution absent | partial |
| A08 | `audit` | Audit, admin users/permissions/settings | Local audit events; admin management/settings absent | partial |

## Review scenario evidence and remaining checks

| Scenario | Parent-reported browser result | Remaining |
|---|---|---|
| A — Restaurant Order | Customize → cart → guest login → vendor accept → authorize → runner accept | Preparation, delivery PIN, tip and failure branches not fully exercised |
| B — Grocery Custom Quote | Inquiry → vendor structured quote → buyer accepts into cart | Expiry/revision, checkout revalidation and fulfillment unexercised |
| C — Custom Errand | Scheduled request → open runner acceptance | Revalidation/reschedule coded later, but unexercised; proof/completion unexercised |
| D — Gas Refill | Station-managed payment → collection → refill → return → PIN | Two-cylinder input/summary coded later, but unexercised; separate partner/failure paths remain |
| E — Refund & Wallet | Eligible cancellation → refund processing in Buyer Wallet | Settled/failed refund and transaction detail absent/unexercised |

Before changing any row to complete, exercise its full flow, relevant failure states, keyboard/focus, mobile/tablet/desktop layout, recovery/return path and shared-state consistency. No row is complete solely because it renders.
