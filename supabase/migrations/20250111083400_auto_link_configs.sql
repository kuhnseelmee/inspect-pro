create table if not exists public.auto_link_configs (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references public.organizations(id) on delete cascade default public.current_org_id(),
  name text not null,
  description text,
  entity_type text not null,
  source_field text not null,
  target_entity_type text not null,
  target_field text not null,
  match_algorithm text not null default 'exact',
  confidence_threshold numeric not null default 0.8,
  is_active boolean not null default true,
  usage_count integer not null default 0,
  success_rate numeric default 0,
  created_by uuid references auth.users(id) on delete set null,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now()
);

create index if not exists auto_link_configs_org_active_idx on public.auto_link_configs (org_id, is_active);
create index if not exists auto_link_configs_entity_type_idx on public.auto_link_configs (entity_type);

create trigger set_updated_date_auto_link_configs
before update on public.auto_link_configs
for each row execute function public.set_updated_date();

alter table public.auto_link_configs enable row level security;

drop policy if exists auto_link_configs_select on public.auto_link_configs;
drop policy if exists auto_link_configs_insert on public.auto_link_configs;
drop policy if exists auto_link_configs_update on public.auto_link_configs;
drop policy if exists auto_link_configs_delete on public.auto_link_configs;

create policy auto_link_configs_select on public.auto_link_configs
  for select to authenticated
  using (true);

create policy auto_link_configs_insert on public.auto_link_configs
  for insert to authenticated
  with check (true);

create policy auto_link_configs_update on public.auto_link_configs
  for update to authenticated
  using (true)
  with check (true);

create policy auto_link_configs_delete on public.auto_link_configs
  for delete to authenticated
  using (true);