# Row Level Security (RLS) Overview

Inspect Pro uses Supabase Postgres Row Level Security (RLS) to enforce tenant isolation and role-based access.

## Roles (RBAC)

Seeded roles live in `public.roles` (see `supabase/seed.sql`). Minimum set:

- `super_admin`: full access across org
- `org_admin`: org admin access
- `care_coordinator`: participant care coordination
- `support_worker`: limited operational access
- `auditor`: read-only access for audits
- `readonly`: read-only access
- `participant_portal`: participant-facing access (future)

## Core concepts

- **Organization scope**: most tables include `org_id` and are filtered via `public.current_org_id()`.
- **Membership**: `public.org_members` links users to orgs with a `role`.
- **Session org context**: the frontend calls `public.set_org_context(org_id)` (through RPC) which sets a per-session Postgres setting used by `public.current_org_id()`.

Key helper functions are defined in `supabase/migrations/20250111060000_org_helpers.sql`.

## Membership helpers

- `public.current_org_id()`
- `public.is_org_member(org_id)`
- `public.is_org_admin(org_id)`
- `public.has_role(role_name, org_id)`

## Participants

Table: `public.participants`

- Each row has `org_id`.
- RLS policies require membership and gate access via `public.can_access_participant(participants.id)`.
- `public.can_access_participant()` allows access when the user is:
  - an org admin, or
  - has role `care_coordinator`, or
  - is a linked staff member and their staff id appears in `participants.assigned_staff_ids`.

See: `supabase/migrations/20250111061000_participants_org_rls.sql`.

## Contacts

Table: `public.contacts`

- Each row has `org_id`.
- Select: any org member.
- Insert/update/delete: org admin.

See: `supabase/migrations/20250111072000_contacts.sql`.

## Properties

Table: `public.properties`

- Each row has `org_id`.
- Select: any org member.
- Insert/update/delete: org admin.

See: `supabase/migrations/20250111070000_properties.sql`.

## Leases

Table: `public.leases`

- Each row has `org_id`.
- Select/insert/update/delete: org admin only.

See: `supabase/migrations/20250111076000_leases.sql`.

## Tenancy Agreements

Table: `public.tenancy_agreements`

- Each row has `org_id`.
- Select/insert/update/delete: org admin only.

See: `supabase/migrations/20250111077000_tenancy_agreements.sql`.

## Work Orders

Table: `public.work_orders`

- Each row has `org_id`.
- Select: any org member.
- Insert/update/delete: org admin.

See: `supabase/migrations/20250111074000_work_orders.sql`.

## Documents

Table: `public.documents`

- Each row has `org_id`.
- Select: org members can read their org's documents; `admin_only` documents require org admin or the uploader.
- Insert: org members; uploader is enforced as `auth.uid()`.
- Update/delete: org admin or uploader.

See: `supabase/migrations/20250111065000_documents.sql`.

## Staff

Table: `public.staff`

- Each row has `org_id`.
- Select: any org member.
- Insert/update/delete: org admin only.

See: `supabase/migrations/20250111060500_staff.sql`.

## Audit log

Guarantees (NDIS-friendly):

- Append-only: updates/deletes are blocked by trigger.
- Tamper-evident: each row stores `prev_hash` and `hash` (sha256 of previous hash + JSON payload).
- Actor attribution: `actor_user_id` + `actor_role` captured.
- Before/after/diff: table-change triggers store full row snapshots and a computed JSON diff.


Table: `public.audit_log`

- Insert is performed via triggers (not client-side).
- Policies allow read access to org admins.
- Hash chaining (`prev_hash`, `hash`) and an immutability trigger prevent tampering.

See: `supabase/migrations/20250110033000_core_auth_audit.sql` and `supabase/migrations/20250111064000_audit_triggers.sql`.

## Form Templates

Table: `public.form_templates`

- Global table accessible to all authenticated users (no org restrictions).
- Contains extraction schemas and AI prompts for document processing.

See: `supabase/migrations/20250111082100_form_templates.sql`.

## Inspection Templates

Table: `public.inspection_templates`

- Each row has `org_id` (via `current_org_id()`).
- Select: any authenticated user (read-only access).
- Insert/update/delete: org admin only.

See: `supabase/migrations/20250111082200_inspection_templates.sql`.

## Inspections

Table: `public.inspections`

- Each row has `org_id` (via `current_org_id()`).
- Select/insert/update/delete: any authenticated user.

See: `supabase/migrations/20250111082800_inspections.sql`.

## Form Submissions

Table: `public.form_submissions`

- Each row has `org_id` (via `current_org_id()`).
- Select/insert/update/delete: any authenticated user.

See: `supabase/migrations/20250111082900_form_submissions.sql`.

## Contracts

Table: `public.contracts`

- Each row has `org_id` (via `current_org_id()`).
- Select/insert/update/delete: any authenticated user.

See: `supabase/migrations/20250111083000_contracts.sql`.

## Performance Reviews

Table: `public.performance_reviews`

- Each row has `org_id` (via `current_org_id()`).
- Select/insert/update/delete: any authenticated user.

See: `supabase/migrations/20250111083100_performance_reviews.sql`.

## Notifications

Table: `public.notifications`

- Each row has `org_id` (via `current_org_id()`).
- Select: recipient or org members.
- Insert/update/delete: recipient or org members.

See: `supabase/migrations/20250111083200_notifications.sql`.

## Entry Notices

Table: `public.entry_notices`

- Each row has `org_id` (via `current_org_id()`).
- Select/insert/update/delete: any authenticated user.

See: `supabase/migrations/20250111083300_entry_notices.sql`.

## Auto Link Configs

Table: `public.auto_link_configs`

- Each row has `org_id` (via `current_org_id()`).
- Select/insert/update/delete: any authenticated user.

See: `supabase/migrations/20250111083400_auto_link_configs.sql`.

## Custom Entity Types

Table: `public.custom_entity_types`

- Each row has `org_id` (via `current_org_id()`).
- Select/insert/update/delete: any authenticated user.

See: `supabase/migrations/20250111083500_custom_entity_types.sql`.

## Document Templates

Table: `public.document_templates`

- Each row has `org_id` (via `current_org_id()`).
- Select/insert/update/delete: any authenticated user.

See: `supabase/migrations/20250111083600_document_templates.sql`.

## Content Blocks

Table: `public.content_blocks`

- Each row has `org_id` (via `current_org_id()`).
- Select/insert/update/delete: any authenticated user.

See: `supabase/migrations/20250111083700_content_blocks.sql`.

## Generated Documents

Table: `public.generated_documents`

- Each row has `org_id` (via `current_org_id()`).
- Select/insert/update/delete: any authenticated user.

See: `supabase/migrations/20250111083800_generated_documents.sql`.

## Tag Categories

Table: `public.tag_categories`

- Each row has `org_id` (via `current_org_id()`).
- Select/insert/update/delete: any authenticated user.

See: `supabase/migrations/20250111083900_tag_categories.sql`.

## Document AI Configs

Table: `public.document_ai_configs`

- Each row has `org_id` (via `current_org_id()`).
- Select/insert/update/delete: any authenticated user.

See: `supabase/migrations/20250111084000_document_ai_configs.sql`.

## Maintenance Reminder Configs

Table: `public.maintenance_reminder_configs`

- Each row has `org_id` (via `current_org_id()`).
- Select/insert/update/delete: any authenticated user.

See: `supabase/migrations/20250111084100_maintenance_reminder_configs.sql`.

## Storage

Storage is configured via Supabase Storage. The frontend uploads to a public bucket (default `Documents`).

See: `supabase/migrations/20250110035000_storage.sql` and `src/utils/supabaseStorage.js`.
