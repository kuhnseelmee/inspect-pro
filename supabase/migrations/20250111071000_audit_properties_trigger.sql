drop trigger if exists audit_properties_trigger on public.properties;
create trigger audit_properties_trigger
after insert or update or delete on public.properties
for each row execute function public.audit_row_change('properties');
