-- Extend documents table with extraction tracking

alter table public.documents
  add column if not exists extraction_status text default 'pending'
  check (extraction_status in ('pending', 'processing', 'completed', 'failed'));

alter table public.documents
  add column if not exists extracted_work_order_data jsonb;

alter table public.documents
  add column if not exists rag_indexed boolean default false;

alter table public.documents
  add column if not exists work_order_candidate boolean default false;

-- Indexes
create index if not exists documents_extraction_status_idx
  on public.documents (extraction_status)
  where extraction_status = 'pending';

create index if not exists documents_wo_candidate_idx
  on public.documents (org_id, work_order_candidate)
  where work_order_candidate = true;

-- Comments
comment on column public.documents.extraction_status is 'Status of work order data extraction: pending, processing, completed, failed';
comment on column public.documents.extracted_work_order_data is 'DSPy extracted work order data from document';
comment on column public.documents.rag_indexed is 'Whether document has been ingested into RAG system';
comment on column public.documents.work_order_candidate is 'Whether AI identified this document as containing work order information';
