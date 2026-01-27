-- Work Order Drafts table for AI-generated work orders pending review
create table if not exists public.work_order_drafts (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade default public.current_org_id(),

  -- Source tracking
  source_type text not null check (source_type in ('inspection', 'document', 'maintenance_schedule')),
  source_id uuid not null,

  -- Draft work order data (complete work order ready to create)
  draft_data jsonb not null,

  -- AI analysis
  ai_analysis jsonb,
  extraction_metadata jsonb,

  -- Review workflow
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'merged')),
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  rejection_reason text,

  created_at timestamptz not null default now(),
  expires_at timestamptz,

  -- Indexes
  constraint work_order_drafts_expires_check check (expires_at > created_at)
);

-- Indexes for performance
create index if not exists work_order_drafts_org_status_idx on public.work_order_drafts (org_id, status);
create index if not exists work_order_drafts_source_idx on public.work_order_drafts (source_type, source_id);
create index if not exists work_order_drafts_created_idx on public.work_order_drafts (created_at desc);
create index if not exists work_order_drafts_expires_idx on public.work_order_drafts (expires_at) where status = 'pending';

-- RLS policies
alter table public.work_order_drafts enable row level security;

drop policy if exists work_order_drafts_select on public.work_order_drafts;
drop policy if exists work_order_drafts_insert on public.work_order_drafts;
drop policy if exists work_order_drafts_update on public.work_order_drafts;
drop policy if exists work_order_drafts_delete on public.work_order_drafts;

create policy work_order_drafts_select on public.work_order_drafts
  for select to authenticated
  using (public.is_org_member(org_id));

create policy work_order_drafts_insert on public.work_order_drafts
  for insert to authenticated
  with check (public.is_org_member(org_id));

create policy work_order_drafts_update on public.work_order_drafts
  for update to authenticated
  using (public.is_org_admin(org_id))
  with check (public.is_org_admin(org_id));

create policy work_order_drafts_delete on public.work_order_drafts
  for delete to authenticated
  using (public.is_org_admin(org_id));

-- Grant permissions
grant select, insert, update, delete on public.work_order_drafts to authenticated;
