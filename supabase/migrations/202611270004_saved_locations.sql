-- Buyer-owned saved delivery locations. Apply after 202611270002.
-- These records are not service-zone authorization and do not enable dispatch.

create table if not exists public.saved_locations (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid not null references public.profiles (id) on delete cascade,
  campus_id uuid not null references public.campuses (id) on delete restrict,
  label text not null,
  address_text text not null,
  location extensions.geography(POINT, 4326) not null,
  access_notes text,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint saved_locations_label_present check (length(trim(label)) between 1 and 80),
  constraint saved_locations_address_present check (length(trim(address_text)) between 1 and 500)
);

create index if not exists saved_locations_buyer_created_idx
  on public.saved_locations (buyer_id, is_default desc, created_at desc);

create unique index if not exists saved_locations_one_default_per_buyer_idx
  on public.saved_locations (buyer_id)
  where is_default;

alter table public.saved_locations enable row level security;

create policy "saved_locations_select_own"
  on public.saved_locations for select to authenticated
  using ((select auth.uid()) = buyer_id);

create policy "saved_locations_insert_own"
  on public.saved_locations for insert to authenticated
  with check ((select auth.uid()) = buyer_id);

create policy "saved_locations_delete_own"
  on public.saved_locations for delete to authenticated
  using ((select auth.uid()) = buyer_id);
