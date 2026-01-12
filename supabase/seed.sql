insert into public.roles (name, description)
values
  ('super_admin', 'Full access across the organization.'),
  ('org_admin', 'Organization administrator.'),
  ('care_coordinator', 'Coordinates participant care and plans.'),
  ('support_worker', 'Provides participant support services.'),
  ('auditor', 'Read-only access for audits.'),
  ('readonly', 'Read-only access for staff.'),
  ('participant_portal', 'Participant-facing portal access.')
on conflict (name) do nothing;
