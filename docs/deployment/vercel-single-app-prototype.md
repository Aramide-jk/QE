# Vercel single-app prototype deployment

**Status:** Migration guidance for the Next.js prototype. This document does
not authorize a public marketplace launch, payment collection, payout activity,
or any regulated service.

## What one deployment means

The target deployment is one Vercel project whose **Root Directory** is
`apps/web`. That one project deploys both:

- the Next.js buyer, runner, vendor, and operations user interfaces; and
- Next.js Route Handlers under `apps/web/src/app/api/`.

Once a backend endpoint has been migrated to a Route Handler, it is deployed
with the frontend in that same Vercel project and does not need a separate
NestJS deployment. Route Handlers are Next.js request handlers; they do not
turn a browser component into a trusted server-side business-rule boundary.

The existing `apps/api` NestJS application remains in the repository during
the incremental migration. It is the compatibility reference for endpoints
that have not yet moved, and must not be removed merely because the Next.js
project can deploy independently.

## Dashboard setup

1. Import this repository into Vercel and create one project.
2. In **Project Settings → General**, set **Root Directory** to `apps/web`.
3. Keep the framework preset as Next.js. Use the project build settings only
   after confirming the generated deployment uses the repository's `pnpm`
   lockfile and the `@quickerrand/web` package scripts.
4. Deploy a preview first. Confirm the UI and only the migrated `/api/...`
   endpoints respond there before promoting it to production.

No `vercel.json` is required for this initial setup. The dashboard Root
Directory is the source of truth for which app Vercel builds.

## Supabase setup

QuickErrand's prototype persistence and authentication use Supabase. Create a
Supabase project, then add these two values in **Project Settings → Environment
Variables** for the Vercel environments you intend to use:

```text
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
```

These are browser-safe project configuration values. Do not add a Supabase
service-role key to Vercel or the repository for this prototype. Apply the
reviewed SQL migrations from `supabase/migrations/` in chronological order
before exercising database-backed endpoints. The initial migrations provide
identity profiles, read-only campus/vendor/catalog discovery, and a buyer-owned
manual vendor-order request path. The order migration deliberately has no
payment capture, inventory reservation, runner assignment, or payout behavior.
The final public-discovery grants migration is also required: Supabase RLS
policies do not replace Postgres table privileges for the `anon` and
`authenticated` API roles.

In Supabase **Authentication → URL Configuration**, add the Vercel deployment
origin and `http://localhost:3000` as redirect URLs for password recovery. The
recovery link must be allowed to return to `/forgot-password?reset=1`.

After configuration, verify the public endpoints return expected `200`, `401`,
or `404` results rather than `503`:

- `/api/v1/campuses`
- `/api/v1/campuses/:code/landmarks`
- `/api/v1/campuses/:code/vendors`
- `/api/v1/vendors/:vendorId/catalog`
- `/api/v1/vendors/owned` (authenticated owner workspace read)
- `/api/v1/auth/me` (with an authenticated session)
- `/api/v1/orders/quote` (authenticated; quote preview only)
- `/api/v1/orders` (authenticated manual order request; requires `Idempotency-Key`)
- `/api/v1/orders/me` (authenticated buyer-owned order list)
- `/api/v1/orders/:orderId` (authenticated buyer-owned order detail)
- `/api/v1/users/me/addresses` (authenticated buyer-owned saved locations;
  requires migration 4)
- `PATCH /api/v1/users/me/addresses/:addressId` (authenticated buyer-owned
  saved-location edit/default change; requires
  `202611300001_saved_location_updates.sql` after the earlier saved-location
  migration)
- `/api/v1/auth/profile` (authenticated own-name/phone update; requires
  migration 5)
- `/api/v1/inquiries/message`, `/api/v1/inquiries/conversation/:conversationId`,
  and `/api/v1/inquiries/vendor/:vendorId` (authenticated participant inquiry
  messaging and reads; requires migration 6)
- `/api/v1/vendors/:vendorId/orders` (vendor-owner read-only order list;
  requires migration 8)
- `PATCH /api/v1/orders/:orderId/status` (vendor-owner rejection of a pending
  manual request only; requires migration 9)
- `/api/v1/vendors/:vendorId/catalog/items` (vendor-owner catalog changes;
  requires migration 10)
- `POST /api/v1/vendors` (authenticated pending vendor application; it never
  creates an active vendor directly), `GET /api/v1/admin/vendor-applications`,
  and `POST /api/v1/admin/vendor-applications/:applicationId/review` (Super
  Admin review; pharmacy, gas, and laundry remain separately gated)
- `GET`, `POST /api/v1/runners/applications/me`,
  `GET /api/v1/admin/runner-applications`, and
  `POST /api/v1/admin/runner-applications/:applicationId/review` (pending
  runner onboarding/review only; no dispatch or payout capability)

## Prototype safety boundary

This prototype may expose static/UI and explicitly simulated capabilities. It
must **not** enable any of the following merely because it has been deployed:

- live Paystack checkout, transaction verification, refunds, vendor
  settlements, runner payouts, buyer credits, or wallet custody;
- public Cooking Gas Refill ordering or assignment without every documented
  service-specific approval; or
- a claim that scheduled dispatch, durable retries, or financial reconciliation
  are available when their durable infrastructure has not been provisioned.

The initial Next.js server boundary should report unavailable capabilities
truthfully. Payment, payout, and dispatch behavior must remain simulated or
disabled until their applicable vertical slices, tests, legal decisions, and
operational gates are complete.

The buyer storefront can submit a manual request only when its vendor and
catalog items were loaded from Supabase. Package delivery and custom-errand
screens remain browser-only previews until their distinct task workflow is
implemented; they must not be treated as submitted or paid requests.

## Environment variables and secrets

Set runtime configuration in Vercel's Project Settings for the relevant
Development, Preview, and Production environments. Never commit secrets,
private keys, payment credentials, database connection strings, or personal
data to the repository, `vercel.json`, source files, build arguments, or logs.

Use public `NEXT_PUBLIC_*` variables only for values that are safe to deliver
to every browser. Server-only values must not use that prefix. Do not add
payment credentials while payment functionality is disabled.

## Persistence and background work

Vercel deployment alone does not provide QuickErrand's authoritative database,
spatial queries, durable queue, or permanent worker process. Those services
are deliberately deferred for the prototype. Before replacing simulated state
with real accounts, orders, or runner locations, select and configure a
managed PostgreSQL/PostGIS-compatible database and appropriate durable job
processing. Those external services may have their own charges and operational
requirements.

In particular, do not rely on in-memory state in a Vercel function for order,
financial, dispatch, or audit records, and do not use a request handler as a
permanent queue worker.

## Hobby-plan boundary

Vercel's Hobby plan can be useful for an individual, personal,
non-commercial prototype within its included usage limits. It is not the
deployment basis for a commercial marketplace. Vercel's terms restrict Hobby
use to personal or non-commercial use, and a Hobby project can be paused when
included usage is exhausted. Review the current official terms and limits
before deployment:

- [Vercel Terms — Hobby plan](https://vercel.com/legal/terms)
- [Vercel Hobby plan limits](https://vercel.com/docs/plans/hobby)
- [Vercel account-plan behavior](https://vercel.com/docs/plans)

Before accepting real users commercially, taking payments, or operating vendor
and runner fulfillment, select an appropriate commercial plan and complete the
product's separate legal, privacy, provider, safety, and operations approvals.
