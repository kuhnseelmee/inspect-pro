drop trigger if exists audit_documents_trigger on public.documents;
create trigger audit_documents_trigger
after insert or update or delete on public.documents
for each row execute function public.audit_row_change('documents');
