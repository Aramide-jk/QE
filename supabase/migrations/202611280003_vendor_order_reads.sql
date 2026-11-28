-- Read-only vendor-owner access to orders received by that vendor. This does
-- not authorize state transitions, payment, dispatch, refunds, or payouts.

create policy "orders_select_vendor_owner"
  on public.orders for select to authenticated
  using (exists (
    select 1 from public.vendors
    where vendors.id = orders.vendor_id and vendors.owner_id = (select auth.uid())
  ));

create policy "order_lines_select_vendor_owner"
  on public.order_line_snapshots for select to authenticated
  using (exists (
    select 1 from public.orders
    join public.vendors on vendors.id = orders.vendor_id
    where orders.id = order_line_snapshots.order_id and vendors.owner_id = (select auth.uid())
  ));
