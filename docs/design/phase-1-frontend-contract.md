# Phase 1 Frontend Design Contract

**Status:** implementation contract for the production Next.js frontend.  
**Scope:** `/welcome` and `/home` only. Authentication destinations and all other buyer routes may exist as safe placeholders, but their screens and workflows are outside Phase 1.  
**Precedence:** the latest approved implementation direction uses **Tailwind CSS**. It supersedes the older styled-components proposal in `design-system.md` for the web implementation. The approved mockup remains the visual and interaction reference, not a source-code template.

## Non-negotiable visual direction

- Calm, light, clean, minimal, premium, and recognizably QuickErrand.
- **No CSS gradients, gradient images, gradient masks, or gradient text.** Every UI surface uses a semantic solid color. Decorative shapes may use a single solid token with opacity, but must not reduce text contrast.
- Use the finalized logo files as supplied; do not redraw, recolor, crop, or rebuild the mark. Solid-color UI surfaces/backgrounds are still required.
- Favor borders and whitespace over elevation. Shadows are optional, subtle, and never the only boundary.
- Typography is deliberately light: most text uses weights 400–600; reserve 700 for small emphasis only.

## Semantic token contract

Define these tokens once in `globals.css`/Tailwind theme and consume semantic utilities or component variants. Do not scatter raw colors through feature components.

### Color

| Token | Value | Use |
|---|---:|---|
| `canvas` | `#F7F9F7` | application background |
| `surface` | `#FFFFFF` | cards, header, bottom navigation |
| `surface-subtle` | `#F1F6F2` | low-emphasis panels and skeletons |
| `surface-brand-soft` | `#EAF6EC` | selected navigation, soft calls to action |
| `surface-welcome` | `#D8F3E2` | Welcome page full viewport background |
| `brand` | `#008236` | primary actions, links, positive brand accents |
| `brand-hover` | `#006C2B` | hover/pressed primary action |
| `brand-hero` | `#16845A` | Buyer Home hero, solid only |
| `on-brand` | `#FFFFFF` | content on brand surfaces |
| `text` | `#1E2939` | primary text |
| `text-muted` | `#586576` | descriptions and metadata |
| `border` | `#E2E8E4` | default boundaries |
| `border-strong` | `#B9D4C0` | emphasized/interactive boundaries |
| `focus` | `#1459B6` | keyboard focus ring |
| `success` / `success-soft` | `#086C37` / `#EAF6EC` | success/open states |
| `warning` / `warning-soft` | `#875E09` / `#FFF6E4` | busy/scheduled states |
| `danger` / `danger-soft` | `#AA3038` / `#FFF0F0` | failure/unavailable states |
| `info` / `info-soft` | `#245B82` / `#EFF8FE` | neutral progress/information |

Status must always pair color with text and/or icon. Verify WCAG 2.2 AA contrast in the rendered state; tokens are not a substitute for contrast testing.

### Typography

Use `Inter` through `next/font/google` if available at build time, with `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif` fallback. Avoid runtime font requests. Use tabular numerals for ratings, prices, times, and counts.

| Role | Size / line-height | Weight |
|---|---|---:|
| Display | `40/48` desktop, `30/38` mobile | 600 |
| Page heading | `32/40` desktop, `26/34` mobile | 600 |
| Section heading | `22/30` desktop, `20/28` mobile | 600 |
| Card heading | `16/24` | 600 |
| Body | `16/24` | 400 |
| Body small | `14/21` | 400 |
| Label | `14/20` | 600 |
| Caption/eyebrow | `12/16` | 500–600 |

Headings use tight but readable tracking (`-0.015em` maximum). Do not use all caps except short eyebrows, which require visible letter spacing.

### Spacing, shape, elevation, motion

- Spacing scale: `4, 8, 12, 16, 24, 32, 48, 64px`.
- Radii: control `10px`, card `14px`, feature panel `16px`, pill `9999px`.
- Content width: `1320px`; standard page gutters `16px` mobile, `24px` tablet, `32px` desktop.
- Shadows: card `0 8px 24px rgb(25 63 43 / 0.06)`; overlay `0 20px 56px rgb(24 44 35 / 0.18)`. Use no shadow when a border is sufficient.
- Interactive targets are at least `44x44px`.
- Motion is 150–200ms and limited to opacity/color/transform. Honor `prefers-reduced-motion`; no motion may delay feedback.

## Responsive contract

Use mobile-first Tailwind breakpoints and test at the boundaries and representative widths.

| Name | Width | Contract |
|---|---:|---|
| Base | `<640px` | one-column content; buyer bottom navigation; compact hero; horizontal lists may scroll only where explicitly specified |
| `sm` | `>=640px` | larger gutters; two-column service cards where content fits |
| `md` | `>=768px` | tablet layouts; denser grids; bottom navigation remains acceptable through `md` |
| `lg` | `>=1024px` | desktop top navigation replaces bottom navigation; three-column service/vendor grids |
| `xl` | `>=1280px` | max-width composition and approved wide home proportions |

No primary task may require horizontal page scrolling. Fixed bottom navigation must include `env(safe-area-inset-bottom)` and page content must include equivalent clearance.

## Route and layout boundaries

- `/welcome`: public, full-viewport presentation without the authenticated buyer shell.
- `/home`: buyer/guest discovery within `BuyerShell`.
- Root `/` redirects deterministically to `/welcome` until an authentication/session policy is implemented.
- Future links use route constants. Out-of-scope destinations must be disabled with clear “Coming in a later phase” feedback or point to an intentional placeholder; never silently fail.
- Server components are the default. Add client boundaries only for search input, mobile menu, navigation state, or other actual interaction.

## Welcome page contract (`/welcome`)

### Structure

1. Full-viewport solid `surface-welcome` background.
2. Centered content column, maximum `640px`, with the supplied QuickErrand logo.
3. `h1`: “Welcome to QuickErrand”.
4. Subtitle: “Everything you need around campus, delivered.”
5. Supporting sentence: “Order from campus stores, send packages, request errands and earn money as a verified runner.”
6. Two compact benefits: Campus Stores (“Food, groceries and more”) and Verified Runners (“Pickup and delivery”).
7. Primary action: “Get Started”; secondary action: “Explore as Guest”.
8. Tertiary text action: “Already have an account? Log In”.

### Behavior

- `Explore as Guest` enters `/home`; guest discovery is allowed, but no private/order action is implied.
- Authentication actions may target Phase 2 routes/placeholders; preserve clear focus and do not fake successful sign-in.
- Mobile remains vertically centered where viewport height permits, but content must scroll on short screens.
- Logo has an accessible brand name when it is the only brand text; decorative benefit icons are hidden from assistive technology.
- The approved wave bitmap is **not** used because the latest requirement prohibits gradient surfaces; use the solid welcome token.

## Buyer Home contract (`/home`)

### Page order

1. Buyer header/navigation.
2. Compact hero.
3. Optional active-request notice (render only when supplied by the repository).
4. Services.
5. Nearby Vendors.
6. Compact Custom Errand callout.
7. Active Nearby Runners.
8. Recent Activities.

### Hero

- Solid `brand-hero`, 210–230px on desktop and approximately 154–176px on mobile.
- Left: eyebrow, time-aware greeting, current campus control. Greeting stays on one line where space permits.
- Right desktop/tablet: supplied student cutout and the small tagline “Your campus errands, made easy.” The image is decorative (`alt=""`) because adjacent copy supplies meaning.
- Mobile: preserve greeting and campus; reduce/crop the student without overlap. Hide the tagline first when space is constrained.
- Decorative background shapes, if retained, are single-color low-opacity pseudo-elements—not gradients.

### Home sections

- Services appear in product order: Food & Drinks, Groceries & Shops, Send Package, Custom Errand, Gas Refill, Laundry. Gas must be visibly gated/disabled unless activation is supplied; Laundry is non-actionable “Coming Soon”.
- Service cards include icon, name, concise purpose, availability and chevron only when actionable.
- Nearby Vendor cards include image, name, service type, rating, open/busy/closed text, ETA, fulfillment mode and minimum price where provided.
- Custom Errand callout has **no illustration**. Copy is “Post a custom errand and get it done fast.” with the restrained support line “Verified runners for safe tasks.” and a “Post New Errand” action.
- Runner cards include fictional portrait, name, explicit demo-verification label, rating, transport, coarse area/distance, and availability. Never imply these are live people or live positions.
- Recent Activity rows include thumbnail, title, source/service, status and timestamp. Empty activity is a compact `EmptyState`, not fabricated personal history.
- “See all” actions for out-of-scope pages are non-deceptive placeholders in Phase 1.

## Buyer navigation

Order is fixed: **Home, Orders, Wallet, Messages, Profile**.

### Desktop (`lg` and above)

- Sticky or static white top header: supplied full logo left, search in the middle, labeled navigation and account control right.
- Active destination uses `surface-brand-soft` plus brand-colored icon/text and `aria-current="page"`.
- Search has a persistent accessible label (visually hidden is acceptable), not placeholder-only naming.

### Mobile/tablet (below `lg`)

- Compact white header with supplied logo/icon and contextual controls only.
- Fixed five-item bottom navigation with icon **and text label**. Each target is at least 44px; selected destination has `aria-current="page"`.
- Reserve content padding for nav plus safe-area inset. Do not place primary actions beneath it.

## Reusable component inventory

Phase 1 components and required states:

- `Button`: primary, secondary, ghost, link; sizes; pending, disabled, success/error feedback externally announced.
- `IconButton`: mandatory accessible name, tooltip on desktop when meaning is not visible.
- `Brand`: `logo` and `icon` variants using supplied files.
- `Container`, `Stack`, `Cluster`, `SectionHeader`: layout primitives without business rules.
- `BuyerShell`, `BuyerHeader`, `BuyerDesktopNav`, `BuyerBottomNav`, `AccountMenuTrigger`.
- `SearchField`: label, clear affordance, optional submit, disabled/loading/error.
- `StatusBadge`: semantic tone plus visible label/icon; never color-only.
- `ServiceCard`, `VendorCard`, `RunnerCard`, `ActivityRow`, `ActiveRequestNotice`, `CustomErrandCallout`.
- `Skeleton`: structure-preserving, non-focusable, `aria-hidden`; surrounding region exposes loading status.
- `EmptyState`: compact title, explanation, and one permitted recovery action.
- `ErrorState`: plain-language failure, retry, optional support; preserve safe input.
- `InlineNotice`/`Toast`: `role=status` for routine updates, `role=alert` only for urgent blocking failures.

Keep primitives in shared UI; business components remain in their owning feature. Components accept data and callbacks, not authoritative pricing, availability, permission, or workflow logic.

## Data and UI-state boundary

- Pages/features consume typed repository interfaces. Phase 1 binds them to deterministic mock adapters; a future HTTP adapter must be replaceable without changing presentational components.
- Model remote data as `idle | loading | success | empty | error`, with optional `stale` metadata. Do not use `null` to ambiguously mean loading or empty.
- Mock dates are ISO instants and displayed in `Africa/Lagos`; money is integer minor units plus explicit `NGN`.
- Loading preserves final layout with skeletons; empty explains whether there is no history or nothing available now; error retains safe user input and offers retry.
- Offline/stale data is labeled. Never make simulated payment, assignment, quote, or private-order claims in Phase 1.

## Accessible interaction rules

- Target WCAG 2.2 AA. Use semantic landmarks and one `h1` per page; sections use ordered headings.
- All controls are keyboard operable, with a visible 3px `focus` ring and logical focus order. Skip link targets `<main id="main-content">`.
- Use native `button`, `a`, `input`, and navigation semantics. Do not place buttons inside buttons or make whole cards clickable when they contain other actions.
- Icon-only controls require accessible names; informative images require useful alt text, decorative images use empty alt.
- Async region updates are announced without moving focus. Error summaries link to fields when forms are introduced.
- Do not rely on hover, color, gesture, or animation alone. Respect zoom/reflow and reduced motion.
- Campus/location permission is never requested on page load; offer manual selection and explain permission purpose before requesting it in a later phase.

## Production asset paths

Use Next.js `Image` and these public URLs (already copied from the approved mockup):

| Purpose | Public URL | Repository file |
|---|---|---|
| Full logo | `/brand/quickerrand-logo.png` | `apps/web/public/brand/quickerrand-logo.png` |
| Compact icon | `/brand/quickerrand-icon.png` | `apps/web/public/brand/quickerrand-icon.png` |
| Home student cutout | `/images/hero-student.webp` | `apps/web/public/images/hero-student.webp` |
| MamaT/vendor image | `/images/jollof-chicken.webp` | `apps/web/public/images/jollof-chicken.webp` |
| Grocery vendor image | `/images/campus-grocery.webp` | `apps/web/public/images/campus-grocery.webp` |
| Shawarma vendor image | `/images/chicken-shawarma.webp` | `apps/web/public/images/chicken-shawarma.webp` |
| Fictional runner portrait | `/images/runner-portrait.webp` | `apps/web/public/images/runner-portrait.webp` |

Do not use the files directly from `mockup/` at runtime. Preserve aspect ratio, provide explicit dimensions or `fill` with a sized parent, and define `sizes`. Only the above-the-fold hero/logo may be prioritized.

## Phase 1 acceptance checks (AC3–AC5)

1. Tokens, typography, spacing, radii, breakpoints and components are defined through Tailwind/global semantic variables; inspection finds no UI gradients.
2. `/welcome` matches the approved hierarchy and actions, uses the supplied logo and solid welcome background, reflows at 320px, and remains usable on short screens.
3. `/home` preserves the approved section order and content hierarchy, renders service gating honestly, and uses the specified production assets.
4. Desktop has labeled top navigation; mobile/tablet has a safe-area-aware labeled bottom navigation; active state is programmatically exposed.
5. Both routes have loading, empty, error, and disabled/unavailable conventions appropriate to their data, without false success claims.
6. Keyboard, focus, landmark, heading, alternative-text, reduced-motion, touch-target, contrast, zoom and 320px reflow checks pass.
7. Verify representative viewports at 390x844, 768x1024, 1024x768, and 1440x900; also inspect breakpoint edges at 639/640, 767/768 and 1023/1024px.

