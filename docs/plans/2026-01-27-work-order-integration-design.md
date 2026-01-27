# Work Order Integration Design
**Date:** 2026-01-27
**Status:** Approved for Implementation
**Author:** AI Design (validated with user)

## Executive Summary

This design implements comprehensive AI-powered work order integration across three pipelines:

1. **Inspection → Work Order**: Auto-generate work orders from inspection findings using DSPy analysis
2. **Document → Work Order**: Extract work order details from uploaded documents (quotes, reports, requests) via RAG + DSPy
3. **Maintenance Schedule → Work Order**: AI-optimized scheduling with predictive timing based on history

All pipelines converge on a unified **Work Order Draft Review** system with AI confidence scoring, source tracking, and contractor matching.

## Architecture Overview

### Integration Hub Pattern

Three distinct pipelines feed into a centralized draft review system:

```
┌─────────────────┐
│   Inspections   │──┐
└─────────────────┘  │
                     ├──> DSPy Analysis ──> Work Order Drafts ──> Review ──> Work Orders
┌─────────────────┐  │
│   Documents     │──┤
└─────────────────┘  │
                     │
┌─────────────────┐  │
│ Maint. Schedules│──┘
└─────────────────┘
```

### Key Components

- **DSPy Service**: AI-powered extraction, analysis, optimization (4 modules)
- **RAG Proxy**: Document indexing and text extraction
- **Work Order Drafts**: Staging area for AI-generated work orders with review workflow
- **Background Jobs**: Scheduled automation for maintenance and document processing
- **Contractor Matching**: AI-based contractor recommendations across all pipelines

## Database Schema

### New Table: `work_order_drafts`

```sql
create table work_order_drafts (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,

  -- Source tracking
  source_type text not null, -- 'inspection', 'document', 'maintenance_schedule'
  source_id uuid not null,

  -- Draft work order data (mirrors work_orders structure)
  draft_data jsonb not null, -- complete work order data ready to create

  -- AI analysis
  ai_analysis jsonb, -- confidence, reasoning, alternatives
  extraction_metadata jsonb,

  -- Review workflow
  status text default 'pending', -- 'pending', 'approved', 'rejected', 'merged'
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  rejection_reason text,

  created_at timestamptz default now(),
  expires_at timestamptz -- auto-expire old drafts
);
```

### New Table: `inspection_findings_to_work_orders`

```sql
create table inspection_findings_to_work_orders (
  id uuid primary key default gen_random_uuid(),
  inspection_id uuid not null references inspections(id) on delete cascade,
  finding_index integer not null, -- which finding in the findings jsonb array
  work_order_id uuid references work_orders(id) on delete set null,
  work_order_draft_id uuid references work_order_drafts(id) on delete set null,

  -- Tracking
  auto_generated boolean default false,
  created_at timestamptz default now()
);
```

### Updates to `work_orders`

```sql
-- Link to source entities
alter table work_orders add column inspection_id uuid references inspections(id) on delete set null;
alter table work_orders add column source_document_id uuid references documents(id) on delete set null;
alter table work_orders add column maintenance_schedule_id uuid references work_orders(id) on delete set null;

-- Draft/approval workflow
alter table work_orders add column draft_status text default 'approved';
alter table work_orders add column auto_generated boolean default false;
alter table work_orders add column generation_source text;
alter table work_orders add column generation_metadata jsonb default '{}'::jsonb;

-- Enhanced AI fields
alter table work_orders add column ai_extraction_data jsonb default '{}'::jsonb;
alter table work_orders add column ai_categorization_confidence numeric;
alter table work_orders add column suggested_contractors jsonb default '[]'::jsonb;
```

### Updates to `inspections`

```sql
alter table inspections add column work_orders_generated boolean default false;
alter table inspections add column auto_work_order_settings jsonb default '{
  "enabled": true,
  "severity_threshold": "medium",
  "auto_approve_low_priority": false
}'::jsonb;
```

### Updates to `documents`

```sql
alter table documents add column extraction_status text default 'pending';
alter table documents add column extracted_work_order_data jsonb;
alter table documents add column rag_indexed boolean default false;
alter table documents add column work_order_candidate boolean default false;
```

## DSPy Modules

### Module 1: Inspection Finding Analyzer

**Purpose**: Analyze inspection findings to determine if work orders are needed

**Signature**: `AnalyzeInspectionFinding`

**Inputs**:
- finding_description (text)
- finding_severity (minor/moderate/major/critical)
- area_name (location)
- property_context (property type and details)

**Outputs**:
- requires_work_order (boolean)
- urgency_level (low/medium/high/critical)
- work_order_category (plumbing/electrical/hvac/etc.)
- estimated_cost_range (<$500/$500-2K/$2K-5K/>$5K)
- suggested_title (actionable title)
- suggested_description (detailed scope)
- reasoning (explanation)

**Implementation**: ChainOfThought predictor

### Module 2: Document Work Order Extractor

**Purpose**: Extract structured work order data from document text

**Signature**: `ExtractWorkOrderFromDocument`

**Inputs**:
- document_text (full content)
- document_type (quote/maintenance_report/tenant_request/etc.)

**Outputs**:
- is_work_order_candidate (boolean)
- title, description, category, priority
- estimated_cost
- contractor_name (if mentioned)
- scheduled_date (if mentioned)
- extracted_items (list of work items)
- confidence (0-1 score)

**Implementation**: ChainOfThought predictor

### Module 3: Maintenance Schedule Optimizer

**Purpose**: Optimize maintenance schedule timing using historical data

**Signature**: `OptimizeMaintenanceSchedule`

**Inputs**:
- schedule_title
- recurrence_pattern (current frequency)
- completion_history (past completions with dates)
- property_age
- last_inspection_findings

**Outputs**:
- recommended_next_date (ISO date)
- should_adjust_frequency (boolean)
- suggested_frequency (if adjustment needed)
- priority_adjustment (same/increase/decrease)
- reasoning (data-driven explanation)

**Implementation**: ChainOfThought predictor

### Module 4: Contractor Matcher

**Purpose**: Match optimal contractors to work orders based on specialization and history

**Signature**: `MatchContractorToWorkOrder`

**Inputs**:
- work_order_category, description, priority
- estimated_cost
- available_contractors (JSON list with specializations/ratings)
- historical_performance (past work by category)

**Outputs**:
- recommended_contractors (ordered list, max 3)
- match_reasoning (reason for each)
- confidence_scores (0-1 for each)

**Implementation**: Predict (simpler, faster)

### Pipeline Class

```python
class WorkOrderGenerationPipeline(dspy.Module):
    def __init__(self):
        super().__init__()
        self.finding_analyzer = dspy.ChainOfThought(AnalyzeInspectionFinding)
        self.document_extractor = dspy.ChainOfThought(ExtractWorkOrderFromDocument)
        self.schedule_optimizer = dspy.ChainOfThought(OptimizeMaintenanceSchedule)
        self.contractor_matcher = dspy.Predict(MatchContractorToWorkOrder)
```

## API Endpoints

### DSPy Service Endpoints

1. **POST /api/analyze-inspection-finding**
   - Single finding analysis
   - Returns work order recommendation

2. **POST /api/batch-analyze-inspection**
   - Analyze all findings from inspection
   - Returns array of work order drafts with auto-approve flags

3. **POST /api/extract-work-order-from-document**
   - Extract from document text
   - Returns extracted data + confidence

4. **POST /api/optimize-maintenance-schedule**
   - Analyze schedule and recommend timing
   - Returns optimization suggestions

5. **POST /api/match-contractors**
   - Match contractors to work order
   - Returns ranked recommendations

### Supabase Edge Functions

1. **generate-maintenance-work-orders** (Daily cron: 2 AM)
   - Find due schedules
   - Call DSPy optimizer
   - Generate work orders

2. **process-document-for-work-orders** (Triggered on upload)
   - RAG ingestion (parallel)
   - DSPy extraction (parallel)
   - Create draft if candidate found

3. **analyze-inspection-findings** (Triggered on completion)
   - Batch analyze findings
   - Create drafts for review

4. **cleanup-expired-drafts** (Weekly cron: Sunday 3 AM)
   - Delete expired drafts
   - Archive old rejected drafts
   - Send reminders for stale drafts

## UI Components

### 1. WorkOrderDraftReview.jsx (New Page)

Central hub for reviewing AI-generated drafts from all sources.

**Features**:
- Stats dashboard (pending by source, avg confidence)
- Filters (source type, confidence, date)
- Draft cards with AI reasoning
- "View Source" links to inspection/document/schedule
- Bulk approve/reject
- Edit before approval

### 2. InspectionCompletionWorkflow.jsx

Multi-step dialog when completing inspection.

**Steps**:
1. Review summary
2. Generate work orders (calls DSPy)
3. Review suggested work orders
4. Complete inspection

### 3. DocumentUploadWithExtraction.jsx

Enhanced upload with real-time extraction.

**Features**:
- Upload → RAG + DSPy in parallel
- Extraction progress indicator
- Preview extracted data
- Quick-create work order from extraction
- Confidence meter

### 4. MaintenanceScheduleOptimizer.jsx

AI-powered schedule optimization component.

**Features**:
- Current vs recommended comparison
- Historical completion chart
- AI reasoning display
- Apply optimization or generate now

### 5. WorkOrderSourceBadge.jsx

Visual indicator showing work order source with icon and link.

### 6. Enhanced WorkOrderFormDialog.jsx

Added section for AI-generated work orders:
- AI reasoning display
- Suggested contractors with match scores
- Quick-assign buttons

## Integration Flows

### Flow 1: Inspection → Work Order

1. Inspector completes inspection, marks status = 'completed'
2. Frontend shows completion workflow dialog
3. User clicks "Generate Work Orders with AI"
4. Frontend calls `analyzeInspectionFindings(inspection_id, findings, property_context)`
5. DSPy analyzes each finding, returns draft recommendations
6. Frontend shows suggested drafts with confidence scores
7. User reviews, selects which to create
8. Frontend calls `createWorkOrderDrafts(selected_drafts)`
9. Drafts appear in WorkOrderDraftReview page
10. Admin reviews and approves → creates actual work orders with `inspection_id` link

**Automation Option**: Database trigger can auto-call step 4-6 in background

### Flow 2: Document → Work Order

1. User uploads document → storage + metadata saved
2. Webhook/trigger calls `process-document-for-work-orders` Edge Function
3. Function runs in parallel:
   - RAG proxy: ingest document for Q&A
   - DSPy: extract work order data
4. If `is_work_order_candidate` and confidence >= 0.6:
   - Create work_order_draft
   - Match contractors
   - Update document.extraction_status = 'completed'
   - Notify admin
5. Document shows "Work Order Available" badge
6. Admin clicks badge → preview extraction → approve/edit → create work order

### Flow 3: Maintenance Schedule → Work Order

1. Daily cron job runs at 2 AM
2. Finds all active recurring schedules
3. For each schedule due within 7 days:
   - Fetch completion history
   - Fetch recent inspections for property
   - Call DSPy optimizer
4. DSPy returns optimized next date + frequency recommendation
5. Create work order with:
   - scheduled_date = optimized date
   - priority = adjusted if recommended
   - maintenance_schedule_id = schedule.id
   - generation_metadata = optimization analysis
6. If frequency adjustment recommended:
   - Notify admin with suggestion
   - Admin can apply via MaintenanceScheduleOptimizer component

## Background Jobs

### Cron Schedule

```
Daily 2 AM:    generate-maintenance-work-orders
Sunday 3 AM:   cleanup-expired-drafts
Every hour:    process-pending-documents (catch missed uploads)
```

### Job Responsibilities

**generate-maintenance-work-orders**:
- Find due schedules (within 7-day window)
- Call DSPy optimizer for each
- Create work orders with optimized timing
- Send frequency adjustment notifications

**process-document-for-work-orders**:
- RAG ingestion + DSPy extraction (parallel)
- Create draft if confidence >= 0.6
- Match contractors
- Notify admin if high confidence (>= 0.8)

**cleanup-expired-drafts**:
- Delete expired drafts (past expires_at date)
- Archive rejected drafts older than 90 days
- Send reminders for drafts pending > 7 days

## Success Metrics

### 30-Day Targets
- 70%+ of inspections use auto work order generation
- 85%+ of AI drafts approved without edits
- 50%+ reduction in manual work order creation time
- 90%+ of quotes automatically extracted
- 100% of scheduled maintenance auto-generated on time

### 90-Day Targets
- 60%+ reduction in administrative time
- 40%+ faster work order creation after inspections
- 20%+ fewer missed maintenance tasks
- 75%+ accuracy in contractor suggestions

## Implementation Phases

### Phase 1: Foundation (Weeks 1-2)
Database migrations, DSPy core modules, API endpoints

### Phase 2: Inspection Integration (Weeks 3-4)
Inspection completion workflow, draft creation

### Phase 3: Document Integration (Weeks 5-6)
Document upload extraction, RAG integration

### Phase 4: Draft Review System (Week 7)
Central review page, bulk operations

### Phase 5: Maintenance Integration (Weeks 8-9)
Schedule optimizer, contractor matching

### Phase 6: Contractor Matching (Week 10)
Enhance all pipelines with matching

### Phase 7: Background Jobs (Week 11)
Cron setup, automation, monitoring

### Phase 8: Polish (Week 12)
UI/UX improvements, performance optimization

### Phase 9: Testing (Week 13)
E2E testing, DSPy optimization, bug fixes

### Phase 10: Deployment (Week 14)
Production deployment, gradual rollout, training

**Total Timeline**: 14 weeks (3.5 months)
**Estimated Effort**: ~245 hours

## Risk Mitigation

**AI Inaccuracy**: Draft review system prevents auto-approval; confidence thresholds filter low-quality suggestions

**API Costs**: Use cheaper models for initial classification; cache results; rate limiting

**User Adoption**: Optional features initially; clear value demonstration; comprehensive training

**Integration Complexity**: Phased rollout; extensive testing per phase; rollback capability

## Post-Implementation

### Month 2-3: DSPy Optimization
- Collect 200+ real examples
- Label accuracy
- Run DSPy BootstrapFewShot optimizer
- A/B test and deploy if improved

### Month 4-6: Advanced Features
- Predictive maintenance from trends
- Auto-prioritization using risk scores
- Multi-language support
- Voice-to-work-order

### Month 6+: ML Enhancements
- Custom extraction models
- Feedback loop for continuous learning
- Anomaly detection
- Predictive cost estimation

## Dependencies

- ✅ DSPy service operational
- ✅ RAG proxy operational
- ✅ OpenAI/Anthropic API keys
- ✅ Supabase Edge Functions enabled
- ✅ pg_cron extension
- ⚠️ net.http_post or webhook alternative

## Conclusion

This design provides a comprehensive, AI-powered work order integration system that reduces manual effort, improves accuracy, and enables predictive maintenance. The three-pipeline architecture ensures flexibility while the unified draft review system maintains quality control.

**Next Steps**: Create detailed implementation plan and set up development workspace.
