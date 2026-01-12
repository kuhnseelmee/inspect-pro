drop policy if exists inspection_templates_insert on public.inspection_templates;

create policy inspection_templates_insert on public.inspection_templates
  for insert to authenticated
  with check (public.is_org_admin(current_org_id()));