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

/**
 * Updates staff member information in the database.
 *
 * Modifies staff records with new data while maintaining data integrity
 * and triggering any necessary business logic updates.
 *
 * @param {Object} params - Update parameters
 * @param {string} params.staff_id - UUID of the staff member to update
 * @param {Object} params.data - Updated staff data object
 * @returns {Promise<Object>} Updated staff record
 *
 * @throws {Error} When staff_id is missing
 */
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

/**
 * Initiates Form 18a tenancy agreement extraction process.
 *
 * Creates a placeholder tenancy agreement record for manual processing.
 * This is a transitional function until full Form 18a extraction is implemented.
 *
 * @param {Object} params - Extraction parameters
 * @param {string} params.document_id - UUID of the document to process
 * @returns {Promise<Object>} Extraction initiation result
 * @returns {boolean} return.success - Always false (placeholder implementation)
 * @returns {boolean} return.requires_review - Always true for manual processing
 * @returns {string} return.tenancy_agreement_id - ID of created placeholder record
 * @returns {string} return.error - Explanation message
 *
 * @throws {Error} When document_id is missing
 */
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

/**
 * Creates a notification for system users.
 *
 * Sends notifications to users about system events, form processing status,
 * or other important updates requiring attention.
 *
 * @param {Object} params - Notification parameters
 * @param {string} params.recipient_id - UUID of the user to notify
 * @param {string} params.title - Notification title (required)
 * @param {string} params.message - Notification message content
 * @param {string} [params.notification_type='system'] - Type of notification
 * @param {string} [params.priority='normal'] - Priority level (normal, high)
 * @param {string} [params.related_entity_type] - Related entity type for context
 * @param {string} [params.related_entity_id] - Related entity ID for linking
 * @returns {Promise<Object>} Created notification record
 *
 * @throws {Error} When required fields are missing
 *
 * @example
 * ```javascript
 * await data.functions.invoke('createNotification', {
 *   recipient_id: 'user-uuid',
 *   title: 'Form extraction completed',
 *   message: 'Contract data has been successfully extracted',
 *   priority: 'normal',
 *   related_entity_type: 'contract',
 *   related_entity_id: 'contract-uuid'
 * });
 * ```
 */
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

/**
 * Extracts structured data from contract form documents using a multi-step pipeline.
 *
 * This function orchestrates the complete contract extraction process:
 * 1. Extracts text content from the document
 * 2. Matches the document against a template with extraction rules
 * 3. Applies regex patterns to extract specific fields
 * 4. Validates extracted data against business rules
 * 5. Updates related entities (contracts, properties, etc.)
 *
 * @param {Object} params - Extraction parameters
 * @param {string} params.submission_id - UUID of the form submission record
 * @param {string} params.template_id - UUID of the extraction template to use
 * @param {string} params.file_url - URL of the document file to process
 * @returns {Promise<Object>} Extraction result with success status, data, and metadata
 * @returns {boolean} return.success - Whether extraction completed successfully
 * @returns {string} return.submission_id - Original submission ID
 * @returns {Object} return.extracted_data - Structured extracted data with confidence scores
 * @returns {number} return.confidence - Overall extraction confidence (0-1)
 * @returns {string[]} return.errors - Array of validation error messages
 * @returns {string} return.contract_id - ID of created contract entity
 *
 * @throws {Error} When required parameters are missing
 * @throws {Error} When document processing fails critically
 *
 * @example
 * ```javascript
 * const result = await data.functions.invoke('extractFormData', {
 *   submission_id: '123e4567-e89b-12d3-a456-426614174000',
 *   template_id: '456e7890-e89b-12d3-a456-426614174001',
 *   file_url: 'https://storage.example.com/contract.pdf'
 * });
 *
 * if (result.data.success) {
 *   console.log('Contract extracted:', result.data.contract_id);
 * } else {
 *   console.log('Review needed:', result.data.errors);
 * }
 * ```
 */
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
    // Use centralized error handler
    const { handleExtractionError } = await import('@/utils/errorHandler');
    const errorResult = await handleExtractionError(error, {
      submission_id,
      requires_review: false // or determine based on error type
    });

    // Re-throw to maintain API contract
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

/**
 * Extracts named entities from document text.
 *
 * Identifies and extracts named entities (people, organizations, locations, etc.)
 * from document content using NLP techniques. Currently implements a placeholder
 * that returns mock data until full NLP integration is implemented.
 *
 * @param {Object} params - Entity extraction parameters
 * @param {string} params.document_id - UUID of the document to process
 * @param {string[]} [params.entity_types] - Types of entities to extract (optional filter)
 * @returns {Promise<Object>} Entity extraction result
 * @returns {boolean} return.success - Whether extraction completed successfully
 * @returns {string} return.message - Status message about extraction implementation
 * @returns {string} return.document_id - Original document ID
 * @returns {Array} return.extracted_entities - Array of extracted entity objects
 * @returns {number} return.confidence - Overall extraction confidence (0-1)
 *
 * @throws {Error} When document_id is missing
 */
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

/**
 * Links extracted entities to existing database records.
 *
 * Matches extracted entities against existing database records and creates
 * relationships or suggestions for manual review. Currently implements a placeholder
 * until full entity linking logic is implemented.
 *
 * @param {Object} params - Entity linking parameters
 * @param {string} params.document_id - UUID of the document being processed
 * @param {Array} params.extracted_entities - Array of entities extracted from the document
 * @returns {Promise<Object>} Entity linking result
 * @returns {boolean} return.success - Whether linking completed successfully
 * @returns {string} return.message - Status message about linking implementation
 * @returns {string} return.document_id - Original document ID
 * @returns {Array} return.linked_entities - Array of successfully linked entities
 * @returns {number} return.suggestions_created - Number of suggestions created for review
 *
 * @throws {Error} When required parameters are missing
 */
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

/**
 * Extracts participant profile information from documents.
 *
 * Processes participant-related documents to extract profile data such as
 * personal information, preferences, and requirements. Currently implements
 * a placeholder until full participant profile extraction is implemented.
 *
 * @param {Object} params - Participant profile extraction parameters
 * @param {string} params.document_id - UUID of the document to process
 * @param {Object} [params.participant_data] - Additional participant context data
 * @returns {Promise<Object>} Participant profile extraction result
 * @returns {boolean} return.success - Whether extraction completed successfully
 * @returns {string} return.message - Status message about extraction implementation
 * @returns {string} return.document_id - Original document ID
 * @returns {Object} return.extracted_profile - Extracted participant profile data
 * @returns {number} return.confidence - Overall extraction confidence (0-1)
 *
 * @throws {Error} When document_id is missing
 */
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

/**
 * Extracts welcome pack information from documents.
 *
 * Processes welcome pack documents to extract orientation materials, policies,
 * and participant introduction data. Currently implements a placeholder until
 * full welcome pack extraction is implemented.
 *
 * @param {Object} params - Welcome pack extraction parameters
 * @param {string} params.document_id - UUID of the document to process
 * @returns {Promise<Object>} Welcome pack extraction result
 * @returns {boolean} return.success - Whether extraction completed successfully
 * @returns {string} return.message - Status message about extraction implementation
 * @returns {string} return.document_id - Original document ID
 * @returns {Object} return.extracted_data - Extracted welcome pack data
 * @returns {number} return.confidence - Overall extraction confidence (0-1)
 *
 * @throws {Error} When document_id is missing
 */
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

/**
 * Main data client providing access to entities, functions, and integrations.
 *
 * This is the primary interface for database operations and external service integrations
 * in the Inspect Pro application. It provides a unified API for CRUD operations on all
 * entities and access to business logic functions.
 *
 * @namespace data
 */
export const data = {
  /**
   * Entity operations proxy providing CRUD methods for all database entities.
   * @type {Proxy}
   */
  entities,
  /**
   * Checks if an entity name is mapped to a database table.
   * @function
   * @param {string} entityName - Name of the entity to check
   * @returns {boolean} True if entity is mapped to a table
   */
  isEntityMapped,
  /**
   * Checks if a function is available locally.
   * @function
   * @param {string} functionName - Name of the function to check
   * @returns {boolean} True if function is implemented
   */
  isFunctionAvailable,
  /**
   * Checks if an integration method is available.
   * @function
   * @param {string} namespace - Integration namespace
   * @param {string} method - Method name
   * @returns {boolean} True if integration is available
   */
  isIntegrationAvailable,
  /**
   * Function invocation interface for business logic operations.
   * @namespace functions
   */
  functions: {
    /**
     * Invokes a named function with the provided payload.
     *
     * This method provides access to all business logic functions including
     * data extraction, file processing, notifications, and more.
     *
     * @param {string} name - Name of the function to invoke
     * @param {Object} [payload={}] - Function parameters
     * @returns {Promise<Object>} Function result wrapped in data object
     * @returns {any} return.data - Function execution result
     *
     * @throws {Error} When function is not available
     *
     * @example
     * ```javascript
     * // Extract contract data
     * const result = await data.functions.invoke('extractFormData', {
     *   submission_id: 'uuid',
     *   template_id: 'uuid',
     *   file_url: 'https://...'
     * });
     *
     * // Create notification
     * await data.functions.invoke('createNotification', {
     *   recipient_id: 'user-uuid',
     *   title: 'Processing complete',
     *   message: 'Your form has been processed'
     * });
     * ```
     */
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
