-- Add external_id for imported form template identifiers
ALTER TABLE public.form_templates
ADD COLUMN IF NOT EXISTS external_id text;
