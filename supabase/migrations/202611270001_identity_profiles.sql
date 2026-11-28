-- QuickErrand's initial Supabase identity boundary.
-- Apply through the Supabase CLI or SQL Editor only after reviewing the project
-- settings. This is additive and intentionally excludes financial, dispatch,
-- and regulated-service capabilities.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  phone text,
  roles text[] not null default array['BUYER']::text[],
  active_role text not null default 'BUYER',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_roles_not_empty check (cardinality(roles) > 0),
  constraint profiles_active_role_is_granted check (active_role = any (roles)),
  constraint profiles_roles_are_known check (
    roles <@ array['BUYER', 'RUNNER', 'VENDOR_OWNER', 'VENDOR_STAFF', 'SUPER_ADMIN']::text[]
  )
);

alter table public.profiles enable row level security;

-- Identity holders can read their own profile. Role assignment is deliberately
-- not client-writable: it remains an approved operations decision.
create policy "profiles_select_own"
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

create or replace function public.create_profile_for_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    nullif(new.raw_user_meta_data ->> 'phone', '')
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

revoke all on function public.create_profile_for_new_auth_user() from public;

drop trigger if exists on_auth_user_created_create_profile on auth.users;
create trigger on_auth_user_created_create_profile
  after insert on auth.users
  for each row execute procedure public.create_profile_for_new_auth_user();

-- Keep mutation through an audited server-side administration workflow. There
-- is intentionally no INSERT, UPDATE, or DELETE client RLS policy here.
