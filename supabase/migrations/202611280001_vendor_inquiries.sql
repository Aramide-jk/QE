-- Authenticated buyer-to-vendor inquiries. This replaces the legacy public
-- inquiry endpoints; quotes remain non-payment requests and do not create orders.

create table if not exists public.vendor_inquiries (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.vendors (id) on delete restrict,
  buyer_id uuid not null references public.profiles (id) on delete restrict,
  conversation_key text not null,
  buyer_name_snapshot text not null,
  status text not null default 'AWAITING_QUOTE',
  quote jsonb,
  unread_for_vendor boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (vendor_id, buyer_id),
  constraint vendor_inquiries_status_known check (status in ('AWAITING_QUOTE', 'QUOTED', 'ANSWERED')),
  constraint vendor_inquiries_conversation_key_present check (length(trim(conversation_key)) between 1 and 255)
);

create table if not exists public.vendor_inquiry_messages (
  id uuid primary key default gen_random_uuid(),
  inquiry_id uuid not null references public.vendor_inquiries (id) on delete cascade,
  author_type text not null,
  body text not null,
  created_at timestamptz not null default now(),
  constraint vendor_inquiry_messages_author_known check (author_type in ('BUYER', 'VENDOR')),
  constraint vendor_inquiry_messages_body_present check (length(trim(body)) between 1 and 2000)
);

create index if not exists vendor_inquiries_vendor_updated_idx on public.vendor_inquiries (vendor_id, updated_at desc);
create index if not exists vendor_inquiries_buyer_updated_idx on public.vendor_inquiries (buyer_id, updated_at desc);
create index if not exists vendor_inquiry_messages_inquiry_created_idx on public.vendor_inquiry_messages (inquiry_id, created_at);

alter table public.vendor_inquiries enable row level security;
alter table public.vendor_inquiry_messages enable row level security;

create policy "vendor_inquiries_select_participants"
  on public.vendor_inquiries for select to authenticated
  using (
    buyer_id = (select auth.uid())
    or exists (select 1 from public.vendors where vendors.id = vendor_inquiries.vendor_id and vendors.owner_id = (select auth.uid()))
  );

create policy "vendor_inquiry_messages_select_participants"
  on public.vendor_inquiry_messages for select to authenticated
  using (exists (select 1 from public.vendor_inquiries where vendor_inquiries.id = vendor_inquiry_messages.inquiry_id));

create or replace function public.create_buyer_inquiry_message(
  p_vendor_id uuid,
  p_conversation_key text,
  p_body text
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_buyer_id uuid := auth.uid();
  v_inquiry_id uuid;
  v_buyer_name text;
begin
  if v_buyer_id is null then raise exception 'authentication is required' using errcode = '42501'; end if;
  if coalesce(length(trim(p_body)), 0) < 1 or length(trim(p_body)) > 2000 then raise exception 'message must be between 1 and 2000 characters' using errcode = '22023'; end if;
  if coalesce(length(trim(p_conversation_key)), 0) < 1 or length(trim(p_conversation_key)) > 255 then raise exception 'conversation key is invalid' using errcode = '22023'; end if;
  if not exists (select 1 from public.vendors where id = p_vendor_id and verification_status = 'APPROVED' and is_active and is_open) then raise exception 'vendor is unavailable' using errcode = 'P0002'; end if;
  select full_name into v_buyer_name from public.profiles where id = v_buyer_id;
  insert into public.vendor_inquiries (vendor_id, buyer_id, conversation_key, buyer_name_snapshot)
  values (p_vendor_id, v_buyer_id, trim(p_conversation_key), coalesce(nullif(v_buyer_name, ''), 'Campus Student'))
  on conflict (vendor_id, buyer_id) do update
    set updated_at = now(), unread_for_vendor = true,
        status = case when vendor_inquiries.quote is null then 'AWAITING_QUOTE' else vendor_inquiries.status end
  returning id into v_inquiry_id;
  insert into public.vendor_inquiry_messages (inquiry_id, author_type, body)
  values (v_inquiry_id, 'BUYER', trim(p_body));
  return v_inquiry_id;
end;
$$;

revoke all on function public.create_buyer_inquiry_message(uuid, text, text) from public;
grant execute on function public.create_buyer_inquiry_message(uuid, text, text) to authenticated;
