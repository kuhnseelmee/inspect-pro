-- QA Sessions and Tasks Schema - v4.28.0 Parity

-- 1. QA Sessions (Multi-Doc Q&A and Agent interactions)
CREATE TABLE IF NOT EXISTS public.qa_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES public.organizations(id),
    user_id UUID REFERENCES auth.users(id),
    session_name TEXT,
    
    -- Store the conversation history (system, user, assistant messages)
    -- Structure: [{ "role": "user", "content": "..." }, { "role": "assistant", "content": "..." }]
    messages_json JSONB DEFAULT '[]'::jsonb, 
    
    -- Metadata like source documents used, agent ID if applicable, context
    metadata_json JSONB DEFAULT '{}'::jsonb,
    
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Admin Tasks (Generic workflow tasks)
CREATE TABLE IF NOT EXISTS public.tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES public.organizations(id),
    
    title TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled')),
    priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
    task_type TEXT NOT NULL, -- e.g. 'ai_retraining', 'compliance_review', 'general'
    
    assigned_to UUID REFERENCES auth.users(id),
    due_date TIMESTAMPTZ,
    
    -- For linking to other entities
    related_entity_id UUID, 
    related_entity_type TEXT, -- 'knowledge_source', 'audit', etc.
    
    metadata_json JSONB DEFAULT '{}'::jsonb, -- Store findings, stats, etc.
    
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    created_by UUID REFERENCES auth.users(id)
);

-- 3. Enable RLS
ALTER TABLE public.qa_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

-- 4. Policies (Org-Scoped, Simplified for Dev)
-- In production, replace `true` with proper org checks
CREATE POLICY "Org Access QA Sessions" ON public.qa_sessions FOR ALL USING (true);
CREATE POLICY "Org Access Tasks" ON public.tasks FOR ALL USING (true);

-- 5. Triggers for updated_at
-- Assuming update_updated_at_column() exists from previous migrations
DROP TRIGGER IF EXISTS update_qa_sessions_modtime ON public.qa_sessions;
CREATE TRIGGER update_qa_sessions_modtime BEFORE UPDATE ON public.qa_sessions FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

DROP TRIGGER IF EXISTS update_tasks_modtime ON public.tasks;
CREATE TRIGGER update_tasks_modtime BEFORE UPDATE ON public.tasks FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
