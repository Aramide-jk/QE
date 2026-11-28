# QuickErrand web

QuickErrand is a Next.js App Router application built with TypeScript and
Tailwind CSS. Its implemented prototype slice uses Supabase Auth and PostgreSQL
through same-origin Next Route Handlers: no NestJS process or separately
deployed API is required for that slice. Buyer, Runner, Vendor, and
Operations/Admin workspaces still include UI-only demonstrations where their
server workflow has not yet been implemented.

The project does not yet enable real payments, payouts, dispatch, or live
location. See [`../../supabase/README.md`](../../supabase/README.md) for the
required migrations and local environment configuration, and
[`../../docs/deployment/vercel-single-app-prototype.md`](../../docs/deployment/vercel-single-app-prototype.md)
for deployment limits.

Run commands from the repository root:

```bash
pnpm dev:web
pnpm typecheck:web
pnpm lint:web
pnpm test:web
pnpm build:web
```

Feature UI lives in `src/features`, reusable components in `src/components`, and
backend-replaceable data contracts in `src/lib`. See
[`docs/development/frontend-progress.md`](../../docs/development/frontend-progress.md)
for the current phase checklist and verification evidence. The legacy `mockup/`
directory is reference-only and is never imported at runtime.
