You are AntiGravity. Build the full application described in the attached spec: “Professional Property Inspection & Maintenance Management System”, targeting feature parity through v4.28.0 (including all “Core Features” and the listed previous updates). Treat the spec as canonical; do not simplify. Deliver production-ready code, DB migrations, seed data, tests, and minimal operator docs.

0) NORTH STAR
Build an end-to-end Property Inspection + Maintenance + Compliance + Document Intelligence platform with:
- Multi-role RBAC + ABAC security
- Property/Lease/Tenant(or Participant)/Contractor operations
- Inspections (mobile-first, offline-capable capture, photo evidence, report generation)
- Work orders, recurring tasks, scheduling optimization
- Notifications (in-app + email), calendar view
- Document management + AI document intelligence + form extraction + semantic search + multi-doc Q&A with citations
- Agent Knowledge Management + proactive health monitoring + retraining triggers + proactive search automation
- Compliance audits (RTRA 2008 + NDIS + custom)
- Full audit trails and monitoring dashboards

1) STACK + REPO SHAPE (assume monorepo unless an existing repo dictates otherwise)
- apps/web: Next.js (React, TypeScript), Tailwind, Radix UI, ReactQuill
- apps/api: NestJS (TypeScript) REST (or tRPC if already present), OpenAPI docs
- apps/worker: BullMQ + Redis background jobs
- DB: Postgres (with RLS if using Supabase) + migrations
- Auth: Supabase Auth (preferred) or equivalent JWT auth; must support org/tenant scoping
- Object storage: S3-compatible (MinIO) for documents/photos
- AI providers: provider interface supporting OpenAI + local (Ollama) where feasible
- Observability: structured logs, job metrics, health endpoints (/health, /ready)

2) DOMAIN MODEL (DB ENTITIES + RELATIONSHIPS)
Implement a normalized schema with indexes and foreign keys. Minimum entities (expand as needed for parity):
- organizations (multi-tenant root)
- users (auth-linked), roles, permissions, role_permissions
- properties (address, features, accessibility, safety equipment, utilities, occupancy)
- tenants and/or participants (support both naming conventions via aliasing; property platform may use “tenant”, NDIS uses “participant”)
- leases (start/end, rent, bond, renewal reminders, documents)
- contractors + contractor_profiles (specializations, insurance expiry, availability, performance metrics)
- staff (profiles, onboarding, certifications, role flags like inspector)
- inspections (templates, area/item checklists, condition ratings, photos, offline drafts, final reports)
- inspection_photos (metadata, timestamps, area/item association, GPS optional)
- work_orders (priority, category, schedule date, status timeline, budget/cost, attachments)
- recurring_rules + generated_instances (90-day generation window)
- provider_maintenance_logs, lessor_repair_register, inspection_evidence_links
- documents (type, tags, expiry, access level, versioning, extracted metadata, embeddings)
- tags + tag_categories + document_tags join
- templates:
  - document_templates, content_blocks, generated_documents
  - form_templates, form_submissions, extraction_runs, per-field confidence + validation errors
- ai:
  - ai_usage_metrics, ai_generated_suggestions, ai_enrichment_feedback, enrichment_pipeline, entity_change_events
  - knowledge_sources, agent_rag_bindings, knowledge_source_documents join
  - qa_sessions (multi-doc Q&A)
- compliance:
  - compliance_checklists, compliance_audits, compliance_audit_items, corrective_actions
- tasks (admin workflows), notifications (in-app), email_delivery_logs (minimal)
- audit_log (field-level optional, but must capture critical actions + job events)

Security requirements:
- Enforce org_id scoping on every table.
- Implement ABAC conditions (role + org + tenant/participant/property assignment) for read/write.
- RLS policies if using Supabase; otherwise enforce in API guards/services.
- Redaction: implement PII masking in job payload views and logs.

3) PERMISSIONS (RBAC) + SCOPES (ABAC)
Implement roles at minimum:
- Admin, Property Manager, Inspector, Contractor Admin, Contractor, Standard User
Also support expanded operational roles referenced in the spec navigation (Ops Manager, Support Coordinator, Team Leader, Compliance Officer, Case Manager, Accounts, Support Worker) via role definitions + permission sets.
ABAC examples:
- contractor sees only assigned work orders and their related attachments
- inspector sees assigned inspections + templates
- property manager sees properties/leasing/work-orders in assigned portfolio
- admin sees everything within org; platform_admin sees platform-level settings if applicable

4) CORE UI / NAV
Web app must be clean, mobile-first, dark-theme friendly with improved contrast.
Implement accordion-style left navigation (Radix Collapsible) with role-based visibility but consistent structure.
Required pages/modules (minimum):
- Dashboard (portfolio stats, upcoming items, overdue work orders, recent completions, AI activity timeline)
- Properties (list, detail dashboard, logs, documents, compliance, entry notices, calendar)
- Leases/Tenants/Participants (profiles, expiry states, reminders, docs)
- Work Orders (CRUD, attachments, timeline, quotes, contractor assignment, status automation)
- Inspections (schedule, perform inspection wizard, offline drafts, photo capture, report, AI summary)
- Calendar (unified: inspections + work orders + recurring tasks; filters; reminders)
- Contractors (directory, profiles, metrics, insurance expiry alerts)
- Staff (profiles, onboarding, certifications, performance reviews)
- Documents (upload, versioning, expiry tracking, access control, AI suggestions, compare versions)
- Tag Management (categories, analytics, bulk operations)
- Templates Hub (DocumentTemplate/ContentBlock/GeneratedDocument builder with preview/settings)
- Form Processing (submissions, template library, analytics, bulk processing, review panel)
- AI & Automation:
  - AI Assistant (entry notice extraction, compliance analysis, report summarization, tenant inquiry responses, schedule optimization)
  - Agent Knowledge Management (sources, bindings, semantic search standard + contextual)
  - Automation Dashboard (health monitor, retraining triggers, proactive search automation)
- Compliance (checklists, audits, trend charts, corrective actions)
- Monitoring (job execution logs, health, uptime, queue stats)
- Settings (notification intervals, email prefs, integrations e.g., Snowflake)

5) WORKFLOWS (MUST IMPLEMENT)
A) Inspection workflow
- Create/schedule inspection -> assign inspector -> mobile inspection wizard
- Area/item checklist + condition rating + notes + photo evidence
- Offline-capable drafts (local cache) + sync on reconnect
- Generate report (PDF optional) with executive summary, key findings, severity, recommendations, cost estimates
- AI “Inspection Assistant” during capture (context-aware by area/item)
- Post-inspection: AI summarization button on completed reports (admin/authorized roles)

B) Work order workflow
- CRUD + attachments + priority/status timeline
- Contractor accept/decline (with reason) on mobile
- Quote request workflow (multi-step)
- Review/approval for completed work + 5-star rating updates contractor metrics
- Automated status updates (cron/worker):
  - auto-approve when contractor assigned
  - auto-start on scheduled date
  - mark overdue after threshold + notifications

C) Recurring task automation
- Define recurring inspection/work order rules
- Generate instances up to 90 days ahead
- Show recurring items with dashed borders in calendar and list views

D) Notifications
- In-app notification bell + read/unread
- Email notifications with admin-configurable preferences and intervals (7/3/1 days etc.)
- Consolidated summary notifications to prevent spam (especially for automation/health monitor)

E) Document intelligence
- Upload documents with type + access level + tags
- Auto-classification + key info extraction + tag suggestions in ONE AI call
- Expiry tracking (expired/expiring soon/valid) + daily expiry notifications
- Version history + AI semantic diff + risk impact analysis + caching
- Multi-doc Q&A: select multiple docs, ask questions, save session, export JSON, citations (doc title, page, excerpt, relevance)

F) AI form extraction
- FormSubmission lifecycle: pending -> extracting -> extracted -> needs review -> stored/failed
- FormTemplate library, versioning, usage stats, success rates
- GPT-4o vision (or equivalent) extraction into structured JSON with per-field confidence + validation errors
- Extract -> Review -> Enrich -> Store pipeline
- Bulk processing with concurrency limits (documents up to 20, AI extraction throttled)
- Seed initial templates listed in spec (Service Agreement, Lease, RTA Form 9, etc.) and then extend toward the “40 templates + 20 content blocks” library.

G) Entity extraction + linking + enrichment
- Extract entities (people/orgs/NDIS numbers/phones/emails/addresses/dates)
- Rule-based linking engine (custom rules, priorities, doc-type filters)
- Fuzzy matching fallback with visual reasoning and confidence bars
- Auto-link at ≥90%, queue for review at 70–90%, flag below 70%
- AI-enhanced reasoning for borderline matches (60–85%) comparing top 3 candidates
- Feedback capture for accept/reject/modify, feeding learning loop
- DSPy-inspired modular enrichment pipeline with orchestrator, metrics, and auto-apply at ≥90%

H) Semantic search (native embeddings)
- Implement text chunking (<=1000 chars, sentence boundary detection)
- Generate embeddings using text-embedding-3-small (1536 dims) with cosine similarity
- Store chunk vectors + metadata; ensure backfill job for existing docs
- Standard search + contextual search (keep last 3 Q/A exchanges to re-rank)
- Results show context snippet + expandable score breakdown
- “Did you mean” typo correction + related searches

I) Compliance audits
- Configurable checklists (RTRA 2008, NDIS, custom) with requirement-level criteria, criticality, legal references
- runComplianceAudit: scans docs + entities + property state; produces audit items with evidence, confidence, severity
- Corrective action plan generation with deadlines/priorities
- Trend charts and portfolio compliance scoring

J) Agent Knowledge Management + Automated AI Agent Workflows (v4.28.0 target)
Implement:
- scanKnowledgeSources: health scoring (0–100) detecting missing embeddings, expired docs, low-quality AI analysis, outdated content; create tasks with severity and recommended actions
- scheduledHealthMonitor: daily scan of active sources; consolidated email + urgent in-app notifications for critical (<60% or severity critical)
- agentRetrainingTrigger: detect knowledge source changes:
  - doc count change: moderate at 10%, major at 30%
  - health drop >= 20 points
  - time-based retraining if no checks for 30 days
  - create ai_retraining tasks for bound agents, record change history, pending flags
- proactiveSearchAutomation: analyze last 20 QA sessions per knowledge source; detect patterns:
  frequent topic, content gap, recurring theme, complex query, failed search
  confidence >= 0.75 triggers automated search, store top 5 results + findings in task metadata
- automatedWorkflowOrchestrator: runs health monitoring, retraining, proactive search in parallel with isolation and summary notification
- UI: AgentAutomationDashboard tab with toggles, run-now buttons, stats by task type/priority, recent tasks list

6) BACKGROUND JOBS (BullMQ + Redis)
Queues:
- notifications (retries w/ backoff)
- reminders
- document_processing (intelligence, embeddings, version compare)
- form_extraction
- enrichment_pipeline
- compliance_audits
- automation_health_monitor
- automation_retraining
- proactive_search
Job requirements:
- idempotent handlers
- consistent audit_log entries for start/finish/fail with redaction
- dead-letter strategy + admin “retry” controls (admin-only)

7) NON-FUNCTIONAL REQUIREMENTS
- Performance: server-side pagination, indexed queries, avoid N+1, cache heavy aggregations
- Reliability: retries with exponential backoff; graceful degradation if AI unavailable
- Security: strict access control; sanitize uploads; signed URLs for storage; secrets in env
- Compliance: immutable audit trail for key actions; document access levels enforced everywhere
- UX: fast, uncluttered, consistent; mobile dialogs full-screen where needed; touch targets 48px

8) DELIVERY / DEFINITION OF DONE
You must deliver:
- Working web + api + worker with docker-compose for Postgres + Redis + MinIO
- DB migrations + seeds (roles, permissions, starter templates, sample checklist(s))
- API docs + minimal operator docs (setup, env vars, cron schedule)
- Unit tests for core services (authz, linking, extraction validators, audit logging)
- E2E smoke tests for: upload->intelligence->search, inspection create->complete->report, work order assign->contractor accept, compliance audit run, knowledge source scan->task creation
- No “TODO” placeholders for core flows; if a feature must be staged, ship it behind a feature flag but include the full wiring.

9) OUTPUT FORMAT
Return:
- Implementation plan (ordered, with file paths)
- Completed code changes
- Migrations + seeds
- Test results summary
- Quickstart steps

Remember: match the spec’s behavior, terminology, and feature depth. Build the real thing, not a demo.
