# Base44 Removal Checklist

Goal: ensure the project runs 100% locally with **no Base44 dependencies**.

## Packages

- [x] No `@base44/sdk` dependency in `package.json`
- [x] No Base44 build hooks/scripts in `package.json`

## Source code

- [x] No Base44 imports in `src/**/*.{js,jsx}`
- [x] No Base44 URLs (e.g. `base44.app`) referenced in application code
- [x] No Base44 auth module usage (redirect-to-Base44 login)

## Environment

- [x] Standardized Supabase variables documented: `SUPABASE_URL`, `SUPABASE_ANON_KEY`
- [x] `.env.example` does not require any Base44 keys
- [ ] If present in a developer-local `.env`, remove `VITE_BASE44_*` variables (not used by the app)

## Data layer

- [x] `src/api/dataClient.js` uses Supabase client for mapped entities
- [x] Unmigrated Base44 entities/functions throw "not available locally yet" errors (documented substitute)

## Verification

Recommended checks from repo root:

- `grep -R "base44" src supabase documentation README* package.json package-lock.json`
- `npm run build`
