# Work Order Integration Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Implement AI-powered work order generation from inspections, documents, and maintenance schedules with unified draft review system.

**Architecture:** Three pipelines (Inspection→WO, Document→WO, Maintenance→WO) converge on work_order_drafts table. DSPy handles AI extraction/analysis, RAG provides document intelligence, Supabase Edge Functions run background automation. Draft review system provides human oversight before final work order creation.

**Tech Stack:** React, Supabase (Postgres + Edge Functions), DSPy, RAG-Anything, Python FastAPI, pg_cron

---

## Phase 1: Foundation (Weeks 1-2)

### Task 1.1: Database Schema - work_order_drafts Table

**Files:**
- Create: `supabase/migrations/20260127100000_create_work_order_drafts.sql`

**Step 1: Create migration file**

```bash
touch supabase/migrations/20260127100000_create_work_order_drafts.sql
```

**Step 2: Write migration**

```sql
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
```

**Step 3: Test migration locally**

```bash
supabase db reset
```

Expected: Migration runs successfully, table created

**Step 4: Verify table structure**

```bash
supabase db diff
```

Expected: Shows work_order_drafts table with all columns and indexes

**Step 5: Commit**

```bash
git add supabase/migrations/20260127100000_create_work_order_drafts.sql
git commit -m "feat(db): add work_order_drafts table for AI draft review workflow"
```

---

### Task 1.2: Database Schema - Extend work_orders Table

**Files:**
- Create: `supabase/migrations/20260127100001_extend_work_orders_table.sql`

**Step 1: Create migration file**

```bash
touch supabase/migrations/20260127100001_extend_work_orders_table.sql
```

**Step 2: Write migration**

```sql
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
```

**Step 3: Test migration**

```bash
supabase db reset
```

Expected: Migration runs, new columns added to work_orders

**Step 4: Verify schema**

```bash
supabase db diff
```

Expected: Shows all new columns on work_orders table

**Step 5: Commit**

```bash
git add supabase/migrations/20260127100001_extend_work_orders_table.sql
git commit -m "feat(db): extend work_orders table with AI integration fields"
```

---

### Task 1.3: Database Schema - inspection_findings_to_work_orders Junction Table

**Files:**
- Create: `supabase/migrations/20260127100002_create_inspection_findings_junction.sql`

**Step 1: Create migration file**

```bash
touch supabase/migrations/20260127100002_create_inspection_findings_junction.sql
```

**Step 2: Write migration**

```sql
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
```

**Step 3: Test migration**

```bash
supabase db reset
```

Expected: Migration succeeds, junction table created

**Step 4: Commit**

```bash
git add supabase/migrations/20260127100002_create_inspection_findings_junction.sql
git commit -m "feat(db): add inspection findings to work orders junction table"
```

---

### Task 1.4: Database Schema - Extend inspections Table

**Files:**
- Create: `supabase/migrations/20260127100003_extend_inspections_table.sql`

**Step 1: Create migration file**

```bash
touch supabase/migrations/20260127100003_extend_inspections_table.sql
```

**Step 2: Write migration**

```sql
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
```

**Step 3: Test migration**

```bash
supabase db reset
```

Expected: Migration succeeds, inspections table extended

**Step 4: Commit**

```bash
git add supabase/migrations/20260127100003_extend_inspections_table.sql
git commit -m "feat(db): add work order generation tracking to inspections"
```

---

### Task 1.5: Database Schema - Extend documents Table

**Files:**
- Create: `supabase/migrations/20260127100004_extend_documents_table.sql`

**Step 1: Create migration file**

```bash
touch supabase/migrations/20260127100004_extend_documents_table.sql
```

**Step 2: Write migration**

```sql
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
```

**Step 3: Test migration**

```bash
supabase db reset
```

Expected: Migration succeeds, documents table extended

**Step 4: Commit**

```bash
git add supabase/migrations/20260127100004_extend_documents_table.sql
git commit -m "feat(db): add work order extraction tracking to documents"
```

---

### Task 1.6: DSPy Service - Inspection Finding Analyzer Signature

**Files:**
- Create: `dspy-service/signatures/inspection_signatures.py`

**Step 1: Create signatures directory if needed**

```bash
mkdir -p dspy-service/signatures
touch dspy-service/signatures/__init__.py
```

**Step 2: Write failing import test**

Create: `dspy-service/tests/test_inspection_signatures.py`

```python
import pytest

def test_analyze_inspection_finding_signature_exists():
    """Test that AnalyzeInspectionFinding signature is defined"""
    from signatures.inspection_signatures import AnalyzeInspectionFinding
    assert AnalyzeInspectionFinding is not None
```

**Step 3: Run test to verify failure**

```bash
cd dspy-service
pytest tests/test_inspection_signatures.py::test_analyze_inspection_finding_signature_exists -v
```

Expected: FAIL with "No module named 'signatures.inspection_signatures'"

**Step 4: Implement signature**

Create: `dspy-service/signatures/inspection_signatures.py`

```python
"""DSPy signatures for inspection-related AI tasks"""

import dspy


class AnalyzeInspectionFinding(dspy.Signature):
    """Analyze an inspection finding to determine if it requires a work order.

    Given details about an inspection finding, determine whether it needs
    a work order and provide structured recommendations including priority,
    category, cost estimate, and detailed description.
    """

    finding_description: str = dspy.InputField(
        desc="The inspection finding text describing the issue observed"
    )
    finding_severity: str = dspy.InputField(
        desc="Severity level of the finding: minor, moderate, major, or critical"
    )
    area_name: str = dspy.InputField(
        desc="Area or room where the finding was observed (e.g., Kitchen, Bathroom)"
    )
    property_context: str = dspy.InputField(
        desc="Property type and relevant context (e.g., 'Single family home, 15 years old')"
    )

    requires_work_order: bool = dspy.OutputField(
        desc="Whether this finding requires a work order to be created"
    )
    urgency_level: str = dspy.OutputField(
        desc="Priority level for work order: low, medium, high, or critical"
    )
    work_order_category: str = dspy.OutputField(
        desc="Work category: plumbing, electrical, hvac, structural, painting, flooring, roofing, landscaping, cleaning, appliances, security, accessibility, general_maintenance, or emergency"
    )
    estimated_cost_range: str = dspy.OutputField(
        desc="Estimated cost range: '<$500', '$500-$2000', '$2000-$5000', or '>$5000'"
    )
    suggested_title: str = dspy.OutputField(
        desc="Clear, actionable work order title (max 100 characters)"
    )
    suggested_description: str = dspy.OutputField(
        desc="Detailed work order description including scope, specific issues, and recommended actions"
    )
    reasoning: str = dspy.OutputField(
        desc="Explanation for the work order recommendation and priority assignment"
    )
```

**Step 5: Run test to verify pass**

```bash
pytest tests/test_inspection_signatures.py::test_analyze_inspection_finding_signature_exists -v
```

Expected: PASS

**Step 6: Commit**

```bash
git add dspy-service/signatures/inspection_signatures.py dspy-service/tests/test_inspection_signatures.py
git commit -m "feat(dspy): add AnalyzeInspectionFinding signature for finding analysis"
```

---

### Task 1.7: DSPy Service - Document Work Order Extractor Signature

**Files:**
- Create: `dspy-service/signatures/document_signatures.py`

**Step 1: Write failing test**

Add to: `dspy-service/tests/test_inspection_signatures.py`

```python
def test_extract_work_order_signature_exists():
    """Test that ExtractWorkOrderFromDocument signature is defined"""
    from signatures.document_signatures import ExtractWorkOrderFromDocument
    assert ExtractWorkOrderFromDocument is not None
```

**Step 2: Run test to verify failure**

```bash
pytest tests/test_inspection_signatures.py::test_extract_work_order_signature_exists -v
```

Expected: FAIL with import error

**Step 3: Implement signature**

Create: `dspy-service/signatures/document_signatures.py`

```python
"""DSPy signatures for document-related AI tasks"""

import dspy
from typing import List


class ExtractWorkOrderFromDocument(dspy.Signature):
    """Extract structured work order details from document content.

    Analyzes document text to identify work order candidates and extract
    relevant details including title, description, costs, dates, and
    contractor information.
    """

    document_text: str = dspy.InputField(
        desc="Full text content from the document (max 8000 characters for performance)"
    )
    document_type: str = dspy.InputField(
        desc="Type of document: quote, maintenance_report, tenant_request, invoice, inspection_report, email, or unknown"
    )

    is_work_order_candidate: bool = dspy.OutputField(
        desc="Whether this document describes actionable maintenance or repair work"
    )
    title: str = dspy.OutputField(
        desc="Concise work order title extracted from document (empty string if not a candidate)"
    )
    description: str = dspy.OutputField(
        desc="Detailed scope of work extracted from document (empty string if not a candidate)"
    )
    category: str = dspy.OutputField(
        desc="Work category: plumbing, electrical, hvac, structural, painting, flooring, roofing, landscaping, cleaning, appliances, security, accessibility, general_maintenance, or emergency"
    )
    priority: str = dspy.OutputField(
        desc="Priority level: low, medium, high, or critical"
    )
    estimated_cost: float = dspy.OutputField(
        desc="Estimated or quoted cost extracted from document (0.0 if not mentioned)"
    )
    contractor_name: str = dspy.OutputField(
        desc="Contractor or vendor name if mentioned in document (empty string if not mentioned)"
    )
    scheduled_date: str = dspy.OutputField(
        desc="Proposed or scheduled date in ISO format YYYY-MM-DD (empty string if not mentioned)"
    )
    extracted_items: List[str] = dspy.OutputField(
        desc="List of specific work items, materials, or tasks mentioned in document"
    )
    confidence: float = dspy.OutputField(
        desc="Confidence score 0.0-1.0 indicating extraction quality and certainty"
    )
```

**Step 4: Run test to verify pass**

```bash
pytest tests/test_inspection_signatures.py::test_extract_work_order_signature_exists -v
```

Expected: PASS

**Step 5: Commit**

```bash
git add dspy-service/signatures/document_signatures.py dspy-service/tests/test_inspection_signatures.py
git commit -m "feat(dspy): add ExtractWorkOrderFromDocument signature"
```

---

### Task 1.8: DSPy Service - Maintenance Schedule Optimizer Signature

**Files:**
- Create: `dspy-service/signatures/maintenance_signatures.py`

**Step 1: Write test**

Add to: `dspy-service/tests/test_inspection_signatures.py`

```python
def test_optimize_maintenance_schedule_signature_exists():
    """Test that OptimizeMaintenanceSchedule signature is defined"""
    from signatures.maintenance_signatures import OptimizeMaintenanceSchedule
    assert OptimizeMaintenanceSchedule is not None
```

**Step 2: Run test to verify failure**

```bash
pytest tests/test_inspection_signatures.py::test_optimize_maintenance_schedule_signature_exists -v
```

Expected: FAIL

**Step 3: Implement signature**

Create: `dspy-service/signatures/maintenance_signatures.py`

```python
"""DSPy signatures for maintenance scheduling optimization"""

import dspy


class OptimizeMaintenanceSchedule(dspy.Signature):
    """Analyze maintenance history to optimize scheduling and frequency.

    Uses historical completion data and property context to recommend
    optimal timing for next maintenance work order and suggest frequency
    adjustments based on patterns.
    """

    schedule_title: str = dspy.InputField(
        desc="Name of the maintenance task (e.g., 'Quarterly HVAC Filter Change')"
    )
    recurrence_pattern: str = dspy.InputField(
        desc="Current schedule pattern in natural language (e.g., 'every 3 months', 'every 2 weeks')"
    )
    completion_history: str = dspy.InputField(
        desc="JSON string of past completions with scheduled vs actual dates and status"
    )
    property_age: int = dspy.InputField(
        desc="Property age in years (0 if unknown)"
    )
    last_inspection_findings: str = dspy.InputField(
        desc="Recent inspection findings related to this maintenance area (empty string if none)"
    )

    recommended_next_date: str = dspy.OutputField(
        desc="ISO date (YYYY-MM-DD) for next maintenance work order"
    )
    should_adjust_frequency: bool = dspy.OutputField(
        desc="Whether the recurrence frequency should be changed based on historical patterns"
    )
    suggested_frequency: str = dspy.OutputField(
        desc="New frequency recommendation if adjustment is needed (e.g., 'every 2 months')"
    )
    priority_adjustment: str = dspy.OutputField(
        desc="Suggested priority change: 'same', 'increase', or 'decrease'"
    )
    reasoning: str = dspy.OutputField(
        desc="Detailed explanation for recommendations based on historical data and property context"
    )
```

**Step 4: Run test**

```bash
pytest tests/test_inspection_signatures.py::test_optimize_maintenance_schedule_signature_exists -v
```

Expected: PASS

**Step 5: Commit**

```bash
git add dspy-service/signatures/maintenance_signatures.py dspy-service/tests/test_inspection_signatures.py
git commit -m "feat(dspy): add OptimizeMaintenanceSchedule signature"
```

---

### Task 1.9: DSPy Service - Contractor Matcher Signature

**Files:**
- Modify: `dspy-service/signatures/maintenance_signatures.py`

**Step 1: Write test**

Add to: `dspy-service/tests/test_inspection_signatures.py`

```python
def test_match_contractor_signature_exists():
    """Test that MatchContractorToWorkOrder signature is defined"""
    from signatures.contractor_signatures import MatchContractorToWorkOrder
    assert MatchContractorToWorkOrder is not None
```

**Step 2: Run test**

```bash
pytest tests/test_inspection_signatures.py::test_match_contractor_signature_exists -v
```

Expected: FAIL

**Step 3: Implement signature**

Create: `dspy-service/signatures/contractor_signatures.py`

```python
"""DSPy signatures for contractor matching and selection"""

import dspy
from typing import List


class MatchContractorToWorkOrder(dspy.Signature):
    """Match the best contractors to a work order based on specialization and history.

    Analyzes work order requirements against available contractors' specializations,
    ratings, and historical performance to recommend the best matches.
    """

    work_order_category: str = dspy.InputField(
        desc="Work category: plumbing, electrical, hvac, etc."
    )
    work_order_description: str = dspy.InputField(
        desc="Detailed scope of work to be performed"
    )
    work_order_priority: str = dspy.InputField(
        desc="Priority level: low, medium, high, or critical"
    )
    estimated_cost: float = dspy.InputField(
        desc="Estimated cost of work (0 if unknown)"
    )
    available_contractors: str = dspy.InputField(
        desc="JSON string containing list of contractors with id, name, specializations, ratings, and completed job counts"
    )
    historical_performance: str = dspy.InputField(
        desc="JSON string of past work order completions by category and contractor with quality ratings"
    )

    recommended_contractors: List[str] = dspy.OutputField(
        desc="Ordered list of contractor IDs (max 3) ranked by match quality, best first"
    )
    match_reasoning: List[str] = dspy.OutputField(
        desc="Reason for each contractor recommendation corresponding to recommended_contractors list"
    )
    confidence_scores: List[float] = dspy.OutputField(
        desc="Confidence score 0.0-1.0 for each match corresponding to recommended_contractors list"
    )
```

**Step 4: Run test**

```bash
pytest tests/test_inspection_signatures.py::test_match_contractor_signature_exists -v
```

Expected: PASS

**Step 5: Commit**

```bash
git add dspy-service/signatures/contractor_signatures.py dspy-service/tests/test_inspection_signatures.py
git commit -m "feat(dspy): add MatchContractorToWorkOrder signature"
```

---

## Phase 2: Inspection Integration (Weeks 3-4)

### Task 2.1: DSPy Module - Inspection Finding Analyzer Implementation

**Files:**
- Create: `dspy-service/modules/inspection_analyzer.py`
- Create: `dspy-service/tests/test_inspection_analyzer.py`

**Step 1: Write failing test**

```python
import pytest
import dspy
from modules.inspection_analyzer import InspectionFindingAnalyzer


@pytest.fixture
def mock_lm():
    """Mock language model for testing"""
    return dspy.DummyLM({
        "AnalyzeInspectionFinding": {
            "requires_work_order": True,
            "urgency_level": "high",
            "work_order_category": "plumbing",
            "estimated_cost_range": "$500-$2000",
            "suggested_title": "Repair ceiling water damage and investigate leak source",
            "suggested_description": "Water damage indicates active or recent leak requiring immediate investigation and repair",
            "reasoning": "Water stains suggest plumbing issue requiring urgent attention"
        }
    })


def test_analyze_finding_returns_recommendation(mock_lm):
    """Test that analyzer returns work order recommendation"""
    dspy.settings.configure(lm=mock_lm)

    analyzer = InspectionFindingAnalyzer()
    result = analyzer(
        finding_description="Water stain on ceiling, approx 2ft diameter",
        finding_severity="major",
        area_name="Living Room",
        property_context="Single family home, 15 years old"
    )

    assert result.requires_work_order is True
    assert result.urgency_level == "high"
    assert result.work_order_category == "plumbing"
    assert "water" in result.suggested_title.lower()
```

**Step 2: Run test to verify failure**

```bash
pytest tests/test_inspection_analyzer.py::test_analyze_finding_returns_recommendation -v
```

Expected: FAIL - module doesn't exist

**Step 3: Implement module**

Create: `dspy-service/modules/inspection_analyzer.py`

```python
"""Module for analyzing inspection findings and generating work order recommendations"""

import dspy
from signatures.inspection_signatures import AnalyzeInspectionFinding


class InspectionFindingAnalyzer(dspy.Module):
    """Analyze inspection findings to determine work order requirements.

    Uses chain-of-thought reasoning to evaluate findings and generate
    detailed work order recommendations.
    """

    def __init__(self):
        super().__init__()
        self.predictor = dspy.ChainOfThought(AnalyzeInspectionFinding)

    def forward(self, finding_description: str, finding_severity: str,
                area_name: str, property_context: str):
        """Analyze a single inspection finding.

        Args:
            finding_description: Text describing the observed issue
            finding_severity: Severity level (minor/moderate/major/critical)
            area_name: Location where finding was observed
            property_context: Property type and relevant details

        Returns:
            dspy.Prediction with work order recommendation fields
        """
        result = self.predictor(
            finding_description=finding_description,
            finding_severity=finding_severity,
            area_name=area_name,
            property_context=property_context
        )

        return dspy.Prediction(
            requires_work_order=result.requires_work_order,
            urgency_level=result.urgency_level,
            work_order_category=result.work_order_category,
            estimated_cost_range=result.estimated_cost_range,
            suggested_title=result.suggested_title,
            suggested_description=result.suggested_description,
            reasoning=result.reasoning
        )
```

**Step 4: Run test**

```bash
pytest tests/test_inspection_analyzer.py::test_analyze_finding_returns_recommendation -v
```

Expected: PASS

**Step 5: Commit**

```bash
git add dspy-service/modules/inspection_analyzer.py dspy-service/tests/test_inspection_analyzer.py
git commit -m "feat(dspy): implement InspectionFindingAnalyzer module"
```

---

### Task 2.2: DSPy API Endpoint - Analyze Single Finding

**Files:**
- Modify: `dspy-service/api/routes.py`
- Create: `dspy-service/api/models.py` (request/response models)

**Step 1: Create Pydantic models**

Create: `dspy-service/api/models.py`

```python
"""Pydantic models for API requests and responses"""

from pydantic import BaseModel, Field
from typing import Optional


class AnalyzeInspectionFindingRequest(BaseModel):
    """Request model for analyzing a single inspection finding"""

    finding_description: str = Field(
        ...,
        description="Text describing the inspection finding",
        min_length=1,
        max_length=2000
    )
    finding_severity: str = Field(
        ...,
        description="Severity level",
        pattern="^(minor|moderate|major|critical)$"
    )
    area_name: str = Field(
        ...,
        description="Area or room where finding was observed",
        max_length=200
    )
    property_context: str = Field(
        ...,
        description="Property type and relevant context",
        max_length=500
    )


class AnalyzeInspectionFindingResponse(BaseModel):
    """Response model for inspection finding analysis"""

    requires_work_order: bool
    urgency_level: str
    work_order_category: str
    estimated_cost_range: str
    suggested_title: str
    suggested_description: str
    reasoning: str
    confidence: float = Field(
        default=0.0,
        description="Confidence score 0-1",
        ge=0.0,
        le=1.0
    )
    processing_time_ms: Optional[float] = None
```

**Step 2: Add endpoint to routes**

Modify: `dspy-service/api/routes.py`

```python
from fastapi import APIRouter, HTTPException
from api.models import (
    AnalyzeInspectionFindingRequest,
    AnalyzeInspectionFindingResponse
)
from modules.inspection_analyzer import InspectionFindingAnalyzer
import time

router = APIRouter()

# Initialize analyzer (reuse across requests)
inspection_analyzer = InspectionFindingAnalyzer()


@router.post(
    "/api/analyze-inspection-finding",
    response_model=AnalyzeInspectionFindingResponse,
    summary="Analyze a single inspection finding",
    description="Analyzes an inspection finding to determine if it requires a work order"
)
async def analyze_inspection_finding(
    request: AnalyzeInspectionFindingRequest
) -> AnalyzeInspectionFindingResponse:
    """Analyze inspection finding and generate work order recommendation."""

    try:
        start_time = time.time()

        result = inspection_analyzer(
            finding_description=request.finding_description,
            finding_severity=request.finding_severity,
            area_name=request.area_name,
            property_context=request.property_context
        )

        processing_time = (time.time() - start_time) * 1000

        return AnalyzeInspectionFindingResponse(
            requires_work_order=result.requires_work_order,
            urgency_level=result.urgency_level,
            work_order_category=result.work_order_category,
            estimated_cost_range=result.estimated_cost_range,
            suggested_title=result.suggested_title,
            suggested_description=result.suggested_description,
            reasoning=result.reasoning,
            confidence=0.85,  # TODO: Calculate actual confidence
            processing_time_ms=processing_time
        )

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Analysis failed: {str(e)}"
        )
```

**Step 3: Test endpoint**

```bash
# Start DSPy service
cd dspy-service
uvicorn api.main:app --reload --port 8000

# In another terminal, test endpoint
curl -X POST "http://localhost:8000/api/analyze-inspection-finding" \
  -H "Content-Type: application/json" \
  -d '{
    "finding_description": "Water stain on ceiling, approx 2ft diameter",
    "finding_severity": "major",
    "area_name": "Living Room",
    "property_context": "Single family home, 15 years old"
  }'
```

Expected: 200 response with work order recommendation

**Step 4: Commit**

```bash
git add dspy-service/api/models.py dspy-service/api/routes.py
git commit -m "feat(api): add analyze-inspection-finding endpoint"
```

---

## Phase 3: Document Integration (Weeks 5-6)

### Task 3.1: DSPy Module - Document Extractor Implementation

**Files:**
- Create: `dspy-service/modules/document_extractor.py`
- Create: `dspy-service/tests/test_document_extractor.py`

**Step 1: Write test**

```python
import pytest
import dspy
from modules.document_extractor import DocumentWorkOrderExtractor


def test_extract_from_quote_document():
    """Test extraction from contractor quote"""
    extractor = DocumentWorkOrderExtractor()

    document_text = """
    ABC Plumbing Services
    Quote #12345

    Service: Kitchen Sink Leak Repair

    Work to be performed:
    - Repair leak under kitchen sink
    - Replace worn washers
    - Check water pressure

    Estimated Cost: $450
    Proposed Date: March 15, 2026
    """

    result = extractor(
        document_text=document_text,
        document_type="quote"
    )

    assert result.is_work_order_candidate is True
    assert "sink" in result.title.lower()
    assert result.estimated_cost > 0
    assert result.confidence > 0.5
```

**Step 2: Run test**

```bash
pytest tests/test_document_extractor.py::test_extract_from_quote_document -v
```

Expected: FAIL - module doesn't exist

**Step 3: Implement module**

Create: `dspy-service/modules/document_extractor.py`

```python
"""Module for extracting work order data from documents"""

import dspy
from signatures.document_signatures import ExtractWorkOrderFromDocument


class DocumentWorkOrderExtractor(dspy.Module):
    """Extract structured work order data from document text.

    Uses chain-of-thought reasoning to identify work order candidates
    and extract relevant details from various document types.
    """

    def __init__(self):
        super().__init__()
        self.predictor = dspy.ChainOfThought(ExtractWorkOrderFromDocument)

    def forward(self, document_text: str, document_type: str):
        """Extract work order data from document.

        Args:
            document_text: Full text content from document
            document_type: Type of document (quote, maintenance_report, etc.)

        Returns:
            dspy.Prediction with extracted work order data
        """
        # Truncate long documents for performance
        truncated_text = document_text[:8000] if len(document_text) > 8000 else document_text

        result = self.predictor(
            document_text=truncated_text,
            document_type=document_type
        )

        return dspy.Prediction(
            is_work_order_candidate=result.is_work_order_candidate,
            title=result.title if result.is_work_order_candidate else "",
            description=result.description if result.is_work_order_candidate else "",
            category=result.category,
            priority=result.priority,
            estimated_cost=result.estimated_cost,
            contractor_name=result.contractor_name,
            scheduled_date=result.scheduled_date,
            extracted_items=result.extracted_items,
            confidence=result.confidence
        )
```

**Step 4: Run test**

```bash
pytest tests/test_document_extractor.py::test_extract_from_quote_document -v
```

Expected: PASS (with mocked LM)

**Step 5: Commit**

```bash
git add dspy-service/modules/document_extractor.py dspy-service/tests/test_document_extractor.py
git commit -m "feat(dspy): implement DocumentWorkOrderExtractor module"
```

---

## Execution Summary

**Phase 1 Foundation tasks completed:**
- ✅ Database schema (5 migrations)
- ✅ DSPy signatures (4 modules)
- ✅ DSPy module implementations (2 started)

**Remaining phases:** 2-10 to be implemented following same pattern

**Total estimated tasks:** ~120 tasks across 10 phases

---

## Next Steps After Phase 1

After completing Phase 1 foundation:

1. **Phase 2**: Complete inspection integration with frontend components
2. **Phase 3**: Implement document extraction pipeline
3. **Phase 4**: Build draft review system UI
4. **Phase 5**: Add maintenance schedule optimization
5. **Phases 6-10**: Contractor matching, automation, polish, testing, deployment

Each phase follows TDD approach with:
- Write failing test
- Implement minimal code
- Verify test passes
- Commit frequently

**Recommended:** Use @superpowers:executing-plans for systematic execution with checkpoints.
