drop trigger if exists audit_tenancy_agreements_trigger on public.tenancy_agreements;
create trigger audit_tenancy_agreements_trigger
after insert or update or delete on public.tenancy_agreements
for each row execute function public.audit_row_change('tenancy_agreements');
