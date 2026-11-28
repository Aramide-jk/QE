-- Limited self-service profile update. Role and privilege fields remain
-- unreachable from browsers and can only be changed by approved operations.

create or replace function public.update_own_profile(
  p_full_name text,
  p_phone text
)
returns public.profiles
language plpgsql
security definer
set search_path = public
as $$
declare
  v_profile public.profiles;
begin
  if auth.uid() is null then
    raise exception 'authentication is required' using errcode = '42501';
  end if;
  if coalesce(length(trim(p_full_name)), 0) < 1 or length(trim(p_full_name)) > 120 then
    raise exception 'a full name between 1 and 120 characters is required' using errcode = '22023';
  end if;
  if p_phone is not null and length(trim(p_phone)) > 32 then
    raise exception 'phone must be at most 32 characters' using errcode = '22023';
  end if;

  update public.profiles
  set full_name = trim(p_full_name),
      phone = nullif(trim(coalesce(p_phone, '')), ''),
      updated_at = now()
  where id = auth.uid()
  returning * into v_profile;

  if not found then
    raise exception 'profile not found' using errcode = 'P0002';
  end if;
  return v_profile;
end;
$$;

revoke all on function public.update_own_profile(text, text) from public;
grant execute on function public.update_own_profile(text, text) to authenticated;
