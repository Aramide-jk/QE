-- Authenticated edits remain RLS-scoped to the owning buyer. Default changes
-- are transactional because each buyer may have only one default location.
create policy "saved_locations_update_own"
  on public.saved_locations for update to authenticated
  using ((select auth.uid()) = buyer_id)
  with check ((select auth.uid()) = buyer_id);

create or replace function public.set_default_saved_location(p_location_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare v_buyer_id uuid;
begin
  select buyer_id into v_buyer_id
    from public.saved_locations where id = p_location_id for update;
  if v_buyer_id is null or v_buyer_id <> auth.uid() then
    raise exception 'Saved location not found';
  end if;
  update public.saved_locations
     set is_default = false, updated_at = now()
   where buyer_id = auth.uid() and id <> p_location_id and is_default;
  update public.saved_locations
     set is_default = true, updated_at = now()
   where id = p_location_id;
end;
$$;

revoke all on function public.set_default_saved_location(uuid) from public;
grant execute on function public.set_default_saved_location(uuid) to authenticated;
