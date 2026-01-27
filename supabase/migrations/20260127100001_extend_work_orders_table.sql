-- Extend work_orders table with integration fields

-- Link to source entities
alter table public.work_orders
  add column if not exists inspection_id uuid references public.inspections(id) on delete set null;

alter table public.work_orders
  add column if not exists source_document_id uuid references public.documents(id) on delete set null;

alter table public.work_orders
  add column if not exists maintenance_schedule_id uuid references public.work_orders(id) on delete set null;

-- Draft/approval workflow
alter table public.work_orders
  add column if not exists draft_status text default 'approved'
  check (draft_status in ('draft', 'pending_review', 'approved', 'rejected'));

alter table public.work_orders
  add column if not exists auto_generated boolean default false;

alter table public.work_orders
  add column if not exists generation_source text
  check (generation_source is null or generation_source in ('inspection_finding', 'document_extraction', 'maintenance_schedule'));

alter table public.work_orders
  add column if not exists generation_metadata jsonb default '{}'::jsonb;

-- Enhanced AI fields
alter table public.work_orders
  add column if not exists ai_extraction_data jsonb default '{}'::jsonb;

alter table public.work_orders
  add column if not exists ai_categorization_confidence numeric check (ai_categorization_confidence is null or (ai_categorization_confidence >= 0 and ai_categorization_confidence <= 1));

alter table public.work_orders
  add column if not exists suggested_contractors jsonb default '[]'::jsonb;

-- Indexes for new fields
create index if not exists work_orders_inspection_idx on public.work_orders (inspection_id) where inspection_id is not null;
create index if not exists work_orders_source_document_idx on public.work_orders (source_document_id) where source_document_id is not null;
create index if not exists work_orders_maintenance_schedule_idx on public.work_orders (maintenance_schedule_id) where maintenance_schedule_id is not null;
create index if not exists work_orders_auto_generated_idx on public.work_orders (org_id, auto_generated) where auto_generated = true;
create index if not exists work_orders_generation_source_idx on public.work_orders (generation_source) where generation_source is not null;

-- Comments for documentation
comment on column public.work_orders.inspection_id is 'Links to inspection that generated this work order';
comment on column public.work_orders.source_document_id is 'Links to document that was analyzed to create this work order';
comment on column public.work_orders.maintenance_schedule_id is 'Links to maintenance schedule for recurring work orders';
comment on column public.work_orders.generation_source is 'How this work order was created: inspection_finding, document_extraction, or maintenance_schedule';
comment on column public.work_orders.ai_extraction_data is 'Raw extracted data from DSPy modules';
comment on column public.work_orders.ai_categorization_confidence is 'AI confidence score 0-1 for categorization accuracy';
comment on column public.work_orders.suggested_contractors is 'AI-recommended contractors with match scores';
