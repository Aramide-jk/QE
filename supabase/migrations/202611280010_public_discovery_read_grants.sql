-- PostgREST first requires table privileges, then applies RLS policies.
-- This enables only public discovery reads already constrained by the policies
-- established in 202611270002_campuses_vendors_catalog.sql. It grants no
-- insert, update, delete, approval, payment, dispatch, or financial access.

grant select on table
  public.campuses,
  public.service_zones,
  public.vendors,
  public.catalog_items,
  public.catalog_option_groups,
  public.catalog_options
to anon, authenticated;
