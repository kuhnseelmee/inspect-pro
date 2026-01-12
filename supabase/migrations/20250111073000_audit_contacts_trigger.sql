drop trigger if exists audit_contacts_trigger on public.contacts;
create trigger audit_contacts_trigger
after insert or update or delete on public.contacts
for each row execute function public.audit_row_change('contacts');
