-- Participant-authorized inquiry replies and non-binding structured quotes.

create or replace function public.reply_to_vendor_inquiry(p_inquiry_id uuid, p_body text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'authentication is required' using errcode = '42501'; end if;
  if coalesce(length(trim(p_body)), 0) < 1 or length(trim(p_body)) > 2000 then raise exception 'message must be between 1 and 2000 characters' using errcode = '22023'; end if;
  update public.vendor_inquiries i set status = case when quote is null then 'ANSWERED' else 'QUOTED' end, unread_for_vendor = false, updated_at = now()
  where i.id = p_inquiry_id and exists (select 1 from public.vendors v where v.id = i.vendor_id and v.owner_id = auth.uid());
  if not found then raise exception 'inquiry not found or access denied' using errcode = 'P0002'; end if;
  insert into public.vendor_inquiry_messages (inquiry_id, author_type, body) values (p_inquiry_id, 'VENDOR', trim(p_body));
end;
$$;

create or replace function public.quote_vendor_inquiry(p_inquiry_id uuid, p_item text, p_quantity integer, p_price_kobo bigint, p_expires_in text)
returns void language plpgsql security definer set search_path = public as $$
declare v_quote jsonb;
begin
  if auth.uid() is null then raise exception 'authentication is required' using errcode = '42501'; end if;
  if coalesce(length(trim(p_item)), 0) < 1 or length(trim(p_item)) > 160 or p_quantity < 1 or p_price_kobo < 1 or p_expires_in not in ('15 minutes', '30 minutes', '1 hour') then raise exception 'quote is invalid' using errcode = '22023'; end if;
  v_quote := jsonb_build_object('item', trim(p_item), 'quantity', p_quantity, 'priceMinor', p_price_kobo, 'expiresAt', p_expires_in, 'status', 'pending');
  update public.vendor_inquiries i set quote = v_quote, status = 'QUOTED', unread_for_vendor = false, updated_at = now()
  where i.id = p_inquiry_id and exists (select 1 from public.vendors v where v.id = i.vendor_id and v.owner_id = auth.uid());
  if not found then raise exception 'inquiry not found or access denied' using errcode = 'P0002'; end if;
  insert into public.vendor_inquiry_messages (inquiry_id, author_type, body) values (p_inquiry_id, 'VENDOR', 'Structured quote sent. This is not a payment request or order confirmation.');
end;
$$;

create or replace function public.acknowledge_vendor_inquiry_quote(p_inquiry_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'authentication is required' using errcode = '42501'; end if;
  update public.vendor_inquiries set quote = jsonb_set(quote, '{status}', '"approved"'), updated_at = now()
  where id = p_inquiry_id and buyer_id = auth.uid() and quote is not null and quote ->> 'status' = 'pending';
  if not found then raise exception 'pending quote not found or access denied' using errcode = 'P0002'; end if;
  insert into public.vendor_inquiry_messages (inquiry_id, author_type, body) values (p_inquiry_id, 'BUYER', 'Quote acknowledged. This does not create an order or payment.');
end;
$$;

revoke all on function public.reply_to_vendor_inquiry(uuid, text), public.quote_vendor_inquiry(uuid, text, integer, bigint, text), public.acknowledge_vendor_inquiry_quote(uuid) from public;
grant execute on function public.reply_to_vendor_inquiry(uuid, text), public.quote_vendor_inquiry(uuid, text, integer, bigint, text), public.acknowledge_vendor_inquiry_quote(uuid) to authenticated;
