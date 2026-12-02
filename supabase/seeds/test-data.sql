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
  v_seed record;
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

  insert into public.vendors (owner_id, campus_id, slug, name, category, verification_status, is_active, is_open, auto_accept_orders, address_text, logo_url, banner_url)
  values (v_vendor_owner, v_campus, 'test-campus-kitchen', 'Samaru Harvest Kitchen', 'FOOD_AND_DRINKS', 'APPROVED', true, true, false, 'Test Food Court, QuickErrand Test Campus', '/images/jollof-chicken.webp', '/images/jollof-chicken.webp')
  on conflict (slug) do update set
    owner_id = excluded.owner_id,
    campus_id = excluded.campus_id,
    name = excluded.name,
    verification_status = 'APPROVED',
    is_active = true,
    is_open = true,
    logo_url = excluded.logo_url,
    banner_url = excluded.banner_url
  returning id into v_vendor;

  insert into public.catalog_items (vendor_id, name, description, price_kobo, is_available, stock, image_url)
  select v_vendor, fixture.name, fixture.description, fixture.price_kobo, true, 50, fixture.image_url
  from (values
    ('Jollof Rice & Grilled Chicken', 'Smoky jollof rice served with grilled chicken', 150000::bigint, '/images/catalog/mamat-jollof.webp'),
    ('Beans & Plantain', 'Comfort meal with fried plantain', 130000::bigint, '/images/catalog/mamat-pounded-yam.webp'),
    ('Chapman', 'Chilled fruit drink', 45000::bigint, '/images/catalog/mamat-zobo.webp'),
    ('Chicken Shawarma', 'Freshly wrapped quick bite', 160000::bigint, '/images/chicken-shawarma.webp')
  ) as fixture(name, description, price_kobo, image_url)
  where not exists (
    select 1 from public.catalog_items
    where vendor_id = v_vendor and name = fixture.name
  );

  -- Upgrade records created by older versions of this seed without retaining
  -- test names or QuickErrand fallback artwork in the storefront.
  update public.catalog_items
  set name = 'Jollof Rice & Grilled Chicken',
      description = 'Smoky jollof rice served with grilled chicken',
      image_url = '/images/catalog/mamat-jollof.webp'
  where vendor_id = v_vendor and name = 'Test Jollof Rice';
  update public.catalog_items
  set name = 'Zobo Drink',
      description = 'Chilled hibiscus drink',
      image_url = '/images/catalog/mamat-zobo.webp'
  where vendor_id = v_vendor and name = 'Test Zobo Drink';

  -- Additional public-discovery fixtures: four kitchens and six provisions
  -- vendors. They are intentionally owned by the test vendor account and
  -- contain no payment, dispatch, or specialist-service data.
  for v_seed in
    select * from (values
      ('samaru-bowl-kitchen', 'Samaru Bowl Kitchen', 'FOOD_AND_DRINKS', 'Samaru Food Court, near the Main Gate', true),
      ('northern-spice-kitchen', 'Northern Spice Kitchen', 'FOOD_AND_DRINKS', 'ABU Gate commercial area', true),
      ('lecture-break-cafe', 'Lecture Break Cafe', 'FOOD_AND_DRINKS', 'Faculty of Science walkway', false),
      ('green-plate-kitchen', 'Green Plate Kitchen', 'FOOD_AND_DRINKS', 'Danfodio Hall junction', true),
      ('campus-pantry', 'Campus Pantry', 'GROCERIES_AND_SHOPS', 'Samaru Market entrance', true),
      ('hostel-essentials', 'Hostel Essentials', 'GROCERIES_AND_SHOPS', 'Suleiman Hall, ground floor', true),
      ('daily-needs-mart', 'Daily Needs Mart', 'GROCERIES_AND_SHOPS', 'Main Campus shopping strip', true),
      ('study-snack-store', 'Study Snack Store', 'GROCERIES_AND_SHOPS', 'Library Annex', false),
      ('abu-mini-mart', 'ABU Mini Mart', 'GROCERIES_AND_SHOPS', 'ABU Gate commercial area', true),
      ('quick-stock-provisions', 'Quick Stock Provisions', 'GROCERIES_AND_SHOPS', 'Samaru bus stop', true)
    ) as fixtures(slug, name, category, address_text, is_open)
  loop
    insert into public.vendors (owner_id, campus_id, slug, name, category, verification_status, is_active, is_open, auto_accept_orders, address_text, logo_url, banner_url)
    values (v_vendor_owner, v_campus, v_seed.slug, v_seed.name, v_seed.category, 'APPROVED', true, v_seed.is_open, false, v_seed.address_text,
      case v_seed.slug
        when 'northern-spice-kitchen' then '/images/chicken-shawarma.webp'
        when 'lecture-break-cafe' then '/images/catalog/catalog-bread.webp'
        when 'green-plate-kitchen' then '/images/catalog/mamat-fried-rice-plain.webp'
        when 'samaru-bowl-kitchen' then '/images/jollof-chicken.webp'
        when 'hostel-essentials' then '/images/catalog/catalog-noodles.webp'
        when 'daily-needs-mart' then '/images/catalog/catalog-milk.webp'
        when 'study-snack-store' then '/images/catalog/catalog-bread.webp'
        when 'abu-mini-mart' then '/images/catalog/catalog-eggs.webp'
        when 'quick-stock-provisions' then '/images/campus-grocery.webp'
        else '/images/campus-grocery.webp'
      end,
      case when v_seed.category = 'FOOD_AND_DRINKS' then '/images/jollof-chicken.webp' else '/images/campus-grocery.webp' end)
    on conflict (slug) do update set
      owner_id = excluded.owner_id,
      campus_id = excluded.campus_id,
      verification_status = 'APPROVED',
      is_active = true,
      is_open = excluded.is_open,
      address_text = excluded.address_text,
      logo_url = excluded.logo_url,
      banner_url = excluded.banner_url
    returning id into v_vendor;

    insert into public.catalog_items (vendor_id, name, description, price_kobo, is_available, stock, image_url)
    select v_vendor, item.name, item.description, item.price_kobo, item.is_available, 40, item.image_url
    from (
      select * from jsonb_to_recordset(
        case
          when v_seed.category = 'FOOD_AND_DRINKS' then
            '[
              {"name":"Jollof Rice & Chicken","description":"Campus-sized rice meal","price_kobo":180000,"is_available":true,"image_url":"/images/catalog/mamat-jollof.webp"},
              {"name":"Beans & Plantain","description":"Comfort meal with fried plantain","price_kobo":130000,"is_available":true,"image_url":"/images/catalog/mamat-pounded-yam.webp"},
              {"name":"Chicken Shawarma","description":"Freshly wrapped quick bite","price_kobo":160000,"is_available":true,"image_url":"/images/chicken-shawarma.webp"},
              {"name":"Meat Pie","description":"Fresh bakery snack","price_kobo":50000,"is_available":true,"image_url":"/images/catalog/catalog-bread.webp"},
              {"name":"Chapman","description":"Chilled fruit drink","price_kobo":45000,"is_available":true,"image_url":"/images/catalog/mamat-zobo.webp"}
            ]'::jsonb
          else
            '[
              {"name":"Indomie Super Pack","description":"Instant noodle essentials","price_kobo":70000,"is_available":true,"image_url":"/images/catalog/catalog-noodles.webp"},
              {"name":"Bottled Water 75cl","description":"Chilled drinking water","price_kobo":25000,"is_available":true,"image_url":"/images/catalog/catalog-milk.webp"},
              {"name":"Milo Sachet Pack","description":"Breakfast beverage sachets","price_kobo":90000,"is_available":true,"image_url":"/images/catalog/catalog-milk.webp"},
              {"name":"Toilet Tissue","description":"Everyday hostel essential","price_kobo":45000,"is_available":true,"image_url":"/images/campus-grocery.webp"},
              {"name":"Plantain Chips","description":"Salted campus snack","price_kobo":35000,"is_available":true,"image_url":"/images/campus-grocery.webp"}
            ]'::jsonb
        end
      ) as items(name text, description text, price_kobo bigint, is_available boolean, image_url text)
    ) as item
    where not exists (
      select 1 from public.catalog_items
      where vendor_id = v_vendor and name = item.name
    );
  end loop;

  update public.catalog_items
  set image_url = case
    when name = 'Jollof Rice & Chicken' then '/images/catalog/mamat-jollof.webp'
    when name = 'Beans & Plantain' then '/images/catalog/mamat-pounded-yam.webp'
    when name = 'Chicken Shawarma' then '/images/chicken-shawarma.webp'
    when name = 'Meat Pie' then '/images/catalog/catalog-bread.webp'
    when name = 'Chapman' then '/images/catalog/mamat-zobo.webp'
    when name = 'Indomie Super Pack' then '/images/catalog/catalog-noodles.webp'
    when name in ('Bottled Water 75cl', 'Milo Sachet Pack') then '/images/catalog/catalog-milk.webp'
    else image_url
  end
  where vendor_id in (
    select id from public.vendors where campus_id = v_campus
  ) and image_url is null;
end;
$$;
