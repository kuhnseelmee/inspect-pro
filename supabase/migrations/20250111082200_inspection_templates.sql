create table if not exists public.inspection_templates (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  inspection_type text not null default 'routine',
  property_types jsonb not null default '[]'::jsonb,
  areas jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  version integer not null default 1,
  created_by uuid references auth.users(id) on delete set null,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now()
);

create index if not exists inspection_templates_inspection_type_idx on public.inspection_templates (inspection_type);
create index if not exists inspection_templates_active_idx on public.inspection_templates (is_active);
create index if not exists inspection_templates_property_types_gin_idx on public.inspection_templates using gin (property_types);

create trigger set_updated_date_inspection_templates
before update on public.inspection_templates
for each row execute function public.set_updated_date();

alter table public.inspection_templates enable row level security;

drop policy if exists inspection_templates_select on public.inspection_templates;
drop policy if exists inspection_templates_insert on public.inspection_templates;
drop policy if exists inspection_templates_update on public.inspection_templates;
drop policy if exists inspection_templates_delete on public.inspection_templates;

create policy inspection_templates_select on public.inspection_templates
  for select to authenticated
  using (true);

create policy inspection_templates_insert on public.inspection_templates
  for insert to authenticated
  with check (public.is_org_admin(current_org_id()));

create policy inspection_templates_update on public.inspection_templates
  for update to authenticated
  using (public.is_org_admin(current_org_id()))
  with check (public.is_org_admin(current_org_id()));

create policy inspection_templates_delete on public.inspection_templates
  for delete to authenticated
  using (public.is_org_admin(current_org_id()));