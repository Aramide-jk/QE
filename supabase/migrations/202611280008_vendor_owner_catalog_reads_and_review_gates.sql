-- Complete vendor-owner catalog management without widening public discovery.
-- Pharmacy, gas, and laundry require separate compliance or rollout approval.

create policy "catalog_items_read_own_vendor"
  on public.catalog_items for select
  to authenticated
  using (
    exists (
      select 1 from public.vendors
      where vendors.id = catalog_items.vendor_id
        and vendors.owner_id = auth.uid()
    )
  );

create or replace function public.review_vendor_application(p_application_id uuid, p_approved boolean, p_reason text)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  a public.vendor_applications%rowtype;
  v_vendor_id uuid;
  v_slug text;
begin
  if not exists (
    select 1 from public.profiles
    where id = auth.uid() and 'SUPER_ADMIN' = any(roles)
  ) then
    raise exception 'administrator access required' using errcode = '42501';
  end if;

  select * into a from public.vendor_applications
  where id = p_application_id and status = 'PENDING'
  for update;
  if not found then
    raise exception 'pending application not found' using errcode = 'P0002';
  end if;

  if not p_approved then
    update public.vendor_applications
    set status = 'REJECTED', review_reason = nullif(trim(p_reason), ''),
        reviewed_by = auth.uid(), reviewed_at = now(), updated_at = now()
    where id = a.id;
    return null;
  end if;

  if a.category in ('PHARMACY', 'COOKING_GAS_REFILL', 'LAUNDRY_AND_DRY_CLEANING') then
    raise exception 'this service requires a separate compliance or rollout approval'
      using errcode = '22023';
  end if;

  v_slug := lower(regexp_replace(trim(a.business_name), '[^a-zA-Z0-9]+', '-', 'g'));
  v_slug := trim(both '-' from v_slug) || '-' || substr(replace(a.id::text, '-', ''), 1, 6);

  insert into public.vendors (
    owner_id, campus_id, slug, name, category, verification_status,
    is_active, is_open, auto_accept_orders, address_text
  ) values (
    a.applicant_id, a.campus_id, v_slug, a.business_name, a.category,
    'APPROVED', true, true, false, a.address_text
  ) returning id into v_vendor_id;

  update public.vendor_applications
  set status = 'APPROVED', review_reason = nullif(trim(p_reason), ''),
      reviewed_by = auth.uid(), reviewed_at = now(), updated_at = now()
  where id = a.id;
  update public.profiles
  set roles = array(select distinct unnest(roles || array['VENDOR_OWNER'])),
      active_role = 'VENDOR_OWNER', updated_at = now()
  where id = a.applicant_id;
  return v_vendor_id;
end;
$$;

