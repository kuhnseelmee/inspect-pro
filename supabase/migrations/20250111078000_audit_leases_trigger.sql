drop trigger if exists audit_leases_trigger on public.leases;
create trigger audit_leases_trigger
after insert or update or delete on public.leases
for each row execute function public.audit_row_change('leases');
