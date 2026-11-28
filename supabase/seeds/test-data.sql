-- QuickErrand non-production fixture data.
-- Prerequisite: register these four accounts through the app/Supabase Auth
-- first. Do not run this file against a production project.
--
-- test-buyer@quickerrand.dev
-- test-vendor@quickerrand.dev
-- test-runner@quickerrand.dev
-- test-admin@quickerrand.dev
--
-- This seed deliberately does not create auth.users rows, passwords, service
-- keys, real personal data, payment data, public service zones, or gas access.

do $$
declare
  v_buyer uuid;
  v_vendor_owner uuid;
  v_runner uuid;
  v_admin uuid;
  v_campus uuid;
  v_vendor uuid;
begin
  select id into v_buyer from auth.users where email = 'test-buyer@quickerrand.dev';
  select id into v_vendor_owner from auth.users where email = 'test-vendor@quickerrand.dev';
  select id into v_runner from auth.users where email = 'test-runner@quickerrand.dev';
  select id into v_admin from auth.users where email = 'test-admin@quickerrand.dev';
  if v_buyer is null or v_vendor_owner is null or v_runner is null or v_admin is null then
    raise exception 'Register all four documented test accounts before running this seed.';
  end if;

  update public.profiles set full_name = 'Test Buyer', phone = '+2348000000001', roles = array['BUYER'], active_role = 'BUYER' where id = v_buyer;
  update public.profiles set full_name = 'Test Vendor Owner', phone = '+2348000000002', roles = array['VENDOR_OWNER'], active_role = 'VENDOR_OWNER' where id = v_vendor_owner;
  update public.profiles set full_name = 'Test Runner', phone = '+2348000000003', roles = array['RUNNER'], active_role = 'RUNNER' where id = v_runner;
  update public.profiles set full_name = 'Test Administrator', phone = '+2348000000004', roles = array['SUPER_ADMIN'], active_role = 'SUPER_ADMIN' where id = v_admin;

  insert into public.campuses (code, name, timezone, is_active)
  values ('quickerrand-test-campus', 'QuickErrand Test Campus', 'Africa/Lagos', true)
  on conflict (code) do update set name = excluded.name, is_active = true
  returning id into v_campus;

  insert into public.vendors (owner_id, campus_id, slug, name, category, verification_status, is_active, is_open, auto_accept_orders, address_text)
  values (v_vendor_owner, v_campus, 'test-campus-kitchen', 'Test Campus Kitchen', 'FOOD_AND_DRINKS', 'APPROVED', true, true, false, 'Test Food Court, QuickErrand Test Campus')
  on conflict (slug) do update set owner_id = excluded.owner_id, campus_id = excluded.campus_id, verification_status = 'APPROVED', is_active = true, is_open = true
  returning id into v_vendor;

  insert into public.catalog_items (vendor_id, name, description, price_kobo, is_available, stock)
  select v_vendor, fixture.name, fixture.description, fixture.price_kobo, true, 50
  from (values
    ('Test Jollof Rice', 'Non-production fixture meal', 150000::bigint),
    ('Test Zobo Drink', 'Non-production fixture drink', 30000::bigint)
  ) as fixture(name, description, price_kobo)
  where not exists (
    select 1 from public.catalog_items
    where vendor_id = v_vendor and name = fixture.name
  );
end;
$$;
