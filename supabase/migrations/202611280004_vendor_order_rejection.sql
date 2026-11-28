-- A vendor owner may reject only a pending manual request. No acceptance or
-- fulfilment transition is enabled while payment and dispatch are unavailable.

alter table public.orders add column if not exists rejection_reason text;

create or replace function public.reject_pending_vendor_order(p_order_id uuid, p_reason text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'authentication is required' using errcode = '42501'; end if;
  if coalesce(length(trim(p_reason)), 0) < 1 or length(trim(p_reason)) > 500 then raise exception 'a rejection reason between 1 and 500 characters is required' using errcode = '22023'; end if;
  update public.orders o set status = 'REJECTED', rejection_reason = trim(p_reason), updated_at = now(), version = version + 1
  where o.id = p_order_id and o.status = 'AWAITING_VENDOR_CONFIRMATION'
    and exists (select 1 from public.vendors v where v.id = o.vendor_id and v.owner_id = auth.uid());
  if not found then raise exception 'pending order not found or access denied' using errcode = 'P0002'; end if;
  insert into public.order_events (order_id, actor_id, actor_type, event_type, reason, correlation_id)
  values (p_order_id, auth.uid(), 'VENDOR', 'ORDER_REJECTED', trim(p_reason), gen_random_uuid()::text);
end;
$$;

revoke all on function public.reject_pending_vendor_order(uuid, text) from public;
grant execute on function public.reject_pending_vendor_order(uuid, text) to authenticated;
