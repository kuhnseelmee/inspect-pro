import { supabase } from '@/lib/supabase';
import { parseCsv } from '@/utils/csv';
import { uploadFileToSupabaseStorage } from '@/utils/supabaseStorage';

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

// Org context management
let currentOrgId = null;
let orgContextPromise = null;

export const setCurrentOrgId = (orgId) => {
  currentOrgId = orgId;
};

export const getCurrentOrgId = () => currentOrgId;

export const initializeOrgContext = async () => {
  if (currentOrgId) return currentOrgId;
  if (orgContextPromise) return orgContextPromise;

  orgContextPromise = (async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;

      const { data: profile } = await supabase
        .from('profiles')
        .select('org_id')
        .eq('id', user.id)
        .single();

      if (profile?.org_id) {
        currentOrgId = profile.org_id;
        return currentOrgId;
      }
    } catch (error) {
      console.warn('Failed to initialize org context:', error);
    }
    return null;
  })();

  return orgContextPromise;
};

// Tables that require org_id for proper RLS
const orgScopedTables = new Set([
  'participants', 'staff', 'properties', 'contacts', 'work_orders',
  'inspections', 'contracts', 'performance_reviews', 'notifications',
  'entry_notices', 'auto_link_configs', 'custom_entity_types',
  'document_templates', 'content_blocks', 'generated_documents',
  'tag_categories', 'document_ai_configs', 'maintenance_reminder_configs',
  'documents'
]);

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
      if (orgScopedTables.has(tableName) && !currentOrgId) {
        await initializeOrgContext();
      }

      let query = supabase.from(tableName).select('*');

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
      let query = supabase.from(tableName).select('*');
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
      const { data, error } = await supabase
        .from(tableName)
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (error) throw error;
      return data ?? null;
    },
    create: async (payload) => {
      // Ensure org context is initialized for org-scoped tables
      if (orgScopedTables.has(tableName) && !currentOrgId) {
        await initializeOrgContext();
      }

      // Automatically include org_id for org-scoped tables
      const finalPayload = { ...payload };
      if (orgScopedTables.has(tableName) && !finalPayload.org_id && currentOrgId) {
        finalPayload.org_id = currentOrgId;
      }

      const { data, error } = await supabase.from(tableName).insert(finalPayload).select('*').maybeSingle();
      if (error) throw error;
      return data;
    },
    update: async (id, payload) => {
      // Automatically include org_id for org-scoped tables
      const finalPayload = { ...payload };
      if (orgScopedTables.has(tableName) && !finalPayload.org_id && currentOrgId) {
        finalPayload.org_id = currentOrgId;
      }

      const { data, error } = await supabase
        .from(tableName)
        .update(finalPayload)
        .eq('id', id)
        .select('*')
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    delete: async (id) => {
      const { data, error } = await supabase
        .from(tableName)
        .delete()
        .eq('id', id)
        .select('*')
        .maybeSingle();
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

const uploadParticipants = async (csvData) => {
  const { records } = parseCsv(csvData);
  const total = records.length;
  const errors = [];
  const payloads = [];

  records.forEach((record, index) => {
    const rowNumber = index + 1;
    if (!record.first_name || !record.last_name) {
      errors.push({
        row: rowNumber,
        reason: 'Missing first_name or last_name',
      });
      return;
    }

    const payload = { ...record };

    if (payload.id) {
      payload.legacy_id = payload.id;
      delete payload.id;
    }

    if (!payload.id) {
      payload.id = crypto.randomUUID();
    }

    Object.keys(payload).forEach((key) => {
      if (jsonArrayColumns.has(key)) {
        payload[key] = normalizeJsonValue(payload[key], []);
      } else if (jsonObjectColumns.has(key)) {
        payload[key] = normalizeJsonValue(payload[key], {});
      } else if (booleanColumns.has(key)) {
        payload[key] = normalizeBooleanValue(payload[key]);
      }
    });

    payloads.push(payload);
  });

  if (payloads.length === 0) {
    return {
      results: {
        total,
        successful: 0,
        failed: errors.length,
        errors,
      },
    };
  }

  const { data, error } = await supabase
    .from('participants')
    .upsert(payloads, { onConflict: 'legacy_id' })
    .select('id');

  if (error) {
    throw error;
  }

  const successful = data?.length || 0;
  const failed = total - successful;

  return {
    results: {
      total,
      successful,
      failed,
      errors,
    },
  };
};

const updateStaff = async ({ staff_id, data }) => {
  if (!staff_id) {
    throw new Error('Missing staff_id');
  }
  const { data: updated, error } = await supabase
    .from('staff')
    .update(data)
    .eq('id', staff_id)
    .select('*')
    .maybeSingle();
  if (error) throw error;
  return updated;
};

const extractForm18a = async ({ document_id }) => {
  if (!document_id) {
    throw new Error('Missing document_id');
  }

  const { data: created, error } = await supabase
    .from('tenancy_agreements')
    .insert({
      status: 'pending_extraction',
      document_id,
      extracted_data: null,
      extraction_confidence: null,
    })
    .select('*')
    .maybeSingle();

  if (error) throw error;

  return {
    success: false,
    requires_review: true,
    tenancy_agreement_id: created?.id,
    error: 'Extraction is not available locally yet. A placeholder tenancy agreement record was created.',
  };
};

const createNotification = async ({
  recipient_id,
  title,
  message,
  notification_type = 'system',
  priority = 'normal',
  related_entity_type,
  related_entity_id
}) => {
  if (!recipient_id || !title) {
    throw new Error('Missing required fields: recipient_id and title');
  }

  const { data: notification, error } = await supabase
    .from('notifications')
    .insert({
      recipient_id,
      title,
      message,
      notification_type,
      priority,
      related_entity_type,
      related_entity_id,
      status: 'unread'
    })
    .select('*')
    .single();

  if (error) throw error;
  return notification;
};

const seedFormTemplates = async () => {
  // This would normally seed templates from Base44 or predefined templates
  // For now, return a success message
  return {
    success: true,
    message: 'Form templates seeding is not implemented locally yet.',
    templates_created: 0
  };
};

const extractFormData = async ({ submission_id, template_id, file_url }) => {
  if (!submission_id || !template_id) {
    throw new Error('Missing required fields: submission_id and template_id');
  }

  try {
    // Update submission status to processing
    await supabase
      .from('form_submissions')
      .update({
        extraction_status: 'processing',
        processing_started_at: new Date().toISOString()
      })
      .eq('id', submission_id);

    // Import utilities (will be available after previous tasks)
    const { extractDocumentContent } = await import('@/utils/documentExtractor');
    const { matchContractTemplate } = await import('@/utils/templateMatcher');
    const { extractContractFields } = await import('@/utils/fieldExtractor');
    const { validateContractData } = await import('@/utils/dataValidator');
    const { updateContractEntities } = await import('@/utils/entityUpdater');

    // Step 1: Extract document content
    const { content } = await extractDocumentContent(file_url);

    // Step 2: Match template
    const templateMatch = await matchContractTemplate(submission_id, template_id);

    // Step 3: Extract fields
    const extractedData = extractContractFields(content, templateMatch.extraction_rules);

    // Step 4: Validate data
    const validationResult = validateContractData(extractedData, templateMatch.field_mappings);

    // Step 5: Update entities
    const entityResult = await updateContractEntities(submission_id, validationResult.validated);

    // Step 6: Update submission with results
    await supabase
      .from('form_submissions')
      .update({
        extraction_status: validationResult.errors.length === 0 ? 'completed' : 'needs_review',
        extracted_data: validationResult.validated,
        extraction_confidence: validationResult.overall_confidence,
        processing_errors: validationResult.errors,
        processing_completed_at: new Date().toISOString()
      })
      .eq('id', submission_id);

    return {
      success: validationResult.errors.length === 0,
      submission_id,
      extracted_data: validationResult.validated,
      confidence: validationResult.overall_confidence,
      errors: validationResult.errors,
      contract_id: entityResult.contract_id
    };

  } catch (error) {
    // Update submission with error status
    await supabase
      .from('form_submissions')
      .update({
        extraction_status: 'failed',
        processing_errors: [error.message],
        processing_completed_at: new Date().toISOString()
      })
      .eq('id', submission_id);

    throw error;
  }
};

const suggestFormTemplate = async ({ pdf_content, existing_templates }) => {
  // Mock AI suggestion for form template creation
  return {
    success: true,
    suggestions: [
      {
        template_name: 'Suggested Template',
        description: 'AI-generated template suggestion',
        category: 'general',
        confidence_score: 0.85,
        merge_recommendation: null
      }
    ]
  };
};

const analyzeTemplates = async ({ templates }) => {
  // Mock template analysis
  return {
    success: true,
    analysis: {
      total_templates: templates?.length || 0,
      optimization_suggestions: [],
      performance_metrics: {
        average_success_rate: 0.95,
        average_processing_time: 5000
      }
    }
  };
};

const processNDISDocument = async ({ document_id, file_url }) => {
  // Mock NDIS document processing
  return {
    success: false,
    message: 'NDIS document processing is not implemented locally yet.',
    document_id,
    extracted_data: {},
    confidence: 0
  };
};

const documentIntelligence = async ({ document_id, analysis_type }) => {
  // Mock document intelligence analysis
  return {
    success: false,
    message: 'Document intelligence analysis is not implemented locally yet.',
    document_id,
    analysis_type,
    results: {}
  };
};

const extractEntities = async ({ document_id, entity_types }) => {
  // Mock entity extraction
  return {
    success: false,
    message: 'Entity extraction is not implemented locally yet.',
    document_id,
    extracted_entities: [],
    confidence: 0
  };
};

const linkExtractedEntities = async ({ document_id, extracted_entities }) => {
  // Mock entity linking
  return {
    success: false,
    message: 'Entity linking is not implemented locally yet.',
    document_id,
    linked_entities: [],
    suggestions_created: 0
  };
};

const createRecurringWorkOrders = async ({ template_id, schedule_config }) => {
  // Mock recurring work order creation
  return {
    success: false,
    message: 'Recurring work order creation is not implemented locally yet.',
    template_id,
    work_orders_created: 0
  };
};

const sendAutomatedQuoteRequests = async ({ work_order_id }) => {
  // Mock automated quote requests
  return {
    success: false,
    message: 'Automated quote requests are not implemented locally yet.',
    work_order_id,
    quotes_sent: 0
  };
};

const generateWorkOrderSummary = async ({ work_order_id }) => {
  // Mock work order summary generation
  return {
    success: false,
    message: 'Work order summary generation is not implemented locally yet.',
    work_order_id,
    summary: 'Summary not available locally'
  };
};

const invokeRAG = async ({ query, context_documents }) => {
  // Mock RAG implementation
  return {
    success: false,
    message: 'RAG (Retrieval-Augmented Generation) is not implemented locally yet.',
    query,
    response: 'RAG functionality not available locally',
    confidence: 0
  };
};

const enrichEntity = async ({ entity_type, entity_id, enrichment_data }) => {
  // Mock entity enrichment
  return {
    success: false,
    message: 'Entity enrichment is not implemented locally yet.',
    entity_type,
    entity_id,
    enriched_fields: {},
    confidence: 0
  };
};

const extractParticipantProfile = async ({ document_id, participant_data }) => {
  // Mock participant profile extraction
  return {
    success: false,
    message: 'Participant profile extraction is not implemented locally yet.',
    document_id,
    extracted_profile: {},
    confidence: 0
  };
};

const extractWelcomePack = async ({ document_id }) => {
  // Mock welcome pack extraction
  return {
    success: false,
    message: 'Welcome pack extraction is not implemented locally yet.',
    document_id,
    extracted_data: {},
    confidence: 0
  };
};

const setOrgContext = async ({ org_id }) => {
  if (!org_id) {
    throw new Error('Missing org_id');
  }

  const { data, error } = await supabase.rpc('set_org_context', { p_org_id: org_id });
  if (error) throw error;

  return { success: true, org_id };
};

const clearOrgContext = async () => {
  const { data, error } = await supabase.rpc('clear_org_context');
  if (error) throw error;

  return { success: true };
};

const getOrgContext = async () => {
  const { data, error } = await supabase.rpc('get_org_context');
  if (error) throw error;

  return { org_id: data };
};

const functionHandlers = {
  uploadParticipants,
  updateStaff,
  extractForm18a,
  createNotification,
  seedFormTemplates,
  extractFormData,
  suggestFormTemplate,
  analyzeTemplates,
  processNDISDocument,
  documentIntelligence,
  extractEntities,
  linkExtractedEntities,
  createRecurringWorkOrders,
  sendAutomatedQuoteRequests,
  generateWorkOrderSummary,
  invokeRAG,
  enrichEntity,
  extractParticipantProfile,
  extractWelcomePack,
  setOrgContext,
  clearOrgContext,
  getOrgContext,
};
const isFunctionAvailable = (name) => Boolean(functionHandlers[name]);

const createUnavailableHandler = (path) => {
  return async () => {
    throw new Error(`${path} is not available locally yet.`);
  };
};

const createIntegrationProxy = (path, overrides = {}) => {
  return new Proxy(overrides, {
    get(target, prop) {
      if (prop in target) return target[prop];
      if (prop === 'then') return undefined;
      if (typeof prop === 'symbol') return undefined;
      return createUnavailableHandler(`${path}.${String(prop)}`);
    },
  });
};

const integrationAvailability = new Set(['Core.UploadFile']);
const isIntegrationAvailable = (namespace, method) => {
  return integrationAvailability.has(`${namespace}.${method}`);
};

export const data = {
  entities,
  isEntityMapped,
  isFunctionAvailable,
  isIntegrationAvailable,
  functions: {
    invoke: async (name, payload = {}) => {
      if (!functionHandlers[name]) {
        throw new Error(`Function "${name}" is not available locally yet.`);
      }
      const result = await functionHandlers[name](payload.csv_data ?? payload);
      return { data: result };
    },
  },
  integrations: new Proxy(
    { Core: createIntegrationProxy('integrations.Core', {
      UploadFile: async ({ file }) => uploadFileToSupabaseStorage({ file }),
    }) },
    {
      get(target, prop) {
        if (prop in target) return target[prop];
        if (prop === 'then') return undefined;
        if (typeof prop === 'symbol') return undefined;
        return createIntegrationProxy(`integrations.${String(prop)}`);
      },
    }
  ),
};
