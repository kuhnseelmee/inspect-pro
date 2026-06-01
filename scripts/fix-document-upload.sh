#!/bin/bash
# Quick fix script to apply the audit trigger fix directly to the running database

echo "Applying stack depth fix to audit_row_change function..."

npx supabase db execute --file supabase/migrations/20260116000000_fix_audit_stack_depth.sql

echo "Done! You should now be able to upload documents without the stack depth error."
