-- Vendor-backed manual order requests. Apply after 202611270002.
-- This deliberately excludes payment capture, inventory reservation, runner
-- dispatch, payout, and public specialist-service activation.

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  buyer_id uuid not null references public.profiles (id) on delete restrict,
  vendor_id uuid not null references public.vendors (id) on delete restrict,
  idempotency_key text not null,
  service_type text not null,
  checkout_mode text not null default 'MANUAL',
  status text not null default 'AWAITING_VENDOR_CONFIRMATION',
  fulfillment_mode text not null,
  pickup_address_text text not null,
  dropoff_address_text text not null,
  pickup_location extensions.geography(POINT, 4326) not null,
  dropoff_location extensions.geography(POINT, 4326) not null,
  scheduled_window_start timestamptz,
  scheduled_window_end timestamptz,
  subtotal_kobo bigint not null,
  delivery_fee_kobo bigint not null,
  service_fee_kobo bigint not null,
  packaging_fee_kobo bigint not null default 0,
  tip_kobo bigint not null default 0,
  total_kobo bigint not null,
  currency text not null default 'NGN',
  version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (buyer_id, idempotency_key),
  constraint orders_checkout_mode_known check (checkout_mode in ('EXPRESS', 'MANUAL')),
  constraint orders_status_known check (status in (
    'DRAFT', 'SUBMITTED', 'AWAITING_VENDOR_CONFIRMATION',
    'PRICE_REVISION_REQUESTED', 'PAYMENT_REQUIRED', 'AWAITING_PAYMENT',
    'PAYMENT_CONFIRMED', 'CONFIRMED', 'PREPARING', 'PACKING',
    'READY_FOR_PICKUP', 'RUNNER_ASSIGNED', 'IN_TRANSIT', 'DELIVERED',
    'CANCELLED', 'REJECTED', 'EXPIRED'
  )),
  constraint orders_fulfillment_mode_known check (fulfillment_mode in ('DELIVERY', 'PICKUP')),
  constraint orders_currency_ngn check (currency = 'NGN'),
  constraint orders_money_non_negative check (
    subtotal_kobo >= 0 and delivery_fee_kobo >= 0 and service_fee_kobo >= 0
    and packaging_fee_kobo >= 0 and tip_kobo >= 0 and total_kobo >= 0
  ),
  constraint orders_total_is_components check (
    total_kobo = subtotal_kobo + delivery_fee_kobo + service_fee_kobo + packaging_fee_kobo + tip_kobo
  ),
  constraint orders_pickup_isolated check (
    fulfillment_mode <> 'PICKUP' or (delivery_fee_kobo = 0 and tip_kobo = 0)
  ),
  constraint orders_scheduled_window_valid check (
    (scheduled_window_start is null and scheduled_window_end is null)
    or (scheduled_window_start is not null and scheduled_window_end is not null
        and scheduled_window_end > scheduled_window_start)
  )
);

create index if not exists orders_buyer_created_idx on public.orders (buyer_id, created_at desc);
create index if not exists orders_vendor_status_idx on public.orders (vendor_id, status, created_at desc);

create table if not exists public.order_line_snapshots (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  catalog_item_id uuid not null references public.catalog_items (id) on delete restrict,
  name text not null,
  unit_price_kobo bigint not null,
  quantity integer not null,
  total_price_kobo bigint not null,
  options_snapshot jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  constraint order_line_snapshots_money_non_negative check (
    unit_price_kobo >= 0 and total_price_kobo >= 0
  ),
  constraint order_line_snapshots_quantity_positive check (quantity > 0),
  constraint order_line_snapshots_total_is_components check (
    total_price_kobo = unit_price_kobo * quantity
  )
);

create table if not exists public.order_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete restrict,
  actor_id uuid references public.profiles (id) on delete set null,
  actor_type text not null,
  event_type text not null,
  reason text,
  correlation_id text not null,
  created_at timestamptz not null default now(),
  constraint order_events_actor_type_known check (actor_type in ('BUYER', 'VENDOR', 'RUNNER', 'ADMIN', 'SYSTEM'))
);

create index if not exists order_events_order_created_idx on public.order_events (order_id, created_at);

alter table public.orders enable row level security;
alter table public.order_line_snapshots enable row level security;
alter table public.order_events enable row level security;

create policy "orders_select_buyer_own"
  on public.orders for select to authenticated
  using ((select auth.uid()) = buyer_id);

create policy "order_lines_select_buyer_own"
  on public.order_line_snapshots for select to authenticated
  using (exists (select 1 from public.orders where orders.id = order_line_snapshots.order_id));

create policy "order_events_select_buyer_own"
  on public.order_events for select to authenticated
  using (exists (select 1 from public.orders where orders.id = order_events.order_id));

create or replace function public.create_manual_order_request(
  p_vendor_id uuid,
  p_fulfillment_mode text,
  p_pickup_address_text text,
  p_dropoff_address_text text,
  p_pickup_lat double precision,
  p_pickup_lng double precision,
  p_dropoff_lat double precision,
  p_dropoff_lng double precision,
  p_items jsonb,
  p_tip_kobo bigint,
  p_idempotency_key text
)
returns uuid
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_buyer_id uuid := auth.uid();
  v_existing_order_id uuid;
  v_vendor public.vendors%rowtype;
  v_item record;
  v_requested_item jsonb;
  v_catalog_item public.catalog_items%rowtype;
  v_order_id uuid;
  v_subtotal_kobo bigint := 0;
  v_delivery_fee_kobo bigint := 0;
  v_service_fee_kobo bigint := 0;
  v_tip_kobo bigint := 0;
  v_total_kobo bigint := 0;
  v_distance_meters double precision := 0;
  v_pickup_location extensions.geography;
  v_dropoff_location extensions.geography;
  v_quantity integer;
  v_item_id uuid;
begin
  if v_buyer_id is null then
    raise exception 'authentication is required' using errcode = '42501';
  end if;
  if p_idempotency_key is null or length(trim(p_idempotency_key)) = 0 or length(p_idempotency_key) > 128 then
    raise exception 'a valid idempotency key is required' using errcode = '22023';
  end if;
  if p_fulfillment_mode not in ('DELIVERY', 'PICKUP') then
    raise exception 'invalid fulfillment mode' using errcode = '22023';
  end if;
  if p_tip_kobo is not null and p_tip_kobo < 0 then
    raise exception 'tip cannot be negative' using errcode = '22023';
  end if;
  if coalesce(length(trim(p_pickup_address_text)), 0) = 0
     or coalesce(length(trim(p_dropoff_address_text)), 0) = 0 then
    raise exception 'pickup and dropoff addresses are required' using errcode = '22023';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'at least one catalog item is required' using errcode = '22023';
  end if;
  if p_pickup_lat not between -90 and 90 or p_dropoff_lat not between -90 and 90
     or p_pickup_lng not between -180 and 180 or p_dropoff_lng not between -180 and 180 then
    raise exception 'invalid coordinates' using errcode = '22023';
  end if;

  select id into v_existing_order_id
  from public.orders
  where buyer_id = v_buyer_id and idempotency_key = p_idempotency_key;
  if v_existing_order_id is not null then
    return v_existing_order_id;
  end if;

  select * into v_vendor
  from public.vendors
  where id = p_vendor_id
    and verification_status = 'APPROVED'
    and is_active = true
    and is_open = true
  for share;
  if not found then
    raise exception 'vendor is unavailable' using errcode = 'P0002';
  end if;

  v_pickup_location := extensions.st_setsrid(extensions.st_makepoint(p_pickup_lng, p_pickup_lat), 4326)::extensions.geography;
  v_dropoff_location := extensions.st_setsrid(extensions.st_makepoint(p_dropoff_lng, p_dropoff_lat), 4326)::extensions.geography;
  v_distance_meters := extensions.st_distance(v_pickup_location, v_dropoff_location);
  v_tip_kobo := case when p_fulfillment_mode = 'PICKUP' then 0 else greatest(coalesce(p_tip_kobo, 0), 0) end;

  for v_requested_item in select value from jsonb_array_elements(p_items)
  loop
    begin
      v_item_id := (v_requested_item ->> 'catalogItemId')::uuid;
      v_quantity := (v_requested_item ->> 'quantity')::integer;
    exception when others then
      raise exception 'invalid catalog item request' using errcode = '22023';
    end;
    if v_quantity is null or v_quantity < 1 then
      raise exception 'item quantity must be positive' using errcode = '22023';
    end if;
    select * into v_catalog_item
    from public.catalog_items
    where id = v_item_id and vendor_id = v_vendor.id and is_available = true
    for share;
    if not found then
      raise exception 'catalog item is unavailable' using errcode = 'P0002';
    end if;
    if v_catalog_item.stock is not null and v_catalog_item.stock - v_catalog_item.reserved_stock < v_quantity then
      raise exception 'catalog item stock is insufficient' using errcode = '23514';
    end if;
    v_subtotal_kobo := v_subtotal_kobo + (v_catalog_item.price_kobo * v_quantity);
  end loop;

  if p_fulfillment_mode = 'DELIVERY' then
    v_delivery_fee_kobo := 50000;
    if v_distance_meters > 2000 then
      v_delivery_fee_kobo := v_delivery_fee_kobo + (ceil((v_distance_meters - 2000) / 500.0)::bigint * 10000);
    end if;
  end if;
  v_service_fee_kobo := least(50000, greatest(10000, round(v_subtotal_kobo * 0.05)::bigint));
  v_total_kobo := v_subtotal_kobo + v_delivery_fee_kobo + v_service_fee_kobo + v_tip_kobo;

  insert into public.orders (
    order_number, buyer_id, vendor_id, idempotency_key, service_type,
    checkout_mode, status, fulfillment_mode, pickup_address_text, dropoff_address_text,
    pickup_location, dropoff_location, subtotal_kobo, delivery_fee_kobo,
    service_fee_kobo, packaging_fee_kobo, tip_kobo, total_kobo
  ) values (
    'QE-' || to_char(clock_timestamp(), 'YYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
    v_buyer_id, v_vendor.id, p_idempotency_key, v_vendor.category,
    'MANUAL', 'AWAITING_VENDOR_CONFIRMATION', p_fulfillment_mode,
    p_pickup_address_text, p_dropoff_address_text, v_pickup_location, v_dropoff_location,
    v_subtotal_kobo, v_delivery_fee_kobo, v_service_fee_kobo, 0, v_tip_kobo, v_total_kobo
  ) returning id into v_order_id;

  for v_requested_item in select value from jsonb_array_elements(p_items)
  loop
    v_item_id := (v_requested_item ->> 'catalogItemId')::uuid;
    v_quantity := (v_requested_item ->> 'quantity')::integer;
    select * into v_catalog_item from public.catalog_items where id = v_item_id;
    insert into public.order_line_snapshots (
      order_id, catalog_item_id, name, unit_price_kobo, quantity, total_price_kobo
    ) values (
      v_order_id, v_catalog_item.id, v_catalog_item.name, v_catalog_item.price_kobo,
      v_quantity, v_catalog_item.price_kobo * v_quantity
    );
  end loop;

  insert into public.order_events (order_id, actor_id, actor_type, event_type, correlation_id)
  values (v_order_id, v_buyer_id, 'BUYER', 'ORDER_SUBMITTED', p_idempotency_key);

  return v_order_id;
end;
$$;

revoke all on function public.create_manual_order_request(uuid, text, text, text, double precision, double precision, double precision, double precision, jsonb, bigint, text) from public;
grant execute on function public.create_manual_order_request(uuid, text, text, text, double precision, double precision, double precision, double precision, jsonb, bigint, text) to authenticated;
