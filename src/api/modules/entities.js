// src/api/modules/entities.js
import { supabase } from '@/lib/supabase';
import { getCurrentOrgId, initializeOrgContext, orgScopedTables } from './auth.js';

const jsonArrayColumns = new Set([
  'languages',
  'behavioural_triggers',
  'calming_strategies',
  'allergies',
  'dietary_requirements',
  'consent_flags',
  'profile_vector',
  'tags',
  'assigned_staff_ids',
]);

const jsonObjectColumns = new Set(['ndis_plan']);

const booleanColumns = new Set(['km_requires_preapproval', 'is_sample']);

const scopeQueryToOrg = (query, tableName) => {
  if (!orgScopedTables.has(tableName)) {
    return query;
  }

  const orgId = getCurrentOrgId();
  if (!orgId) {
    return query;
  }

  return query.eq('org_id', orgId);
};

const normalizeJsonValue = (value, fallback) => {
  if (value === undefined || value === null || String(value).trim() === '') {
    return fallback;
  }
  const text = String(value).trim();
  try {
    return JSON.parse(text);
  } catch {
    return fallback;
  }
};

const normalizeBooleanValue = (value) => {
  if (value === undefined || value === null || value === '') {
    return null;
  }
  if (typeof value === 'boolean') return value;
  const text = String(value).trim().toLowerCase();
  if (text === 'true') return true;
  if (text === 'false') return false;
  return null;
};

const createEntity = (tableName) => {
  return {
    list: async (orderBy, limit) => {
      // Ensure org context is initialized for org-scoped tables
      if (orgScopedTables.has(tableName) && !getCurrentOrgId()) {
        await initializeOrgContext();
      }

      let query = scopeQueryToOrg(supabase.from(tableName).select('*'), tableName);

      // For org-scoped tables, the RLS will handle filtering
      // No need to add manual org_id filter since RLS policies enforce it

      if (orderBy) {
        const descending = orderBy.startsWith('-');
        const column = descending ? orderBy.slice(1) : orderBy;
        query = query.order(column, { ascending: !descending });
      }
      if (limit) {
        query = query.limit(limit);
      }
      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    },
    filter: async (filters, orderBy) => {
      let query = scopeQueryToOrg(supabase.from(tableName).select('*'), tableName);
      if (filters && typeof filters === 'object') {
        query = query.match(filters);
      }
      if (orderBy) {
        const descending = orderBy.startsWith('-');
        const column = descending ? orderBy.slice(1) : orderBy;
        query = query.order(column, { ascending: !descending });
      }
      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    },
    get: async (id) => {
      let query = scopeQueryToOrg(supabase
        .from(tableName)
        .select('*')
        .eq('id', id), tableName);

      const { data, error } = await query.maybeSingle();
      if (error) throw error;
      return data ?? null;
    },
    create: async (payload) => {
      // Ensure org context is initialized for org-scoped tables
      if (orgScopedTables.has(tableName) && !getCurrentOrgId()) {
        await initializeOrgContext();
      }

      // Automatically include org_id for org-scoped tables
      const finalPayload = { ...payload };
      if (orgScopedTables.has(tableName) && !finalPayload.org_id && getCurrentOrgId()) {
        finalPayload.org_id = getCurrentOrgId();
      }

      const { data, error } = await supabase.from(tableName)
        .insert(finalPayload)
        .select('*')
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    update: async (id, payload) => {
      // Automatically include org_id for org-scoped tables
      const finalPayload = { ...payload };
      if (orgScopedTables.has(tableName) && !finalPayload.org_id && getCurrentOrgId()) {
        finalPayload.org_id = getCurrentOrgId();
      }

      let query = scopeQueryToOrg(supabase
        .from(tableName)
        .update(finalPayload)
        .eq('id', id), tableName);

      const { data, error } = await query.select('*').maybeSingle();
      if (error) throw error;
      return data;
    },
    delete: async (id) => {
      let query = scopeQueryToOrg(supabase
        .from(tableName)
        .delete()
        .eq('id', id), tableName);

      const { data, error } = await query.select('*').maybeSingle();
      if (error) throw error;
      return data;
    },
  };
};

const createUnmappedEntity = (entityName) => {
  const list = async () => [];
  const get = async () => null;
  const update = async () => {
    throw new Error(`${entityName} is not yet migrated to Supabase.`);
  };
  return {
    list,
    filter: list,
    get,
    create: update,
    update,
    delete: update,
  };
};

const entityTableMap = {
  Participant: 'participants',
  Staff: 'staff',
  User: 'profiles',
  Document: 'documents',
  Property: 'properties',
  Contact: 'contacts',
  WorkOrder: 'work_orders',
  Lease: 'leases',
  GeneralTenancyAgreement: 'tenancy_agreements',
  FormTemplate: 'form_templates',
  InspectionTemplate: 'inspection_templates',
  Inspection: 'inspections',
  FormSubmission: 'form_submissions',
  Contract: 'contracts',
  PerformanceReview: 'performance_reviews',
  Notification: 'notifications',
  EntryNotice: 'entry_notices',
  AutoLinkConfig: 'auto_link_configs',
  CustomEntityType: 'custom_entity_types',
  DocumentTemplate: 'document_templates',
  ContentBlock: 'content_blocks',
  GeneratedDocument: 'generated_documents',
  TagCategory: 'tag_categories',
  DocumentAIConfig: 'document_ai_configs',
  MaintenanceReminderConfig: 'maintenance_reminder_configs',
  KnowledgeSource: 'knowledge_sources',
  AgentRAGBinding: 'agent_rag_bindings',
  Task: 'tasks',
  QASession: 'qa_sessions',
  AIGeneratedSuggestion: 'tasks', // Mapping suggestions to tasks table for now
};

const isEntityMapped = (entityName) => Boolean(entityTableMap[entityName]);

const entities = new Proxy({}, {
  get(_target, prop) {
    if (typeof prop !== 'string') return undefined;
    if (prop in entityTableMap) {
      return createEntity(entityTableMap[prop]);
    }
    return createUnmappedEntity(prop);
  },
});

export {
  jsonArrayColumns,
  jsonObjectColumns,
  booleanColumns,
  normalizeJsonValue,
  normalizeBooleanValue,
  createEntity,
  createUnmappedEntity,
  entityTableMap,
  isEntityMapped,
  entities,
};
