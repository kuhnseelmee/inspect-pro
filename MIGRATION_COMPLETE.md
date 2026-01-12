# Migration Status

Supabase-only architecture is in place. The app no longer depends on any external platform SDKs.

## Completed
- Base44 SDK removed from `package.json` and codebase.
- Supabase Auth is the only authentication system.
- Supabase-backed data client in `src/api/dataClient.js`.
- Core RBAC + audit log migrations started in `supabase/migrations/`.

## In Progress
- Full schema migration for all entities.
- ABAC/RLS policies per table.
- Local dev docs and security policy documentation.
