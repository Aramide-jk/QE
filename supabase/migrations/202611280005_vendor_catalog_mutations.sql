-- Vendor-owner catalog mutation boundary. This does not approve vendors,
-- activate specialist services, change service zones, or create financial data.

create or replace function public.create_vendor_catalog_item(
  p_vendor_id uuid,
  p_name text,
  p_description text,
  p_price_kobo bigint,
  p_image_url text,
  p_is_available boolean,
  p_stock integer
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_item_id uuid;
begin
  if auth.uid() is null then
    raise exception 'authentication is required' using errcode = '42501';
  end if;
  if coalesce(length(trim(p_name)), 0) < 1 or length(trim(p_name)) > 160 then
    raise exception 'name must be between 1 and 160 characters' using errcode = '22023';
  end if;
  if p_description is not null and length(trim(p_description)) > 2000 then
    raise exception 'description must be at most 2000 characters' using errcode = '22023';
  end if;
  if p_image_url is not null and length(trim(p_image_url)) > 2048 then
    raise exception 'image URL must be at most 2048 characters' using errcode = '22023';
  end if;
  if p_price_kobo is null or p_price_kobo < 0 or p_price_kobo > 1000000000 then
    raise exception 'price is outside the supported range' using errcode = '22023';
  end if;
  if p_stock is not null and p_stock < 0 then
    raise exception 'stock cannot be negative' using errcode = '22023';
  end if;
  if not exists (
    select 1 from public.vendors
    where id = p_vendor_id
      and owner_id = auth.uid()
      and verification_status = 'APPROVED'
      and is_active = true
  ) then
    raise exception 'approved vendor ownership is required' using errcode = '42501';
  end if;

  insert into public.catalog_items (
    vendor_id, name, description, price_kobo, image_url, is_available, stock
  ) values (
    p_vendor_id, trim(p_name), nullif(trim(p_description), ''), p_price_kobo,
    nullif(trim(p_image_url), ''), coalesce(p_is_available, false), p_stock
  ) returning id into v_item_id;
  return v_item_id;
end;
$$;

create or replace function public.update_vendor_catalog_item(
  p_item_id uuid,
  p_name text,
  p_description text,
  p_price_kobo bigint,
  p_image_url text,
  p_is_available boolean,
  p_stock integer
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'authentication is required' using errcode = '42501';
  end if;
  if p_name is not null and (length(trim(p_name)) < 1 or length(trim(p_name)) > 160) then
    raise exception 'name must be between 1 and 160 characters' using errcode = '22023';
  end if;
  if p_description is not null and length(trim(p_description)) > 2000 then
    raise exception 'description must be at most 2000 characters' using errcode = '22023';
  end if;
  if p_image_url is not null and length(trim(p_image_url)) > 2048 then
    raise exception 'image URL must be at most 2048 characters' using errcode = '22023';
  end if;
  if p_price_kobo is not null and (p_price_kobo < 0 or p_price_kobo > 1000000000) then
    raise exception 'price is outside the supported range' using errcode = '22023';
  end if;
  if p_stock is not null and p_stock < 0 then
    raise exception 'stock cannot be negative' using errcode = '22023';
  end if;

  update public.catalog_items item
  set name = coalesce(trim(p_name), item.name),
      description = coalesce(trim(p_description), item.description),
      price_kobo = coalesce(p_price_kobo, item.price_kobo),
      image_url = coalesce(trim(p_image_url), item.image_url),
      is_available = coalesce(p_is_available, item.is_available),
      stock = coalesce(p_stock, item.stock),
      updated_at = now()
  where item.id = p_item_id
    and exists (
      select 1 from public.vendors
      where vendors.id = item.vendor_id
        and vendors.owner_id = auth.uid()
        and vendors.verification_status = 'APPROVED'
        and vendors.is_active = true
    );
  if not found then
    raise exception 'catalog item not found or access denied' using errcode = 'P0002';
  end if;
end;
$$;

create or replace function public.delete_vendor_catalog_item(p_item_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_vendor_id uuid;
begin
  if auth.uid() is null then
    raise exception 'authentication is required' using errcode = '42501';
  end if;
  select vendor_id into v_vendor_id from public.catalog_items where id = p_item_id;
  if v_vendor_id is null or not exists (
    select 1 from public.vendors
    where id = v_vendor_id
      and owner_id = auth.uid()
      and verification_status = 'APPROVED'
      and is_active = true
  ) then
    raise exception 'catalog item not found or access denied' using errcode = 'P0002';
  end if;
  if exists (select 1 from public.order_line_snapshots where catalog_item_id = p_item_id) then
    raise exception 'catalog item has order history and cannot be deleted' using errcode = '23503';
  end if;
  delete from public.catalog_items where id = p_item_id;
end;
$$;

revoke all on function public.create_vendor_catalog_item(uuid, text, text, bigint, text, boolean, integer) from public;
revoke all on function public.update_vendor_catalog_item(uuid, text, text, bigint, text, boolean, integer) from public;
revoke all on function public.delete_vendor_catalog_item(uuid) from public;
grant execute on function public.create_vendor_catalog_item(uuid, text, text, bigint, text, boolean, integer) to authenticated;
grant execute on function public.update_vendor_catalog_item(uuid, text, text, bigint, text, boolean, integer) to authenticated;
grant execute on function public.delete_vendor_catalog_item(uuid) to authenticated;
