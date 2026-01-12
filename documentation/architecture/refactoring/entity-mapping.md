# Base44 → Supabase Entity Mapping (In Progress)

This document tracks the migration from Base44 entities to Supabase Postgres tables.

## Implemented (Supabase-backed)

- `Document` → `public.documents`
  - Source usage: `dataClient.entities.Document.*`
  - RLS: org-scoped; `admin_only` requires org admin or uploader
  - Migration: `supabase/migrations/20250111065000_documents.sql`
  - Notes: AI processing functions are not implemented locally yet (calls may no-op or log errors).

- `Participant` → `public.participants`
  - Source usage: `dataClient.entities.Participant.*`
  - RLS: org-scoped + ABAC via `public.can_access_participant(participants.id)`
  - Migrations:
    - `supabase/migrations/20250110034000_participants.sql`
    - `supabase/migrations/20250111061000_participants_org_rls.sql`

- `Contact` → `public.contacts`
  - Source usage: `dataClient.entities.Contact.*`
  - RLS: org-scoped; write requires org admin
  - Migration: `supabase/migrations/20250111072000_contacts.sql`

- `Property` → `public.properties`
  - Source usage: `dataClient.entities.Property.*`
  - RLS: org-scoped; write requires org admin
  - Migration: `supabase/migrations/20250111070000_properties.sql`

- `WorkOrder` → `public.work_orders`
  - Source usage: `dataClient.entities.WorkOrder.*`
  - RLS: org-scoped; write requires org admin
  - Migration: `supabase/migrations/20250111074000_work_orders.sql`

- `Lease` → `public.leases`
  - Source usage: `dataClient.entities.Lease.*`
  - RLS: org-scoped; admin-only
  - Migration: `supabase/migrations/20250111076000_leases.sql`

- `GeneralTenancyAgreement` → `public.tenancy_agreements`
  - Source usage: `dataClient.entities.GeneralTenancyAgreement.*`
  - RLS: org-scoped; admin-only
  - Migration: `supabase/migrations/20250111077000_tenancy_agreements.sql`

- `FormTemplate` → `public.form_templates`
  - Source usage: `dataClient.entities.FormTemplate.*`
  - RLS: global (no restrictions)
  - Migration: `supabase/migrations/20250111082100_form_templates.sql`

- `InspectionTemplate` → `public.inspection_templates`
  - Source usage: `dataClient.entities.InspectionTemplate.*`
  - RLS: org-scoped; admin-only for write operations
  - Migration: `supabase/migrations/20250111082200_inspection_templates.sql`

- `Inspection` → `public.inspections`
  - Source usage: `dataClient.entities.Inspection.*`
  - RLS: org-scoped
  - Migration: `supabase/migrations/20250111082800_inspections.sql`

- `FormSubmission` → `public.form_submissions`
  - Source usage: `dataClient.entities.FormSubmission.*`
  - RLS: org-scoped
  - Migration: `supabase/migrations/20250111082900_form_submissions.sql`

- `Contract` → `public.contracts`
  - Source usage: `dataClient.entities.Contract.*`
  - RLS: org-scoped
  - Migration: `supabase/migrations/20250111083000_contracts.sql`

- `PerformanceReview` → `public.performance_reviews`
  - Source usage: `dataClient.entities.PerformanceReview.*`
  - RLS: org-scoped
  - Migration: `supabase/migrations/20250111083100_performance_reviews.sql`

- `Notification` → `public.notifications`
  - Source usage: `dataClient.entities.Notification.*`
  - RLS: recipient-based access control
  - Migration: `supabase/migrations/20250111083200_notifications.sql`

- `EntryNotice` → `public.entry_notices`
  - Source usage: `dataClient.entities.EntryNotice.*`
  - RLS: org-scoped
  - Migration: `supabase/migrations/20250111083300_entry_notices.sql`

- `AutoLinkConfig` → `public.auto_link_configs`
  - Source usage: `dataClient.entities.AutoLinkConfig.*`
  - RLS: org-scoped
  - Migration: `supabase/migrations/20250111083400_auto_link_configs.sql`

- `CustomEntityType` → `public.custom_entity_types`
  - Source usage: `dataClient.entities.CustomEntityType.*`
  - RLS: org-scoped
  - Migration: `supabase/migrations/20250111083500_custom_entity_types.sql`

- `DocumentTemplate` → `public.document_templates`
  - Source usage: `dataClient.entities.DocumentTemplate.*`
  - RLS: org-scoped
  - Migration: `supabase/migrations/20250111083600_document_templates.sql`

- `ContentBlock` → `public.content_blocks`
  - Source usage: `dataClient.entities.ContentBlock.*`
  - RLS: org-scoped
  - Migration: `supabase/migrations/20250111083700_content_blocks.sql`

- `GeneratedDocument` → `public.generated_documents`
  - Source usage: `dataClient.entities.GeneratedDocument.*`
  - RLS: org-scoped
  - Migration: `supabase/migrations/20250111083800_generated_documents.sql`

- `TagCategory` → `public.tag_categories`
  - Source usage: `dataClient.entities.TagCategory.*`
  - RLS: org-scoped
  - Migration: `supabase/migrations/20250111083900_tag_categories.sql`

- `DocumentAIConfig` → `public.document_ai_configs`
  - Source usage: `dataClient.entities.DocumentAIConfig.*`
  - RLS: org-scoped
  - Migration: `supabase/migrations/20250111084000_document_ai_configs.sql`

- `MaintenanceReminderConfig` → `public.maintenance_reminder_configs`
  - Source usage: `dataClient.entities.MaintenanceReminderConfig.*`
  - RLS: org-scoped
  - Migration: `supabase/migrations/20250111084100_maintenance_reminder_configs.sql`

- `Staff` → `public.staff`
  - Source usage: `dataClient.entities.Staff.*`
  - RLS: org-scoped; write requires org admin
  - Migration: `supabase/migrations/20250111060500_staff.sql`

- `User` → `public.profiles` (linked to `auth.users`)
  - Source usage: `dataClient.entities.User.*`
  - Note: `profiles` is the app-facing user record (role + metadata)
  - Migration: `supabase/migrations/20250110033000_core_auth_audit.sql`

## Partial / stubbed locally

These appear in the UI but are not yet migrated. Calls will throw "not available locally yet" via `src/api/dataClient.js`.

- document-processing functions (`processNDISDocument`, `documentIntelligence`, etc.)
- Inspections
- Leases / tenancy agreements
- Work orders / inspections
- Most maintenance/inspection/compliance entities
- Inspections

## Cross-cutting security

- Org context helpers + membership RBAC: `supabase/migrations/20250111060000_org_helpers.sql`
- Audit log schema (hash-chained, immutable): `supabase/migrations/20250110033000_core_auth_audit.sql`
- Audit triggers for critical tables: `supabase/migrations/20250111064000_audit_triggers.sql`
