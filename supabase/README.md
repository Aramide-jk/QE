# QuickErrand Supabase setup

Supabase is the selected managed PostgreSQL and authentication foundation for
the single Next.js deployment. Create a project in the Supabase dashboard, then
add these values to Vercel and to local development configuration:

```text
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

Do not expose a service-role key to the browser or commit it to this repository.

## Test accounts and fixture data

Use [`seeds/test-data.sql`](seeds/test-data.sql) only in a development or test
Supabase project after registering the documented test accounts through Auth.
It provides repeatable, non-secret data for Buyer, Vendor Owner, Runner, and
Super Admin role testing.

## Auth redirect URLs

In Supabase **Authentication → URL Configuration**, add the local and deployed
application origins that may receive password-recovery links, for example
`http://localhost:3000/forgot-password?reset=1` and your Vercel production URL
with the same path. The recovery link opens the Next.js password-update screen;
it does not use the legacy NestJS API.

## Initial migration

Review and apply the migrations in chronological order with the Supabase SQL
Editor or Supabase CLI:

1. `migrations/202611270001_identity_profiles.sql` creates a secure profile
   record after a Supabase Auth signup, enables row-level security, and defaults
   each account to the Buyer role. Clients can read only their own profile and
   cannot grant themselves Runner, Vendor, or Admin access.
2. `migrations/202611270002_campuses_vendors_catalog.sql` adds public,
   RLS-constrained discovery for active campuses, approved vendors, and
   available catalog data. It enables PostGIS in the `extensions` schema but
   does not activate any public service zone or provider.
3. `migrations/202611270003_manual_order_requests.sql` adds the first
   buyer-authenticated manual-confirmation order request flow. It derives
   prices from catalog records inside a controlled SQL function and requires an
   idempotency key. It does not create payment, inventory reservation, or
   dispatch behavior.
4. `migrations/202611270004_saved_locations.sql` adds buyer-owned saved
   delivery locations with row-level select/create/delete access. A saved
   location is not proof that a delivery or service zone is available.
5. `migrations/202611270005_own_profile_update.sql` permits a user to update
   only their own display name and phone through a controlled function. It does
   not grant self-service role or privilege changes.
6. `migrations/202611280001_vendor_inquiries.sql` adds authenticated,
   buyer/vendor-participant inquiry records and buyer message creation. It does
   not authorize a quote as payment or create an order.
7. `migrations/202611280002_vendor_inquiry_replies_quotes.sql` lets the owning
   vendor reply or send a non-binding quote, and lets the buyer acknowledge it.
   It does not create a checkout, payment, or order.
8. `migrations/202611280003_vendor_order_reads.sql` lets a vendor owner read
   that vendor's orders and line snapshots only. It grants no state transition
   or financial capability.
9. `migrations/202611280004_vendor_order_rejection.sql` permits only a vendor
   owner's recorded rejection of a pending manual request. It does not enable
   acceptance, payment, preparation, dispatch, or delivery.
10. `migrations/202611280005_vendor_catalog_mutations.sql` permits an approved
    vendor owner to manage that vendor's catalog. It does not approve vendors
    or enable any specialist service.
11. `migrations/202611280006_vendor_applications.sql` and
    `202611280007_vendor_application_review.sql` provide pending vendor
    applications and Super Admin review. Specialist services remain gated.
12. `migrations/202611280008_vendor_owner_catalog_reads_and_review_gates.sql`
    lets an approved owner read its own unavailable catalog items after a
    mutation and keeps pharmacy, gas, and laundry activation out of the
    ordinary approval flow.
13. `migrations/202611280009_runner_applications.sql` provides pending
    runner onboarding and Super Admin review. It grants no dispatch, location,
    earnings, payout, or gas-eligibility capability.
14. `migrations/202611280010_public_discovery_read_grants.sql` grants the
    Supabase `anon` and `authenticated` roles table-level read access required
    by PostgREST. Row-level security still limits reads to active campuses,
    approved vendors, and available catalog data; it grants no mutation or
    operational capability.

This migration intentionally does **not** enable live payments, payouts,
wallets, dispatch, gas ordering, or financial custody. PostGIS must be enabled
in Supabase's `extensions` schema only when the campus-zone migration is ready.

## Next.js boundary

The Next app uses `@supabase/ssr` for cookie-backed sessions. Its `proxy.ts`
refreshes a session and uses signed Supabase claims for route gating. QuickErrand
role and resource authorization remains server-side domain logic; Supabase Auth
identity alone is not an authorization decision.

After the second migration and environment configuration, these safe discovery
and quote-preview Next endpoints are available:

- `GET /api/campuses`
- `GET /api/campuses/:code/vendors`
- `GET /api/vendors/:vendorId/catalog`
- `GET /api/vendors/owned` (authenticated owner read for the Vendor Workspace)
- `GET`, `POST /api/runners/applications/me`, `GET /api/admin/runner-applications`,
  and `POST /api/admin/runner-applications/:applicationId/review` (after
  migration 13; onboarding/review only)
- `POST /api/orders/quote` (authenticated, preview-only; does not reserve stock or create an order)
- `POST /api/orders` (after migration 3; authenticated manual order request;
  requires an `Idempotency-Key` header)
- `GET /api/orders/me` and `GET /api/orders/:orderId` (after migration 3;
  buyer-owned records only)
- `GET`, `POST`, and `DELETE /api/users/me/addresses` (after migration 4;
  buyer-owned saved locations only)

They return `503` while Supabase is not configured. The manual request route
does not turn on payment, inventory reservation, runner assignment, or live
tracking.
Only a vendor and catalog loaded from Supabase can create this manual request.
Package delivery and custom-errand screens remain browser-only previews until
their separate task workflow is implemented.
The existing `/api/v1/*` prefix is internally rewritten to these same Next
Route Handlers; it never proxies to a separate localhost or NestJS deployment.
