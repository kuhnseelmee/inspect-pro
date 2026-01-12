create table if not exists public.custom_entity_types (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references public.organizations(id) on delete cascade default public.current_org_id(),
  name text not null,
  display_name text not null,
  description text,
  icon text,
  color text,
  fields jsonb not null default '[]'::jsonb,
  relationships jsonb not null default '[]'::jsonb,
  is_system boolean not null default false,
  is_active boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now()
);

create index if not exists custom_entity_types_org_active_idx on public.custom_entity_types (org_id, is_active);
create index if not exists custom_entity_types_system_idx on public.custom_entity_types (is_system);

create trigger set_updated_date_custom_entity_types
before update on public.custom_entity_types
for each row execute function public.set_updated_date();

alter table public.custom_entity_types enable row level security;

drop policy if exists custom_entity_types_select on public.custom_entity_types;
drop policy if exists custom_entity_types_insert on public.custom_entity_types;
drop policy if exists custom_entity_types_update on public.custom_entity_types;
drop policy if exists custom_entity_types_delete on public.custom_entity_types;

create policy custom_entity_types_select on public.custom_entity_types
  for select to authenticated
  using (true);

create policy custom_entity_types_insert on public.custom_entity_types
  for insert to authenticated
  with check (true);

create policy custom_entity_types_update on public.custom_entity_types
  for update to authenticated
  using (true)
  with check (true);

create policy custom_entity_types_delete on public.custom_entity_types
  for delete to authenticated
  using (true);