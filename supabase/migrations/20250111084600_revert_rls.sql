-- Revert to proper org-scoped RLS since app now includes org_id automatically
drop policy if exists properties_select on public.properties;

create policy properties_select on public.properties
  for select to authenticated
  using (org_id = current_org_id());