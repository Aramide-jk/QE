-- Public discovery slice: campuses, approved vendors, and catalog data.
-- No client policy grants provider approval, catalog mutation, payments, or
-- service activation. Apply after 202611270001_identity_profiles.sql.

create extension if not exists postgis with schema extensions;

create table if not exists public.campuses (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  timezone text not null default 'Africa/Lagos',
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint campuses_code_format check (code ~ '^[a-z0-9-]+$')
);

create table if not exists public.service_zones (
  id uuid primary key default gen_random_uuid(),
  campus_id uuid not null references public.campuses (id) on delete restrict,
  name text not null,
  boundary extensions.geography(POLYGON, 4326) not null,
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (campus_id, name)
);

create index if not exists service_zones_boundary_gist_idx
  on public.service_zones using gist (boundary);

create table if not exists public.vendors (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete restrict,
  campus_id uuid not null references public.campuses (id) on delete restrict,
  slug text not null unique,
  name text not null,
  category text not null,
  verification_status text not null default 'PENDING',
  is_active boolean not null default false,
  is_open boolean not null default false,
  auto_accept_orders boolean not null default false,
  address_text text not null,
  location extensions.geography(POINT, 4326),
  logo_url text,
  banner_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint vendors_slug_format check (slug ~ '^[a-z0-9-]+$'),
  constraint vendors_category_known check (
    category in (
      'FOOD_AND_DRINKS',
      'GROCERIES_AND_SHOPS',
      'SEND_PACKAGE',
      'CUSTOM_ERRAND',
      'COOKING_GAS_REFILL',
      'LAUNDRY_AND_DRY_CLEANING'
    )
  ),
  constraint vendors_verification_status_known check (
    verification_status in ('PENDING', 'APPROVED', 'SUSPENDED', 'REJECTED')
  )
);

create index if not exists vendors_campus_discovery_idx
  on public.vendors (campus_id, category)
  where verification_status = 'APPROVED' and is_active = true;
create index if not exists vendors_location_gist_idx
  on public.vendors using gist (location);

create table if not exists public.catalog_items (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.vendors (id) on delete cascade,
  name text not null,
  description text,
  price_kobo bigint not null,
  is_available boolean not null default false,
  stock integer,
  reserved_stock integer not null default 0,
  image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint catalog_items_price_non_negative check (price_kobo >= 0),
  constraint catalog_items_stock_non_negative check (stock is null or stock >= 0),
  constraint catalog_items_reserved_stock_non_negative check (reserved_stock >= 0),
  constraint catalog_items_reserved_stock_not_over_stock check (
    stock is null or reserved_stock <= stock
  )
);

create index if not exists catalog_items_vendor_available_idx
  on public.catalog_items (vendor_id)
  where is_available = true;

create table if not exists public.catalog_option_groups (
  id uuid primary key default gen_random_uuid(),
  catalog_item_id uuid not null references public.catalog_items (id) on delete cascade,
  name text not null,
  is_required boolean not null default false,
  min_choices integer not null default 0,
  max_choices integer not null default 1,
  created_at timestamptz not null default now(),
  constraint catalog_option_groups_choices_valid check (
    min_choices >= 0 and max_choices >= min_choices and max_choices > 0
  )
);

create table if not exists public.catalog_options (
  id uuid primary key default gen_random_uuid(),
  option_group_id uuid not null references public.catalog_option_groups (id) on delete cascade,
  name text not null,
  price_delta_kobo bigint not null default 0,
  is_available boolean not null default false,
  created_at timestamptz not null default now(),
  constraint catalog_options_price_delta_non_negative check (price_delta_kobo >= 0)
);

alter table public.campuses enable row level security;
alter table public.service_zones enable row level security;
alter table public.vendors enable row level security;
alter table public.catalog_items enable row level security;
alter table public.catalog_option_groups enable row level security;
alter table public.catalog_options enable row level security;

create policy "campuses_read_active"
  on public.campuses for select
  to anon, authenticated
  using (is_active = true);

create policy "service_zones_read_active"
  on public.service_zones for select
  to anon, authenticated
  using (is_active = true);

create policy "vendors_read_approved_active"
  on public.vendors for select
  to anon, authenticated
  using (verification_status = 'APPROVED' and is_active = true);

create policy "catalog_items_read_available"
  on public.catalog_items for select
  to anon, authenticated
  using (
    is_available = true
    and exists (
      select 1 from public.vendors
      where vendors.id = catalog_items.vendor_id
        and vendors.verification_status = 'APPROVED'
        and vendors.is_active = true
    )
  );

create policy "catalog_option_groups_read_available_item"
  on public.catalog_option_groups for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.catalog_items
      where catalog_items.id = catalog_option_groups.catalog_item_id
    )
  );

create policy "catalog_options_read_available"
  on public.catalog_options for select
  to anon, authenticated
  using (
    is_available = true
    and exists (
      select 1 from public.catalog_option_groups
      where catalog_option_groups.id = catalog_options.option_group_id
    )
  );

-- Mutations are intentionally absent. Provider review, catalog changes, and
-- service activation must be added as authorized server workflows later.
