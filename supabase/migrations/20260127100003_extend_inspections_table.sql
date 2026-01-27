-- Extend inspections table with work order generation settings

alter table public.inspections
  add column if not exists work_orders_generated boolean default false;

alter table public.inspections
  add column if not exists auto_work_order_settings jsonb default '{
    "enabled": true,
    "severity_threshold": "medium",
    "auto_approve_low_priority": false
  }'::jsonb;

-- Index for querying inspections ready for work order generation
create index if not exists inspections_wo_generation_idx
  on public.inspections (org_id, status, work_orders_generated)
  where status = 'completed' and work_orders_generated = false;

-- Comments
comment on column public.inspections.work_orders_generated is 'Tracks whether work orders have been generated from this inspection';
comment on column public.inspections.auto_work_order_settings is 'Settings for automatic work order generation from findings';
