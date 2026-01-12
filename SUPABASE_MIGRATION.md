# Supabase Migration Status

Supabase is now the sole auth and database backend for this app. All platform-specific dependencies have been removed.

## Current Implementation
- Auth context: `src/contexts/AuthContext.jsx`
- Data client: `src/api/dataClient.js`
- Migrations: `supabase/migrations/`
- Seed data: `supabase/seed.sql`
- Storage policies: `supabase/migrations/20250110035000_storage.sql`

## Local Setup
1. Copy `.env.example` to `.env` and set Supabase values.
2. Start Supabase: `supabase start`
3. Apply migrations (if needed): `supabase db reset`

## Data Imports
- Participant CSV import helpers are in `scripts/`.
- The import process now maps legacy IDs to `legacy_id` in `public.participants`.

See `README_LOCAL.md` (to be added) for end-to-end local setup.
