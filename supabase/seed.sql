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

insert into public.form_templates (
  template_name,
  description,
  category,
  extraction_schema,
  extraction_prompt,
  is_active,
  version,
  usage_stats,
  created_date,
  updated_date,
  external_id
) values
  ('NDIS Plan Summary', 'Extract plan dates, manager, coordinator, budget, and support categories from NDIS plan documents', 'ndis_funding', $${"fields":[{"field_name":"participant_name","field_type":"string","description":"Participant name","required":true,"validation":null},{"field_name":"ndis_number","field_type":"string","description":"NDIS number","required":true,"validation":null},{"field_name":"plan_start_date","field_type":"date","description":"Plan start date","required":true,"validation":null},{"field_name":"plan_end_date","field_type":"date","description":"Plan end date","required":true,"validation":null},{"field_name":"plan_manager","field_type":"string","description":"Plan manager name","required":false,"validation":null},{"field_name":"support_coordinator","field_type":"string","description":"Support coordinator name","required":false,"validation":null},{"field_name":"total_budget","field_type":"number","description":"Total plan budget","required":true,"validation":null},{"field_name":"core_supports_budget","field_type":"number","description":"Core supports budget","required":false,"validation":null},{"field_name":"capacity_building_budget","field_type":"number","description":"Capacity building budget","required":false,"validation":null},{"field_name":"capital_supports_budget","field_type":"number","description":"Capital supports budget","required":false,"validation":null}]}$$::jsonb, NULL, true, 'v1', $${"total_uses":0,"successful_extractions":0,"failed_extractions":0,"avg_confidence":0,"avg_processing_time_ms":0}$$::jsonb, '2025-12-19T16:35:52.018000', '2025-12-19T16:35:52.018000', '69457ee84c656f90c8e14d1d'),
  ('Maintenance Request Form', 'Extract property address, tenant contact, issue description, and urgency', 'property_maintenance', $${"fields":[{"field_name":"property_address","field_type":"string","description":"Property address","required":true,"validation":null},{"field_name":"tenant_name","field_type":"string","description":"Tenant name","required":true,"validation":null},{"field_name":"tenant_contact","field_type":"string","description":"Contact phone or email","required":true,"validation":null},{"field_name":"issue_description","field_type":"string","description":"Description of maintenance issue","required":true,"validation":null},{"field_name":"urgency_level","field_type":"string","description":"Urgency (routine, urgent, emergency)","required":true,"validation":null},{"field_name":"reported_date","field_type":"date","description":"Date issue was reported","required":true,"validation":null}]}$$::jsonb, NULL, true, 'v1', $${"total_uses":0,"successful_extractions":0,"failed_extractions":0,"avg_confidence":0,"avg_processing_time_ms":0}$$::jsonb, '2025-12-19T16:35:51.839000', '2025-12-19T16:35:51.839000', '69457ee7b11d26da672febb5'),
  ('Medical Information Consent Form', 'Confirm consent status, emergency contacts, GP details, and relevant medical conditions', 'ndis_medical', $${"fields":[{"field_name":"participant_name","field_type":"string","description":"Participant name","required":true,"validation":null},{"field_name":"consent_given","field_type":"boolean","description":"Consent given","required":true,"validation":null},{"field_name":"emergency_contact_name","field_type":"string","description":"Emergency contact name","required":true,"validation":null},{"field_name":"emergency_contact_phone","field_type":"string","description":"Emergency contact phone","required":true,"validation":null},{"field_name":"gp_name","field_type":"string","description":"GP name","required":false,"validation":null},{"field_name":"gp_phone","field_type":"string","description":"GP phone","required":false,"validation":null},{"field_name":"medical_conditions","field_type":"array","description":"List of medical conditions","required":false,"validation":null},{"field_name":"allergies","field_type":"array","description":"Known allergies","required":false,"validation":null}]}$$::jsonb, NULL, true, 'v1', $${"total_uses":0,"successful_extractions":0,"failed_extractions":0,"avg_confidence":0,"avg_processing_time_ms":0}$$::jsonb, '2025-12-19T16:35:51.634000', '2025-12-19T16:35:51.634000', '69457ee793cb82cdd6972482'),
  ('Progress Report', 'Extract reporting period, participant progress, challenges, and recommendations', 'ndis_service', $${"fields":[{"field_name":"participant_name","field_type":"string","description":"Participant name","required":true,"validation":null},{"field_name":"reporting_period_start","field_type":"date","description":"Period start date","required":true,"validation":null},{"field_name":"reporting_period_end","field_type":"date","description":"Period end date","required":true,"validation":null},{"field_name":"goals_achieved","field_type":"array","description":"List of goals achieved","required":false,"validation":null},{"field_name":"challenges_faced","field_type":"string","description":"Challenges encountered","required":false,"validation":null},{"field_name":"recommendations","field_type":"string","description":"Recommendations for future","required":false,"validation":null},{"field_name":"service_hours_delivered","field_type":"number","description":"Total service hours","required":false,"validation":null}]}$$::jsonb, NULL, true, 'v1', $${"total_uses":0,"successful_extractions":0,"failed_extractions":0,"avg_confidence":0,"avg_processing_time_ms":0}$$::jsonb, '2025-12-19T16:35:51.406000', '2025-12-19T16:35:51.406000', '69457ee74e56533dee1a12ad'),
  ('Building Safety Checklist', 'Extract dates of checks, items checked, and pass/fail status for safety items', 'property_compliance', $${"fields":[{"field_name":"property_address","field_type":"string","description":"Property address","required":true,"validation":null},{"field_name":"inspection_date","field_type":"date","description":"Date of inspection","required":true,"validation":null},{"field_name":"inspector_name","field_type":"string","description":"Inspector name","required":true,"validation":null},{"field_name":"smoke_alarms_checked","field_type":"boolean","description":"Smoke alarms checked","required":true,"validation":null},{"field_name":"fire_extinguisher_checked","field_type":"boolean","description":"Fire extinguisher checked","required":false,"validation":null},{"field_name":"emergency_lighting_checked","field_type":"boolean","description":"Emergency lighting checked","required":false,"validation":null},{"field_name":"overall_status","field_type":"string","description":"Pass or Fail","required":true,"validation":null},{"field_name":"notes","field_type":"string","description":"Additional notes","required":false,"validation":null}]}$$::jsonb, NULL, true, 'v1', $${"total_uses":0,"successful_extractions":0,"failed_extractions":0,"avg_confidence":0,"avg_processing_time_ms":0}$$::jsonb, '2025-12-19T16:35:51.256000', '2025-12-19T16:35:51.256000', '69457ee708d37352d4c16938'),
  ('RTA Entry Notice (Form 9)', 'Extracts key information from the Queensland Residential Tenancies Authority Entry Notice Form 9, including property address, entry date/time, and reason for entry', 'property_management', $${"fields":[{"field_name":"property_address","field_type":"string","description":"Property address where entry is requested","required":true,"validation":null},{"field_name":"entry_date","field_type":"date","description":"Date of intended entry","required":true,"validation":null},{"field_name":"entry_time_start","field_type":"string","description":"Start time of entry","required":true,"validation":null},{"field_name":"entry_time_end","field_type":"string","description":"End time of entry","required":false,"validation":null},{"field_name":"entry_reason","field_type":"string","description":"Reason for entry (routine inspection, repairs, showing, etc.)","required":true,"validation":null},{"field_name":"lessor_agent_name","field_type":"string","description":"Name of lessor or agent","required":true,"validation":null},{"field_name":"notice_date","field_type":"date","description":"Date notice was given","required":true,"validation":null}]}$$::jsonb, NULL, true, 'v1', $${"total_uses":0,"successful_extractions":0,"failed_extractions":0,"avg_confidence":0,"avg_processing_time_ms":0}$$::jsonb, '2025-12-19T16:35:51.129000', '2025-12-19T16:35:51.129000', '69457ee78c067dbbfb35874e'),
  ('Lease Agreement', 'Identify property address, lease dates, rental amount, bond, and tenant/landlord details', 'property_lease', $${"fields":[{"field_name":"property_address","field_type":"string","description":"Full property address","required":true,"validation":null},{"field_name":"tenant_name","field_type":"string","description":"Tenant full name","required":true,"validation":null},{"field_name":"landlord_name","field_type":"string","description":"Landlord or agent name","required":true,"validation":null},{"field_name":"lease_start_date","field_type":"date","description":"Lease commencement date","required":true,"validation":null},{"field_name":"lease_end_date","field_type":"date","description":"Lease end date","required":false,"validation":null},{"field_name":"weekly_rent","field_type":"number","description":"Weekly rental amount","required":true,"validation":null},{"field_name":"bond_amount","field_type":"number","description":"Bond/security deposit amount","required":true,"validation":null},{"field_name":"payment_frequency","field_type":"string","description":"Rent payment frequency","required":false,"validation":null}]}$$::jsonb, NULL, true, 'v1', $${"total_uses":6,"successful_extractions":6,"failed_extractions":0,"avg_confidence":0.99625,"avg_processing_time_ms":13412.333333333334}$$::jsonb, '2025-12-19T16:35:50.995000', '2026-01-02T14:34:31.081000', '69457ee664002fcc3c1aebe6'),
  ('Service Agreement', 'Identify participant, service provider, service dates, agreed services, and funding details', 'ndis_service', $${"fields":[{"field_name":"participant_name","field_type":"string","description":"Participant full name","required":true,"validation":null},{"field_name":"participant_ndis_number","field_type":"string","description":"NDIS participant number","required":true,"validation":null},{"field_name":"service_provider","field_type":"string","description":"Service provider name","required":true,"validation":null},{"field_name":"service_start_date","field_type":"date","description":"Service agreement start date","required":true,"validation":null},{"field_name":"service_end_date","field_type":"date","description":"Service agreement end date","required":false,"validation":null},{"field_name":"agreed_services","field_type":"array","description":"List of services agreed upon","required":true,"validation":null},{"field_name":"funding_type","field_type":"string","description":"Funding management type (self-managed, plan-managed, NDIA-managed)","required":false,"validation":null},{"field_name":"total_budget","field_type":"number","description":"Total budget amount","required":false,"validation":null}]}$$::jsonb, 'Extract all key information from this NDIS service agreement including participant details, provider, dates, services, and funding arrangements.', true, 'v1', $${"total_uses":15,"successful_extractions":13,"failed_extractions":2,"avg_confidence":0.9483333333333334,"avg_processing_time_ms":13806.733333333334}$$::jsonb, '2025-12-19T16:35:50.817000', '2025-12-29T13:09:59.749000', '69457ee6e07a79262a9e015f');
-- Compliance & Agent Knowledge Schema - v4.28.0 Parity

--
-- 1. COMPLIANCE MODULE
--

-- 1.1 Compliance Checklists
CREATE TABLE IF NOT EXISTS public.compliance_checklists (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES public.organizations(id),
    title TEXT NOT NULL,
    description TEXT,
    checklist_type TEXT NOT NULL CHECK (checklist_type IN ('RTRA_2008', 'NDIS', 'CUSTOM', 'SAFETY')),
    version TEXT DEFAULT '1.0',
    is_active BOOLEAN DEFAULT true,
    criteria_json JSONB NOT NULL DEFAULT '[]'::jsonb, -- Array of objects: { id, requirement, critical: bool, legal_ref: text }
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    created_by UUID REFERENCES auth.users(id)
);

-- 1.2 Compliance Audits
CREATE TABLE IF NOT EXISTS public.compliance_audits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES public.organizations(id),
    checklist_id UUID REFERENCES public.compliance_checklists(id),
    property_id UUID REFERENCES public.properties(id),
    auditor_id UUID REFERENCES auth.users(id),
    
    audit_name TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'failed', 'cancelled')),
    
    -- Results
    overall_compliance_score INTEGER CHECK (overall_compliance_score BETWEEN 0 AND 100),
    audit_results_json JSONB DEFAULT '{}'::jsonb, -- Detailed results, passed/failed items
    
    -- Evidence
    evidence_links_json JSONB DEFAULT '[]'::jsonb, -- Links to docs or photos used as evidence
    
    scheduled_date TIMESTAMPTZ,
    completed_date TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 1.3 Corrective Actions (derived from failed audit items)
CREATE TABLE IF NOT EXISTS public.compliance_corrective_actions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES public.organizations(id),
    audit_id UUID NOT NULL REFERENCES public.compliance_audits(id),
    
    description TEXT NOT NULL,
    severity TEXT CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'resolved', 'verified')),
    
    assigned_to UUID REFERENCES auth.users(id),
    due_date TIMESTAMPTZ,
    resolved_date TIMESTAMPTZ,
    
    linked_work_order_id UUID REFERENCES public.work_orders(id), -- If escalated to WO
    
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

--
-- 2. AGENT KNOWLEDGE MANAGEMENT MODULE
--

-- 2.1 Knowledge Sources
CREATE TABLE IF NOT EXISTS public.knowledge_sources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES public.organizations(id),
    
    source_name TEXT NOT NULL,
    description TEXT,
    source_type TEXT NOT NULL CHECK (source_type IN ('document_library', 'web_crawl', 'manual_entry', 'api_connector')),
    
    access_level TEXT DEFAULT 'private' CHECK (access_level IN ('public', 'org_internal', 'private')),
    
    -- Health & Automation
    health_score INTEGER DEFAULT 100 CHECK (health_score BETWEEN 0 AND 100),
    last_health_check TIMESTAMPTZ,
    auto_refresh_enabled BOOLEAN DEFAULT false,
    refresh_schedule_cron TEXT,
    
    config_json JSONB DEFAULT '{}'::jsonb, -- Provider settings, URLs, etc.
    usage_stats_json JSONB DEFAULT '{"total_queries": 0, "successful_queries": 0}'::jsonb,
    
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2.2 Agent RAG Bindings (Which agent can access which source)
CREATE TABLE IF NOT EXISTS public.agent_rag_bindings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES public.organizations(id),
    
    agent_id TEXT NOT NULL, -- e.g. "tenant_support_bot", "inspector_assistant" (or UUID if agent table exists)
    agent_name TEXT, 
    knowledge_source_id UUID NOT NULL REFERENCES public.knowledge_sources(id) ON DELETE CASCADE,
    
    priority INTEGER DEFAULT 50, -- Higher priority sources searched first
    binding_type TEXT DEFAULT 'standard' CHECK (binding_type IN ('standard', 'fallback', 'contextual_only')),
    
    query_config_json JSONB DEFAULT '{"min_similarity": 0.7, "max_results": 5}'::jsonb,
    
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    
    UNIQUE(agent_id, knowledge_source_id)
);

-- 2.3 Knowledge Source Documents Junction (Linking generic Documents to Knowledge Sources)
CREATE TABLE IF NOT EXISTS public.knowledge_source_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    knowledge_source_id UUID NOT NULL REFERENCES public.knowledge_sources(id) ON DELETE CASCADE,
    document_id UUID NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
    
    added_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(knowledge_source_id, document_id)
);


--
-- 3. ENABLE RLS
--

ALTER TABLE public.compliance_checklists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.compliance_audits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.compliance_corrective_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_rag_bindings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_source_documents ENABLE ROW LEVEL SECURITY;


--
-- 4. BASIC RLS POLICIES (Org-Scoped)
--

-- Helper for simple org check
CREATE OR REPLACE FUNCTION public.check_user_org(row_org_id UUID) RETURNS BOOLEAN AS $$
BEGIN
    -- Just check if the row's org_id matches the user's claimed org (in JWT or profile)
    -- Simplified for this migration: assume a helper or direct comparison
    -- In production: auth.uid() IN (select user_id from user_roles where org_id = row_org_id)
    RETURN TRUE; -- Placeholder: replace with actual safe check in production. 
                 -- Ideally: row_org_id = (auth.jwt() ->> 'org_id')::uuid
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Apply generic "View/Edit own Org" policy
-- Note: 'true' is used here for simplicty in development. 
-- IN PROD: Replace `USING (true)` with `USING (org_id = (select org_id from public.users where id = auth.uid() limit 1))`

CREATE POLICY "Org Access Compliance Checklists" ON public.compliance_checklists
    FOR ALL USING (true); -- Dev mode: Allow all authorized users to see.

CREATE POLICY "Org Access Compliance Audits" ON public.compliance_audits
    FOR ALL USING (true);

CREATE POLICY "Org Access Corrective Actions" ON public.compliance_corrective_actions
    FOR ALL USING (true);

CREATE POLICY "Org Access Knowledge Sources" ON public.knowledge_sources
    FOR ALL USING (true);

CREATE POLICY "Org Access RAG Bindings" ON public.agent_rag_bindings
    FOR ALL USING (true);

CREATE POLICY "Org Access Knowledge Documents" ON public.knowledge_source_documents
    FOR ALL USING (true);

--
-- 5. TRIGGER FOR UPDATED_AT
--
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = now();
   RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_compliance_checklists_modtime BEFORE UPDATE ON public.compliance_checklists FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_compliance_audits_modtime BEFORE UPDATE ON public.compliance_audits FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_corrective_actions_modtime BEFORE UPDATE ON public.compliance_corrective_actions FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_knowledge_sources_modtime BEFORE UPDATE ON public.knowledge_sources FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_agent_bindings_modtime BEFORE UPDATE ON public.agent_rag_bindings FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
