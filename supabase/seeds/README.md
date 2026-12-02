# Non-production Supabase fixtures

1. Register the four accounts listed in `test-data.sql` through the QuickErrand
   sign-up screen or Supabase Auth UI. Use test-only passwords; do not commit
   them or share them in this repository.
2. Apply all migrations in `supabase/migrations/` in chronological order.
3. Run `test-data.sql` in the Supabase SQL Editor for a development/test
   project only.

The seed expects `test-buyer@quickerrand.dev`, `test-vendor@quickerrand.dev`,
`test-runner@quickerrand.dev`, and `test-admin@quickerrand.dev`. The seed is
additive and idempotent. It creates a test campus, five approved food vendors,
six approved provisions vendors, and varied catalog items; it assigns the registered test users
Buyer, Vendor Owner, Runner, and Super Admin roles. It intentionally does not
create real credentials, payment records, service zones, specialist-service
approval, storage objects, or gas availability.
