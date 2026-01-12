create table if not exists public.maintenance_reminder_configs (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references public.organizations(id) on delete cascade default public.current_org_id(),
  name text not null,
  description text,
  trigger_type text not null,
  trigger_conditions jsonb not null default '{}'::jsonb,
  reminder_schedule jsonb not null default '{}'::jsonb,
  notification_channels jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  last_run_at timestamptz,
  next_run_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now()
);

create index if not exists maintenance_reminder_configs_org_active_idx on public.maintenance_reminder_configs (org_id, is_active);
create index if not exists maintenance_reminder_configs_type_idx on public.maintenance_reminder_configs (trigger_type);
create index if not exists maintenance_reminder_configs_next_run_idx on public.maintenance_reminder_configs (next_run_at) where next_run_at is not null;

create trigger set_updated_date_maintenance_reminder_configs
before update on public.maintenance_reminder_configs
for each row execute function public.set_updated_date();

alter table public.maintenance_reminder_configs enable row level security;

drop policy if exists maintenance_reminder_configs_select on public.maintenance_reminder_configs;
drop policy if exists maintenance_reminder_configs_insert on public.maintenance_reminder_configs;
drop policy if exists maintenance_reminder_configs_update on public.maintenance_reminder_configs;
drop policy if exists maintenance_reminder_configs_delete on public.maintenance_reminder_configs;

create policy maintenance_reminder_configs_select on public.maintenance_reminder_configs
  for select to authenticated
  using (true);

create policy maintenance_reminder_configs_insert on public.maintenance_reminder_configs
  for insert to authenticated
  with check (true);

create policy maintenance_reminder_configs_update on public.maintenance_reminder_configs
  for update to authenticated
  using (true)
  with check (true);

create policy maintenance_reminder_configs_delete on public.maintenance_reminder_configs
  for delete to authenticated
  using (true);