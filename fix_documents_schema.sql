-- Create is_org_admin function based on org_members table
CREATE OR REPLACE FUNCTION public.is_org_admin(target_org uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  select exists(
    select 1 from public.org_members m
    where m.org_id = target_org 
    and m.user_id = auth.uid()
    and m.role IN ('org_admin', 'super_admin')
  );
$$;

-- Alter documents table to include missing columns
ALTER TABLE public.documents
ADD COLUMN IF NOT EXISTS title text,
ADD COLUMN IF NOT EXISTS description text,
ADD COLUMN IF NOT EXISTS document_type text NOT NULL DEFAULT 'other',
ADD COLUMN IF NOT EXISTS related_entity_type text,
ADD COLUMN IF NOT EXISTS related_entity_id uuid,
ADD COLUMN IF NOT EXISTS issue_date date,
ADD COLUMN IF NOT EXISTS expiry_date date,
ADD COLUMN IF NOT EXISTS access_level text NOT NULL DEFAULT 'admin_only',
ADD COLUMN IF NOT EXISTS tags jsonb NOT NULL DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS file_url text,
ADD COLUMN IF NOT EXISTS file_name text,
ADD COLUMN IF NOT EXISTS file_size bigint,
ADD COLUMN IF NOT EXISTS file_type text,
ADD COLUMN IF NOT EXISTS uploaded_by text,
ADD COLUMN IF NOT EXISTS uploaded_by_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL DEFAULT auth.uid(),
ADD COLUMN IF NOT EXISTS uploaded_at timestamptz NOT NULL DEFAULT now(),
ADD COLUMN IF NOT EXISTS ai_enabled boolean NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS ai_analysis jsonb;

-- Indexes for performance
CREATE INDEX IF NOT EXISTS documents_org_uploaded_at_idx ON public.documents (org_id, uploaded_at DESC);
CREATE INDEX IF NOT EXISTS documents_org_type_idx ON public.documents (org_id, document_type);
CREATE INDEX IF NOT EXISTS documents_related_idx ON public.documents (org_id, related_entity_type, related_entity_id);
CREATE INDEX IF NOT EXISTS documents_tags_gin_idx ON public.documents USING gin (tags);

-- Update access policies to use new columns
-- We drop existing policies to be safe and recreate them

DROP POLICY IF EXISTS "documents_org_select_select" ON public.documents;
CREATE POLICY "documents_org_select_select" ON public.documents
FOR SELECT TO authenticated
USING (
  public.is_org_member(org_id)
  AND (
    access_level <> 'admin_only'
    OR public.is_org_admin(org_id)
    OR uploaded_by_user_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "documents_org_insert_insert" ON public.documents;
CREATE POLICY "documents_org_insert_insert" ON public.documents
FOR INSERT TO authenticated
WITH CHECK (
  public.is_org_member(org_id)
);

DROP POLICY IF EXISTS "documents_org_update_update" ON public.documents;
CREATE POLICY "documents_org_update_update" ON public.documents
FOR UPDATE TO authenticated
USING (
  public.is_org_admin(org_id)
  OR uploaded_by_user_id = auth.uid()
);

DROP POLICY IF EXISTS "documents_org_delete_delete" ON public.documents;
CREATE POLICY "documents_org_delete_delete" ON public.documents
FOR DELETE TO authenticated
USING (
  public.is_org_admin(org_id)
  OR uploaded_by_user_id = auth.uid()
);

-- Backfill title from name if empty
UPDATE public.documents SET title = name WHERE title IS NULL AND name IS NOT NULL;
