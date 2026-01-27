-- Junction table linking inspection findings to work orders
create table if not exists public.inspection_findings_to_work_orders (
  id uuid primary key default gen_random_uuid(),
  inspection_id uuid not null references public.inspections(id) on delete cascade,
  finding_index integer not null check (finding_index >= 0),
  work_order_id uuid references public.work_orders(id) on delete set null,
  work_order_draft_id uuid references public.work_order_drafts(id) on delete set null,

  -- Tracking
  auto_generated boolean default false,
  created_at timestamptz not null default now(),

  -- Constraints
  constraint finding_must_link_to_wo_or_draft check (
    (work_order_id is not null and work_order_draft_id is null) or
    (work_order_id is null and work_order_draft_id is not null)
  ),
  constraint unique_finding unique (inspection_id, finding_index, work_order_id, work_order_draft_id)
);

-- Indexes
create index if not exists inspection_findings_wo_inspection_idx on public.inspection_findings_to_work_orders (inspection_id);
create index if not exists inspection_findings_wo_work_order_idx on public.inspection_findings_to_work_orders (work_order_id) where work_order_id is not null;
create index if not exists inspection_findings_wo_draft_idx on public.inspection_findings_to_work_orders (work_order_draft_id) where work_order_draft_id is not null;

-- RLS policies
alter table public.inspection_findings_to_work_orders enable row level security;

drop policy if exists inspection_findings_wo_select on public.inspection_findings_to_work_orders;
drop policy if exists inspection_findings_wo_insert on public.inspection_findings_to_work_orders;
drop policy if exists inspection_findings_wo_update on public.inspection_findings_to_work_orders;
drop policy if exists inspection_findings_wo_delete on public.inspection_findings_to_work_orders;

-- Allow read for any org member who can see the inspection
create policy inspection_findings_wo_select on public.inspection_findings_to_work_orders
  for select to authenticated
  using (
    exists (
      select 1 from public.inspections i
      where i.id = inspection_id
      and public.is_org_member(i.org_id)
    )
  );

-- Allow insert for authenticated users
create policy inspection_findings_wo_insert on public.inspection_findings_to_work_orders
  for insert to authenticated
  with check (
    exists (
      select 1 from public.inspections i
      where i.id = inspection_id
      and public.is_org_member(i.org_id)
    )
  );

-- Allow update for admins only
create policy inspection_findings_wo_update on public.inspection_findings_to_work_orders
  for update to authenticated
  using (
    exists (
      select 1 from public.inspections i
      where i.id = inspection_id
      and public.is_org_admin(i.org_id)
    )
  );

-- Allow delete for admins only
create policy inspection_findings_wo_delete on public.inspection_findings_to_work_orders
  for delete to authenticated
  using (
    exists (
      select 1 from public.inspections i
      where i.id = inspection_id
      and public.is_org_admin(i.org_id)
    )
  );

grant select, insert, update, delete on public.inspection_findings_to_work_orders to authenticated;

-- Comment
comment on table public.inspection_findings_to_work_orders is 'Links specific inspection findings to generated work orders or drafts';
