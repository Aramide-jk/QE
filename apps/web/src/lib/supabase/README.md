# Supabase integration boundary

QuickErrand uses Supabase for the prototype's PostgreSQL and cookie-based
authentication foundation. The public project URL and publishable key are read
from `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.

Do not put a Supabase service-role key in browser-exposed variables. No code in
this folder enables payments, payouts, gas ordering, dispatch mutation, or
financial custody. Those capabilities require their separate product and
operational approval gates.

The Next 16 `proxy.ts` integration will refresh sessions once authentication is
migrated. Domain services must always authorize both the actor and resource;
Supabase Auth proves identity but does not replace QuickErrand role or
resource-level authorization.
