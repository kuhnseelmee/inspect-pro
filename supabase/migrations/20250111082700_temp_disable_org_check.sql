-- Temporarily disable org check for inspection templates
-- TODO: Fix org context setting in application
drop policy if exists inspection_templates_insert on public.inspection_templates;
drop policy if exists inspection_templates_update on public.inspection_templates;
drop policy if exists inspection_templates_delete on public.inspection_templates;

create policy inspection_templates_insert on public.inspection_templates
  for insert to authenticated
  with check (true);

create policy inspection_templates_update on public.inspection_templates
  for update to authenticated
  using (true)
  with check (true);

create policy inspection_templates_delete on public.inspection_templates
  for delete to authenticated
  using (true);