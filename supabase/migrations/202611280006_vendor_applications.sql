-- Pending vendor applications. Submission never creates an active vendor,
-- assigns a vendor role, stores settlement data, or activates gas service.

create table if not exists public.vendor_applications (
  id uuid primary key default gen_random_uuid(),
  applicant_id uuid not null references public.profiles(id) on delete restrict,
  campus_id uuid not null references public.campuses(id) on delete restrict,
  business_name text not null,
  category text not null,
  address_text text not null,
  contact_phone text not null,
  description text not null,
  status text not null default 'PENDING',
  review_reason text,
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint vendor_applications_status_known check (status in ('PENDING','APPROVED','REJECTED')),
  constraint vendor_applications_category_known check (category in ('FOOD_AND_DRINKS','GROCERIES_AND_SHOPS','PHARMACY','COOKING_GAS_REFILL','LAUNDRY_AND_DRY_CLEANING'))
);
alter table public.vendor_applications enable row level security;
create policy "vendor_applications_select_applicant_or_admin" on public.vendor_applications for select to authenticated using (applicant_id = auth.uid() or exists (select 1 from public.profiles where id = auth.uid() and 'SUPER_ADMIN' = any(roles)));

create or replace function public.submit_vendor_application(p_campus_id uuid, p_business_name text, p_category text, p_address_text text, p_contact_phone text, p_description text)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  if auth.uid() is null then raise exception 'authentication is required' using errcode = '42501'; end if;
  if coalesce(length(trim(p_business_name)),0) < 2 or coalesce(length(trim(p_address_text)),0) < 3 or coalesce(length(trim(p_contact_phone)),0) < 6 or coalesce(length(trim(p_description)),0) < 3 then raise exception 'application details are incomplete' using errcode = '22023'; end if;
  if not exists(select 1 from public.campuses where id=p_campus_id and is_active) then raise exception 'campus is unavailable' using errcode='P0002'; end if;
  insert into public.vendor_applications(applicant_id,campus_id,business_name,category,address_text,contact_phone,description)
  values(auth.uid(),p_campus_id,trim(p_business_name),p_category,trim(p_address_text),trim(p_contact_phone),trim(p_description)) returning id into v_id;
  return v_id;
end; $$;
revoke all on function public.submit_vendor_application(uuid,text,text,text,text,text) from public;
grant execute on function public.submit_vendor_application(uuid,text,text,text,text,text) to authenticated;
