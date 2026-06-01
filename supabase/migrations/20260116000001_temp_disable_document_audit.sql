-- Temporary workaround: Disable audit trigger for documents to avoid stack depth error
-- This allows uploads to work while we apply the proper fix

DROP TRIGGER IF EXISTS audit_documents_trigger ON public.documents;

-- You can re-enable it after applying the fix migration
