create table if not exists public.work_orders (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade default public.current_org_id(),
  work_order_number text,
  title text,
  description text,
  property_id uuid,
  category text,
  priority text,
  status text,
  assigned_contractor_id uuid,
  scheduled_date timestamptz,
  estimated_cost numeric,
  budget_code text,
  requires_tenant_notice boolean not null default false,
  send_to_all_staff_emails boolean not null default false,
  access_instructions text,
  notes text,
  document_ids jsonb not null default '[]'::jsonb,
  recurrence_pattern jsonb,
  ai_summary text,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now()
);

create index if not exists work_orders_org_created_date_idx on public.work_orders (org_id, created_date desc);
create index if not exists work_orders_org_status_idx on public.work_orders (org_id, status);
create index if not exists work_orders_org_priority_idx on public.work_orders (org_id, priority);
create index if not exists work_orders_org_property_idx on public.work_orders (org_id, property_id);
create index if not exists work_orders_org_contractor_idx on public.work_orders (org_id, assigned_contractor_id);

create trigger set_updated_date_work_orders
before update on public.work_orders
for each row execute function public.set_updated_date();

alter table public.work_orders enable row level security;

drop policy if exists work_orders_select on public.work_orders;
drop policy if exists work_orders_insert on public.work_orders;
drop policy if exists work_orders_update on public.work_orders;
drop policy if exists work_orders_delete on public.work_orders;

create policy work_orders_select on public.work_orders
  for select to authenticated
  using (public.is_org_member(org_id));

create policy work_orders_insert on public.work_orders
  for insert to authenticated
  with check (public.is_org_admin(org_id));

create policy work_orders_update on public.work_orders
  for update to authenticated
  using (public.is_org_admin(org_id))
  with check (public.is_org_admin(org_id));

create policy work_orders_delete on public.work_orders
  for delete to authenticated
  using (public.is_org_admin(org_id));
