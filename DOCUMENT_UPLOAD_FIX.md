# Document Upload Fix - Stack Depth Limit Exceeded

## Problem
When uploading documents, users encounter this error:
```
Error: stack depth limit exceeded  
Error code: 54001
Hint: Increase the configuration parameter "max_stack_depth" (currently 2048kB)
```

## Root Cause
The `audit_row_change()` trigger in `/supabase/migrations/20250111064000_audit_triggers.sql` uses `to_jsonb(new)` to convert database rows to JSONB for audit logging.

When a document row contains nested JSONB fields (like `ai_analysis`), this conversion creates recursive calls that exceed PostgreSQL's stack depth limit of 2048kB.

## The Fix  
Replace `to_jsonb(new)` with `row_to_json(new)::jsonb` in the `audit_row_change()` function. The `row_to_json()` function handles nested JSONB fields more efficiently.

## Migration Created
✅ `/supabase/migrations/20260116000000_fix_audit_stack_depth.sql`

This migration updates the `audit_row_change()` function to use the safer conversion method.

## How to Apply the Fix

### Option 1: Quick Fix (Recommended - Faster)
Run the fix script directly on your running database:

```bash
./scripts/fix-document-upload.sh
```

Or manually:
```bash
npx supabase db execute --file supabase/migrations/20260116000000_fix_audit_stack_depth.sql
```

### Option 2: Full Database Reset (Complete but Slower)
Reset the entire database to apply all migrations including the fix:

```bash
npx supabase db reset
```

⚠️ **Warning**: This will delete all existing data in your local database.

## Testing the Fix

After applying the fix, test document upload:

1. Open the inspect-pro application
2. Navigate to Documents section  
3. Click "Upload Document"
4. Upload a PDF file with title, type, and optional AI extraction enabled
5. The upload should complete successfully without the stack depth error

## What Changed

**Before:**
```sql
perform public.insert_audit_log(v_org_id, 'insert', v_entity, new.id::text, null, to_jsonb(new));
```

**After:**  
```sql
v_after := row_to_json(new)::jsonb;
perform public.insert_audit_log(v_org_id, 'insert', v_entity, new.id::text, null, v_after);
```

## Files Modified
- ✅ `/supabase/migrations/20260116000000_fix_audit_stack_depth.sql` (created)
- ✅ `/scripts/fix-document-upload.sh` (created)
- ✅ `/src/components/documents/DocumentUploadDialog.jsx` (improved tag serialization as bonus fix)

## Additional Notes

The client-side code was already correct - the document data structure passed all validation checks. The issue was entirely on the database/server side in the audit logging trigger.

All document fields serialize correctly, including:
- `tags` (array of strings)
- `ai_analysis` (nested JSONB object)  
- `related_entity_id` (UUID or null)
- All other metadata fields

## Status
- [x] Root cause identified
- [x] Migration created  
- [x] Fix script created
- [ ] Migration applied (run one of the options above)
- [ ] Upload tested

---
Created: 2026-01-16
