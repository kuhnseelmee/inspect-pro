# Inspect Pro - Local Development

This project runs locally using a Supabase local stack (Postgres + Auth + Storage) and a Vite React frontend.

## Prerequisites

- Node.js 18+
- Supabase CLI: https://supabase.com/docs/guides/local-development/cli/getting-started
- Docker (required by `supabase start`)

## Environment

Copy `.env.example` to `.env` and set:

- `SUPABASE_URL` (from `supabase start` output)
- `SUPABASE_ANON_KEY` (from `supabase start` output)
- Optional: `SUPABASE_STORAGE_BUCKET` (default `Documents`)
- Optional: `VITE_USE_DSPY_SERVICE=true` to enable form extraction via DSPy
- Optional: `DSPY_SERVICE_URL` (DSPy service base URL, e.g. `http://localhost:8000`)
- Optional: `VITE_RAG_PROXY_URL` (RAG-Anything proxy base URL, e.g. `http://localhost:8001`)
- Optional: `VITE_RAG_GLOBAL_INDEX_ID` (global index id, defaults to `global`)

Notes:
- The frontend supports both `SUPABASE_*` and legacy `VITE_SUPABASE_*` env vars.
- Do not add any Base44 credentials or endpoints.

## Start Supabase

```bash
supabase start
supabase db reset
```

`supabase db reset` applies migrations from `supabase/migrations/*` and runs `supabase/seed.sql`.

## Start the frontend

Recommended (matches project workflow):

```bash
pnpm install
pnpm dev
```

Alternative:

```bash
npm install
npm run dev
```

## What works locally today

- Supabase Auth (email/password)
- Organizations + profiles + RBAC tables
- Participants table with org-scoped RLS
- Staff table with org-scoped RLS
- Properties table with org-scoped RLS
- Form templates table (global, no RLS restrictions)
- Form submissions table with org-scoped RLS
- Inspection templates table with org-scoped RLS
- Inspections table with org-scoped RLS
- Contracts table with org-scoped RLS
- Performance reviews table with org-scoped RLS
- Notifications table with org-scoped RLS
- Entry notices table with org-scoped RLS
- Auto link configs table with org-scoped RLS
- Custom entity types table with org-scoped RLS
- Document templates table with org-scoped RLS
- Content blocks table with org-scoped RLS
- Generated documents table with org-scoped RLS
- Tag categories table with org-scoped RLS
- Document AI configs table with org-scoped RLS
- Maintenance reminder configs table with org-scoped RLS
- Supabase Storage uploads to the `Documents` bucket
- Documents table (`public.documents`) with org-scoped RLS
- Audit log table with hash-chaining + immutability enforcement
- DB triggers for auditing `participants`, `staff`, and `documents`

## Function Implementations

Key functions are now implemented with local stubs (returning "not available locally yet" messages):

- **Document Processing**: `extractFormData`, `processNDISDocument`, `documentIntelligence`, `extractEntities`, `linkExtractedEntities`
- **AI Functions**: `suggestFormTemplate`, `analyzeTemplates`, `invokeRAG`
- **Notifications**: `createNotification`
- **Staff Management**: `updateStaff`, `uploadParticipants`
- **Entity Enrichment**: `enrichEntity`, `extractParticipantProfile`, `extractWelcomePack`
- **Work Orders**: `createRecurringWorkOrders`, `sendAutomatedQuoteRequests`, `generateWorkOrderSummary`
- **Form Processing**: `seedFormTemplates`, `extractForm18a`

## What is not yet implemented

Some advanced AI/ML features and integrations still return "not available locally yet" messages, but core CRUD operations work with Supabase.

## RAG-Anything Local Proxy

To enable document ingestion and Q&A using RAG-Anything locally, run the proxy in
`rag-proxy/` and set `VITE_RAG_PROXY_URL` in your frontend `.env`. See
`rag-proxy/README.md` for setup details.
