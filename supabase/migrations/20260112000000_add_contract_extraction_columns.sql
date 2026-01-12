-- Add missing columns for contract form data extraction feature
-- Migration: 20260112000000_add_contract_extraction_columns

-- Add missing columns to form_templates table
ALTER TABLE public.form_templates
ADD COLUMN IF NOT EXISTS name text,
ADD COLUMN IF NOT EXISTS extraction_rules jsonb,
ADD COLUMN IF NOT EXISTS field_mappings jsonb,
ADD COLUMN IF NOT EXISTS template_type text;

-- Add missing columns to form_submissions table
ALTER TABLE public.form_submissions
ADD COLUMN IF NOT EXISTS status text,
ADD COLUMN IF NOT EXISTS extraction_status text DEFAULT 'pending',
ADD COLUMN IF NOT EXISTS processing_started_at timestamptz,
ADD COLUMN IF NOT EXISTS processing_completed_at timestamptz,
ADD COLUMN IF NOT EXISTS processing_errors jsonb;

-- Add indexes for new columns
CREATE INDEX IF NOT EXISTS form_templates_type_idx ON public.form_templates (template_type);
CREATE INDEX IF NOT EXISTS form_submissions_status_idx ON public.form_submissions (status);
CREATE INDEX IF NOT EXISTS form_submissions_extraction_status_idx ON public.form_submissions (extraction_status);