-- Pending runner applications. This slice deliberately excludes identity
-- documents, live location, dispatch offers, earnings, and payout accounts.

create table if not exists public.runner_applications (
  id uuid primary key default gen_random_uuid(),
  applicant_id uuid not null references public.profiles(id) on delete restrict,
  campus_id uuid not null references public.campuses(id) on delete restrict,
  vehicle_type text not null,
  standard_services text[] not null,
  gas_interest boolean not null default false,
  safety_acknowledged boolean not null default false,
  status text not null default 'PENDING',
  review_reason text,
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint runner_applications_vehicle_known check (
    vehicle_type in ('WALKER', 'BICYCLE', 'MOTORCYCLE', 'CAR')
  ),
  constraint runner_applications_status_known check (
    status in ('PENDING', 'APPROVED', 'REJECTED')
  ),
  constraint runner_applications_services_present check (
    cardinality(standard_services) > 0
    and standard_services <@ array['FOOD', 'GROCERIES', 'SEND_PACKAGE', 'CUSTOM_ERRAND']::text[]
  )
);

create unique index if not exists runner_applications_one_pending_per_applicant
  on public.runner_applications (applicant_id) where status = 'PENDING';

alter table public.runner_applications enable row level security;

create policy "runner_applications_select_applicant_or_admin"
  on public.runner_applications for select to authenticated
  using (
    applicant_id = auth.uid()
    or exists (
      select 1 from public.profiles
      where id = auth.uid() and 'SUPER_ADMIN' = any(roles)
    )
  );

create or replace function public.submit_runner_application(
  p_campus_id uuid,
  p_vehicle_type text,
  p_standard_services text[],
  p_gas_interest boolean,
  p_safety_acknowledged boolean
)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  if auth.uid() is null then
    raise exception 'authentication is required' using errcode = '42501';
  end if;
  if not exists (select 1 from public.campuses where id = p_campus_id and is_active) then
    raise exception 'campus is unavailable' using errcode = 'P0002';
  end if;
  if p_vehicle_type not in ('WALKER', 'BICYCLE', 'MOTORCYCLE', 'CAR') then
    raise exception 'vehicle type is invalid' using errcode = '22023';
  end if;
  if coalesce(cardinality(p_standard_services), 0) = 0
    or not p_standard_services <@ array['FOOD', 'GROCERIES', 'SEND_PACKAGE', 'CUSTOM_ERRAND']::text[] then
    raise exception 'choose one or more standard services' using errcode = '22023';
  end if;
  if p_gas_interest and not p_safety_acknowledged then
    raise exception 'gas interest requires safety acknowledgement' using errcode = '22023';
  end if;

  select id into v_id from public.runner_applications
  where applicant_id = auth.uid() and status = 'PENDING';
  if v_id is not null then return v_id; end if;

  insert into public.runner_applications (
    applicant_id, campus_id, vehicle_type, standard_services,
    gas_interest, safety_acknowledged
  ) values (
    auth.uid(), p_campus_id, p_vehicle_type, p_standard_services,
    coalesce(p_gas_interest, false), coalesce(p_safety_acknowledged, false)
  ) returning id into v_id;
  return v_id;
end;
$$;

create or replace function public.review_runner_application(
  p_application_id uuid,
  p_approved boolean,
  p_reason text
)
returns void language plpgsql security definer set search_path = public as $$
declare a public.runner_applications%rowtype;
begin
  if not exists (
    select 1 from public.profiles
    where id = auth.uid() and 'SUPER_ADMIN' = any(roles)
  ) then
    raise exception 'administrator access required' using errcode = '42501';
  end if;
  select * into a from public.runner_applications
  where id = p_application_id and status = 'PENDING' for update;
  if not found then
    raise exception 'pending runner application not found' using errcode = 'P0002';
  end if;

  update public.runner_applications
  set status = case when p_approved then 'APPROVED' else 'REJECTED' end,
      review_reason = nullif(trim(p_reason), ''), reviewed_by = auth.uid(),
      reviewed_at = now(), updated_at = now()
  where id = a.id;

  if p_approved then
    update public.profiles
    set roles = array(select distinct unnest(roles || array['RUNNER'])),
        active_role = 'RUNNER', updated_at = now()
    where id = a.applicant_id;
  end if;
end;
$$;

revoke all on function public.submit_runner_application(uuid, text, text[], boolean, boolean) from public;
revoke all on function public.review_runner_application(uuid, boolean, text) from public;
grant execute on function public.submit_runner_application(uuid, text, text[], boolean, boolean) to authenticated;
grant execute on function public.review_runner_application(uuid, boolean, text) to authenticated;
