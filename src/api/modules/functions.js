// src/api/modules/functions.js
import { supabase } from '@/lib/supabase';
import { parseCsv } from '@/utils/csv';
import { jsonArrayColumns, jsonObjectColumns, booleanColumns, normalizeJsonValue, normalizeBooleanValue } from './entities.js';
import { getOrgContext } from './auth.js';
import { SEED_TEMPLATES } from '@/data/seedTemplates.js';
import { SEED_STAFF } from '@/data/seedStaff.js';
import { SEED_APP_ROLES } from '@/data/seedAppRoles.js';
import { SEED_PARTICIPANTS } from '@/data/seedParticipants.js';
import { SEED_ROLE_PERMISSIONS } from '@/data/seedRolePermissions.js';

// RAG Proxy Configuration
const ragProxyUrl = import.meta.env.VITE_RAG_PROXY_URL;
const ragGlobalIndexId = import.meta.env.VITE_RAG_GLOBAL_INDEX_ID || 'global';
const getRagProxyUrl = () => {
  if (!ragProxyUrl) {
    throw new Error('RAG proxy is not configured. Set VITE_RAG_PROXY_URL.');
  }
  return ragProxyUrl.replace(/\/$/, '');
};

const postRagProxy = async (path, payload) => {
  const baseUrl = getRagProxyUrl();
  const response = await fetch(`${baseUrl}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.detail || data.error || `RAG proxy request failed (${response.status})`);
  }
  return data;
};

// DSPy Service Configuration
const dspyServiceUrl = import.meta.env.VITE_DSPY_SERVICE_URL;
const useDspyService = import.meta.env.VITE_USE_DSPY_SERVICE === 'true';
const getDspyServiceUrl = () => {
  if (!dspyServiceUrl) {
    throw new Error('DSPy service is not configured. Set VITE_DSPY_SERVICE_URL.');
  }
  return dspyServiceUrl.replace(/\/$/, '');
};

const postDspyService = async (path, payload) => {
  if (!useDspyService) {
    throw new Error('DSPy service is disabled. Set VITE_USE_DSPY_SERVICE=true to enable.');
  }
  const baseUrl = getDspyServiceUrl();
  const url = `${baseUrl}${path}`;

  console.log(`[DSPy] POST ${path} payload:`, JSON.stringify(payload, null, 2));

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errorMsg = `DSPy ${response.status}: ${JSON.stringify(data ?? { status: response.statusText })}`;
    console.error(`[DSPy] Error:`, errorMsg);
    throw new Error(errorMsg);
  }

  console.log(`[DSPy] Response from ${path}:`, data);
  return data;
};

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

/**
 * Seeds predefined form templates into the database.
 *
 * Inserts predefined form templates from SEED_TEMPLATES into the form_templates table.
 * Skips templates that already exist (based on template_name).
 *
 * @returns {Promise<Object>} Seeding result
 * @returns {number} return.templates_created - Number of templates created
 * @returns {number} return.templates_skipped - Number of templates already existing
 * @returns {Array<string>} return.errors - Array of error messages if any
 * @returns {boolean} return.success - Overall success status
 */
const seedFormTemplates = async () => {
  try {
    let created = 0;
    let skipped = 0;
    const errors = [];

    for (const template of SEED_TEMPLATES) {
      try {
        // Check if template already exists
        const { data: existing } = await supabase
          .from('form_templates')
          .select('id')
          .eq('template_name', template.template_name)
          .maybeSingle();

        if (existing) {
          skipped++;
          continue;
        }

        // Initialize usage stats
        const usage_stats = {
          total_uses: 0,
          successful_extractions: 0,
          failed_extractions: 0,
          avg_confidence: 0,
          avg_processing_time_ms: 0
        };

        // Insert template
        const { error } = await supabase
          .from('form_templates')
          .insert({
            template_name: template.template_name,
            description: template.description,
            category: template.category,
            extraction_schema: template.extraction_schema,
            extraction_prompt: template.extraction_prompt || '',
            is_active: template.is_active !== false,
            version: template.version || 'v1',
            usage_stats,
            is_sample: template.is_sample === true
          });

        if (error) {
          errors.push(`Failed to insert ${template.template_name}: ${error.message}`);
        } else {
          created++;
        }
      } catch (err) {
        errors.push(`Error processing ${template.template_name}: ${err.message}`);
      }
    }

    return {
      success: errors.length === 0,
      templates_created: created,
      templates_skipped: skipped,
      errors,
      stats: {
        templates_created: created,
        content_blocks_created: 0, // Not seeding content blocks in this implementation
        errors
      }
    };
  } catch (error) {
    throw new Error(`Failed to seed templates: ${error.message}`);
  }
};

/**
 * Seeds predefined staff members into the database.
 *
 * Inserts predefined staff members from SEED_STAFF into the staff table.
 * Skips staff members that already exist (based on email).
 *
 * @returns {Promise<Object>} Seeding result
 * @returns {number} return.staff_created - Number of staff members created
 * @returns {number} return.staff_skipped - Number of staff members already existing
 * @returns {Array<string>} return.errors - Array of error messages if any
 * @returns {boolean} return.success - Overall success status
 */
const seedStaff = async () => {
  try {
    let created = 0;
    let skipped = 0;
    const errors = [];

    for (const staff of SEED_STAFF) {
      try {
        // Check if staff member already exists by email
        if (staff.email) {
          const { data: existing } = await supabase
            .from('staff')
            .select('id')
            .eq('email', staff.email)
            .maybeSingle();

          if (existing) {
            skipped++;
            continue;
          }
        }

        // Insert staff member
        const { error } = await supabase
          .from('staff')
          .insert({
            staff_name: staff.staff_name,
            first_name: staff.first_name,
            last_name: staff.last_name,
            preferred_name: staff.preferred_name,
            email: staff.email,
            phone: staff.phone,
            mobile_phone: staff.mobile_phone,
            position: staff.position,
            emp_basis: staff.emp_basis,
            status: staff.status,
            is_inspector: staff.is_inspector,
            contractor_specializations: staff.contractor_specializations,
            comments: staff.comments
          });

        if (error) {
          errors.push(`Failed to insert ${staff.staff_name || staff.email}: ${error.message}`);
        } else {
          created++;
        }
      } catch (err) {
        errors.push(`Error processing ${staff.staff_name || staff.email}: ${err.message}`);
      }
    }

    return {
      success: errors.length === 0,
      staff_created: created,
      staff_skipped: skipped,
      errors,
      stats: {
        staff_created: created,
        staff_skipped: skipped,
        errors
      }
    };
  } catch (error) {
    throw new Error(`Failed to seed staff: ${error.message}`);
  }
};

/**
 * Seeds predefined application roles into the database.
 *
 * Inserts predefined roles from SEED_APP_ROLES into the roles table.
 * Skips roles that already exist (based on key or name).
 *
 * @returns {Promise<Object>} Seeding result
 * @returns {number} return.roles_created - Number of roles created
 * @returns {number} return.roles_skipped - Number of roles already existing
 * @returns {Array<string>} return.errors - Array of error messages if any
 * @returns {boolean} return.success - Overall success status
 */
const seedAppRoles = async () => {
  try {
    let created = 0;
    let skipped = 0;
    const errors = [];

    for (const role of SEED_APP_ROLES) {
      try {
        // Check if role already exists by key or name
        const { data: existing } = await supabase
          .from('roles')
          .select('id')
          .or(`key.eq.${role.key},name.eq.${role.name}`)
          .maybeSingle();

        if (existing) {
          skipped++;
          continue;
        }

        // Insert role
        const { error } = await supabase
          .from('roles')
          .insert({
            name: role.name,
            key: role.key,
            description: role.description,
            inherits_roles: role.inherits_roles,
            is_system_role: role.is_system_role,
            status: role.status,
            color: role.color,
            icon: role.icon
          });

        if (error) {
          errors.push(`Failed to insert role ${role.name}: ${error.message}`);
        } else {
          created++;
        }
      } catch (err) {
        errors.push(`Error processing role ${role.name}: ${err.message}`);
      }
    }

    return {
      success: errors.length === 0,
      roles_created: created,
      roles_skipped: skipped,
      errors,
      stats: {
        roles_created: created,
        roles_skipped: skipped,
        errors
      }
    };
  } catch (error) {
    throw new Error(`Failed to seed app roles: ${error.message}`);
  }
};

/**
 * Seeds predefined participants into the database.
 *
 * Inserts predefined participants from SEED_PARTICIPANTS into the participants table.
 * Skips participants that already exist (based on ndis_number or shiftcare_id).
 *
 * @returns {Promise<Object>} Seeding result
 * @returns {number} return.participants_created - Number of participants created
 * @returns {number} return.participants_skipped - Number of participants already existing
 * @returns {Array<string>} return.errors - Array of error messages if any
 * @returns {boolean} return.success - Overall success status
 */
const seedParticipants = async () => {
  try {
    let created = 0;
    let skipped = 0;
    const errors = [];

    for (const participant of SEED_PARTICIPANTS) {
      try {
        // Check if participant already exists by ndis_number or shiftcare_id
        let existingQuery = supabase
          .from('participants')
          .select('id');

        if (participant.ndis_number) {
          existingQuery = existingQuery.eq('ndis_number', participant.ndis_number);
        } else if (participant.shiftcare_id) {
          existingQuery = existingQuery.eq('shiftcare_id', participant.shiftcare_id);
        } else {
          // Skip if no unique identifier
          skipped++;
          continue;
        }

        const { data: existing } = await existingQuery.maybeSingle();

        if (existing) {
          skipped++;
          continue;
        }

        // Insert participant
        const { error } = await supabase
          .from('participants')
          .insert({
            shiftcare_id: participant.shiftcare_id,
            ndis_number: participant.ndis_number,
            first_name: participant.first_name,
            last_name: participant.last_name,
            preferred_name: participant.preferred_name,
            pronouns: participant.pronouns,
            email: participant.email,
            mobile_phone: participant.mobile_phone,
            date_of_birth: participant.date_of_birth,
            sex_at_birth: participant.sex_at_birth,
            cultural_background: participant.cultural_background,
            languages: participant.languages,
            communication_style: participant.communication_style,
            behavioural_triggers: participant.behavioural_triggers,
            calming_strategies: participant.calming_strategies,
            daily_routine: participant.daily_routine,
            sensory_profile: participant.sensory_profile,
            mobility_profile: participant.mobility_profile,
            allergies: participant.allergies,
            dietary_requirements: participant.dietary_requirements,
            gp_contact_id: participant.gp_contact_id,
            preferred_hospital: participant.preferred_hospital,
            risk_tier: participant.risk_tier,
            consent_flags: participant.consent_flags,
            plan_manager_contact_id: participant.plan_manager_contact_id,
            ndis_plan: participant.ndis_plan,
            goals_summary: participant.goals_summary,
            profile_vector: participant.profile_vector,
            pdt_state: participant.pdt_state,
            property_id: participant.property_id,
            care_level: participant.care_level,
            status: participant.status,
            photo_url: participant.photo_url,
            tags: participant.tags,
            funding_type: participant.funding_type,
            service_type: participant.service_type,
            ratio: participant.ratio,
            managed_by: participant.managed_by,
            km_per_shift_allowance: participant.km_per_shift_allowance,
            km_policy_ref: participant.km_policy_ref,
            km_requires_preapproval: participant.km_requires_preapproval,
            km_notes: participant.km_notes,
            medical_info_share_consent: participant.medical_info_share_consent,
            consent_scope: participant.consent_scope,
            assigned_staff_ids: participant.assigned_staff_ids,
            is_sample: participant.is_sample
          });

        if (error) {
          errors.push(`Failed to insert participant ${participant.preferred_name || participant.first_name}: ${error.message}`);
        } else {
          created++;
        }
      } catch (err) {
        errors.push(`Error processing participant ${participant.preferred_name || participant.first_name}: ${err.message}`);
      }
    }

    return {
      success: errors.length === 0,
      participants_created: created,
      participants_skipped: skipped,
      errors,
      stats: {
        participants_created: created,
        participants_skipped: skipped,
        errors
      }
    };
  } catch (error) {
    throw new Error(`Failed to seed participants: ${error.message}`);
  }
};

/**
 * Seeds predefined role permissions into the database.
 *
 * Inserts predefined permissions from SEED_ROLE_PERMISSIONS into the role_permissions table.
 * Links roles to their allowed resources and actions.
 * Skips permissions that already exist (based on role_id, resource, action combination).
 *
 * @returns {Promise<Object>} Seeding result
 * @returns {number} return.permissions_created - Number of permissions created
 * @returns {number} return.permissions_skipped - Number of permissions already existing
 * @returns {Array<string>} return.errors - Array of error messages if any
 * @returns {boolean} return.success - Overall success status
 */
const seedRolePermissions = async () => {
  try {
    let created = 0;
    let skipped = 0;
    const errors = [];

    // First, get all roles to create a lookup map
    const { data: roles, error: rolesError } = await supabase
      .from('roles')
      .select('id, key');

    if (rolesError) {
      throw new Error(`Failed to fetch roles: ${rolesError.message}`);
    }

    const roleKeyToId = {};
    roles.forEach(role => {
      if (role.key) {
        roleKeyToId[role.key] = role.id;
      }
    });

    for (const permission of SEED_ROLE_PERMISSIONS) {
      try {
        const roleId = roleKeyToId[permission.role_key];

        if (!roleId) {
          errors.push(`Role not found for key: ${permission.role_key}`);
          skipped++;
          continue;
        }

        // Check if permission already exists
        const { data: existing } = await supabase
          .from('role_permissions')
          .select('id')
          .eq('role_id', roleId)
          .eq('resource', permission.resource)
          .eq('action', permission.action)
          .maybeSingle();

        if (existing) {
          skipped++;
          continue;
        }

        // Insert permission
        const { error } = await supabase
          .from('role_permissions')
          .insert({
            role_id: roleId,
            resource: permission.resource,
            action: permission.action,
            allowed: permission.allowed
          });

        if (error) {
          errors.push(`Failed to insert permission ${permission.role_key}/${permission.resource}/${permission.action}: ${error.message}`);
        } else {
          created++;
        }
      } catch (err) {
        errors.push(`Error processing permission ${permission.role_key}/${permission.resource}/${permission.action}: ${err.message}`);
      }
    }

    return {
      success: errors.length === 0,
      permissions_created: created,
      permissions_skipped: skipped,
      errors,
      stats: {
        permissions_created: created,
        permissions_skipped: skipped,
        total_roles_mapped: Object.keys(roleKeyToId).length,
        errors
      }
    };
  } catch (error) {
    throw new Error(`Failed to seed role permissions: ${error.message}`);
  }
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
 * @param {string} params.submission_id - Original submission ID
 * @param {Object} return.extracted_data - Structured extracted data with confidence scores
 * @param {number} return.confidence - Overall extraction confidence (0-1)
 * @param {string[]} return.errors - Array of validation error messages
 * @param {string} return.contract_id - ID of created contract entity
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
  if (!submission_id) {
    throw new Error('Missing required parameter: submission_id');
  }
  if (!template_id) {
    throw new Error('Missing required parameter: template_id');
  }
  if (!file_url) {
    throw new Error('Missing required parameter: file_url');
  }

  const useDspyService = import.meta.env.VITE_USE_DSPY_SERVICE === 'true';
  if (!useDspyService) {
    throw new Error('FEATURE_NOT_IMPLEMENTED: Enable VITE_USE_DSPY_SERVICE to use the DSPy extraction service.');
  }

  const { data, error } = await supabase.functions.invoke('extract-form-data', {
    body: { submission_id, template_id, file_url }
  });

  if (error) {
    throw error;
  }

  return data;
};

/**
 * Suggests form templates based on PDF content analysis.
 *
 * Uses AI to analyze PDF document structure and recommend appropriate templates.
 * Currently returns mock data until AI template suggestion service is integrated.
 *
 * @param {Object} params - Template suggestion parameters
 * @param {string} params.pdf_content - Extracted PDF text content
 * @param {Array} [params.existing_templates] - Array of existing templates for comparison
 * @returns {Promise<Object>} Template suggestion result
 * @returns {boolean} return.success - Always true (mock implementation)
 * @returns {Array} return.suggestions - Array of template suggestions (mock data)
 * @returns {string} return.message - Implementation status message
 */
const suggestFormTemplate = async ({ pdf_content, existing_templates: _existing_templates }) => {
  if (!pdf_content) {
    throw new Error('Missing required parameter: pdf_content');
  }
  return {
    success: true,
    message: 'MOCK_IMPLEMENTATION: Returning placeholder template suggestions.',
    suggestions: [
      {
        template_name: 'Suggested Template',
        description: 'AI-generated template suggestion (mock data)',
        category: 'general',
        confidence_score: 0.85,
        merge_recommendation: null
      }
    ]
  };
};

/**
 * Analyzes form templates for optimization opportunities.
 *
 * Evaluates template performance, success rates, and provides optimization suggestions.
 * Currently returns mock analysis data until analytics service is integrated.
 *
 * @param {Object} params - Template analysis parameters
 * @param {Array} params.templates - Array of template objects to analyze
 * @returns {Promise<Object>} Template analysis result
 * @returns {boolean} return.success - Always true (mock implementation)
 * @returns {Object} return.analysis - Analysis results (mock data)
 * @returns {string} return.message - Implementation status message
 */
const analyzeTemplates = async ({ templates }) => {
  if (!templates || !Array.isArray(templates)) {
    throw new Error('Invalid parameter: templates must be an array');
  }
  return {
    success: true,
    message: 'MOCK_IMPLEMENTATION: Returning placeholder template analysis.',
    analysis: {
      total_templates: templates.length,
      optimization_suggestions: [],
      performance_metrics: {
        average_success_rate: 0.95,
        average_processing_time: 5000
      }
    }
  };
};

/**
 * Processes NDIS-specific documents and extracts relevant information.
 *
 * Handles specialized NDIS document formats and extracts participant data.
 * This feature is not available in local mode.
 *
 * @param {Object} params - NDIS document processing parameters
 * @param {string} params.document_id - UUID of the document to process
 * @param {string} params.file_url - URL of the document file
 * @returns {Promise<void>}
 * @throws {Error} When required parameters are missing
 * @throws {Error} FEATURE_NOT_IMPLEMENTED when called in local mode
 */
const processNDISDocument = async ({ document_id, file_url }) => {
  if (!document_id) {
    throw new Error('Missing required parameter: document_id');
  }
  if (!file_url) {
    throw new Error('Missing required parameter: file_url');
  }
  throw new Error('FEATURE_NOT_IMPLEMENTED: NDIS document processing is not available in local mode. This feature requires specialized NDIS document processing service.');
};

/**
 * Performs intelligent document analysis using AI via DSPy service.
 *
 * Analyzes document content for insights, categorization, and data extraction.
 * Uses the DSPy service for document classification and intelligent processing.
 *
 * @param {Object} params - Document intelligence parameters
 * @param {string} params.document_id - UUID of the document to analyze
 * @param {string} params.analysis_type - Type of analysis to perform (classification, extraction, summary)
 * @param {string} [params.file_url] - URL of the document file (optional, will fetch from DB if not provided)
 * @param {string} [params.document_text] - Pre-extracted document text (optional)
 * @param {string[]} [params.available_document_types] - Array of possible document types
 * @param {boolean} [params.enhanced] - Whether to use enhanced classification with alternatives
 * @returns {Promise<Object>} Document intelligence result
 * @returns {string} return.document_type - Classified document type
 * @returns {number} return.confidence - Classification confidence (0-1)
 * @returns {string} return.reasoning - Explanation of classification
 * @returns {Array} [return.alternatives] - Alternative classifications (if enhanced=true)
 * @returns {Object} [return.structural_indicators] - Document structure analysis (if enhanced=true)
 * @throws {Error} When required parameters are missing
 * @throws {Error} When DSPy service is not enabled
 */
const documentIntelligence = async (params) => {
  const {
    document_id,
    analysis_type = "basic",
    file_url,
    document_text,
    available_document_types,
    enhanced = false
  } = params || {};

  if (!document_id) {
    throw new Error('Missing required parameter: document_id');
  }
  if (!analysis_type) {
    throw new Error('Missing required parameter: analysis_type');
  }

  // If no document text provided, fetch from document record
  let textToAnalyze = document_text;
  let docFileUrl = file_url;

  if (!textToAnalyze || !docFileUrl) {
    const { data: doc, error } = await supabase
      .from('documents')
      .select('file_url, ai_analysis')
      .eq('id', document_id)
      .single();

    if (error) throw error;
    if (!doc) throw new Error(`Document not found: ${document_id}`);

    docFileUrl = docFileUrl || doc.file_url;
    // Note: In a full implementation, we would extract text from the file here
    // For now, we'll let the DSPy service handle text extraction if needed
  }

  // Call DSPy service for classification
  if (analysis_type === 'classification' || analysis_type === 'classify') {
    const classificationResult = await postDspyService('/api/classify-document', {
      document_text: textToAnalyze || `Document URL: ${docFileUrl}`,
      available_document_types: available_document_types || [
        'contract', 'lease', 'inspection_report', 'certification',
        'insurance', 'identification', 'license', 'policy',
        'compliance', 'welcome_pack', 'service_agreement', 'other'
      ],
      enhanced
    });

    // Update document with classification result
    const aiAnalysisUpdate = {
      status: 'completed',
      suggested_category: classificationResult.document_type,
      category_confidence: classificationResult.confidence,
      reasoning: classificationResult.reasoning,
      last_analyzed_at: new Date().toISOString()
    };

    if (enhanced && classificationResult.alternatives) {
      aiAnalysisUpdate.alternatives = classificationResult.alternatives;
      aiAnalysisUpdate.structural_indicators = classificationResult.structural_indicators;
    }

    await supabase
      .from('documents')
      .update({
        ai_analysis: aiAnalysisUpdate,
        document_type: classificationResult.confidence > 0.7 ? classificationResult.document_type : undefined
      })
      .eq('id', document_id);

    return classificationResult;
  }

  throw new Error(`Unsupported analysis_type: ${analysis_type}. Supported types: classification`);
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
const extractEntities = async ({ document_id, file_url, entity_types: _entity_types }) => {
  if (!document_id) {
    throw new Error('Missing required parameter: document_id');
  }

  const useDspyService = import.meta.env.VITE_USE_DSPY_SERVICE === 'true';
  if (!useDspyService || !file_url) {
    return {
      success: false,
      message: 'Entity extraction is not yet fully configured in local mode.',
      document_id,
      extracted_entities: [],
      confidence: 0
    };
  }

  try {
    const result = await postDspyService('/api/extract-form-data', {
      file_url,
      template_id: 'default',
      extraction_schema: {
        fields: [
          { name: 'participant_name', description: 'Name of the primary participant/client', type: 'string' },
          { name: 'property_address', description: 'Address of the property mentioned', type: 'string' },
          { name: 'start_date', description: 'Effective start date of the agreement/document', type: 'string' },
          { name: 'end_date', description: 'Expiry or end date', type: 'string' },
          { name: 'total_amount', description: 'Total value or fee mentioned', type: 'number' }
        ]
      }
    });

    return {
      success: true,
      message: 'Entities extracted successfully',
      document_id,
      extracted_entities: Object.entries(result.data || {}).map(([key, value]) => ({
        type: key,
        value: value,
        confidence: result.confidence || 0.8
      })),
      confidence: result.confidence || 0.8
    };
  } catch (err) {
    console.error('DSPy entity extraction failed:', err);
    return {
      success: false,
      message: `Extraction failed: ${err.message}`,
      document_id,
      extracted_entities: [],
      confidence: 0
    };
  }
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
const linkExtractedEntities = async ({ document_id, extracted_entities = [] }) => {
  if (!document_id) {
    throw new Error('Missing required parameter: document_id');
  }

  // Ensure extracted_entities is an array to avoid crashes
  const entities = Array.isArray(extracted_entities) ? extracted_entities : [];

  if (entities.length === 0) {
    return { success: true, message: 'No entities to link', links: [] };
  }
  throw new Error('FEATURE_NOT_IMPLEMENTED: Entity linking is not available in local mode. This feature requires external entity resolution service.');
};

/**
 * Creates recurring work orders based on a template and schedule configuration.
 *
 * @param {Object} params - Recurring work order parameters
 * @param {string} params.template_id - UUID of the work order template
 * @param {Object} params.schedule_config - Schedule configuration object
 * @returns {Promise<Object>} Creation result
 * @throws {Error} When required parameters are missing
 * @throws {Error} Feature not implemented
 */
const createRecurringWorkOrders = async ({ template_id, schedule_config }) => {
  if (!template_id) {
    throw new Error('Missing required parameter: template_id');
  }
  if (!schedule_config) {
    throw new Error('Missing required parameter: schedule_config');
  }
  throw new Error('FEATURE_NOT_IMPLEMENTED: Recurring work order creation is not available in local mode. This feature requires scheduling service integration.');
};

/**
 * Sends automated quote requests to contractors for a work order.
 *
 * @param {Object} params - Quote request parameters
 * @param {string} params.work_order_id - UUID of the work order
 * @returns {Promise<Object>} Quote request result
 * @throws {Error} When work_order_id is missing
 * @throws {Error} Feature not implemented
 */
const sendAutomatedQuoteRequests = async ({ work_order_id }) => {
  if (!work_order_id) {
    throw new Error('Missing required parameter: work_order_id');
  }
  throw new Error('FEATURE_NOT_IMPLEMENTED: Automated quote requests are not available in local mode. This feature requires contractor notification service.');
};

/**
 * Generates a comprehensive summary of a work order.
 *
 * @param {Object} params - Summary generation parameters
 * @param {string} params.work_order_id - UUID of the work order
 * @returns {Promise<Object>} Work order summary
 * @throws {Error} When work_order_id is missing
 * @throws {Error} Feature not implemented
 */
const generateWorkOrderSummary = async ({ work_order_id }) => {
  if (!work_order_id) {
    throw new Error('Missing required parameter: work_order_id');
  }
  throw new Error('FEATURE_NOT_IMPLEMENTED: Work order summary generation is not available in local mode. This feature requires AI summary service.');
};

/**
 * Invokes Retrieval-Augmented Generation for document queries.
 *
 * @param {Object} params - RAG invocation parameters
 * @param {string} params.query - Search query string
 * @param {Array} params.context_documents - Array of document IDs for context
 * @returns {Promise<Object>} RAG response
 * @throws {Error} When required parameters are missing
 * @throws {Error} Feature not implemented
 */
const invokeRAG = async ({ action = 'qna', query, context_documents, document_id, file_url, file_name, document_meta, options, force }) => {
  if (action === 'ingest') {
    if (!document_id) {
      throw new Error('Missing required parameter: document_id');
    }
    if (!file_url) {
      throw new Error('Missing required parameter: file_url');
    }
    return postRagProxy('/ingest', {
      document_id,
      file_url,
      file_name,
      document_meta,
      force: Boolean(force),
    });
  }

  if (!query) {
    throw new Error('Missing required parameter: query');
  }

  if (action === 'search') {
    return postRagProxy('/query', {
      document_id: ragGlobalIndexId,
      query,
      mode: options?.mode || 'hybrid',
      options,
      action,
    });
  }

  const resolvedDocuments = Array.isArray(context_documents) ? context_documents : [];
  const resolvedDocumentId = document_id || resolvedDocuments[0];

  if (!resolvedDocumentId) {
    throw new Error('Missing required parameter: document_id');
  }
  if (resolvedDocuments.length > 1) {
    throw new Error('RAG proxy requires a single document_id for queries.');
  }

  return postRagProxy('/query', {
    document_id: resolvedDocumentId,
    query,
    mode: options?.mode || 'hybrid',
    options,
    action,
  });
};

const ragIngestDocument = async ({ document_id, file_url, file_name, document_meta, force = false }) => {
  if (!document_id) {
    throw new Error('Missing required parameter: document_id');
  }
  if (!file_url) {
    throw new Error('Missing required parameter: file_url');
  }

  return postRagProxy('/ingest', {
    document_id,
    file_url,
    file_name,
    document_meta,
    force: Boolean(force),
  });
};

/**
 * Enriches entity data with additional information from external sources.
 *
 * @param {Object} params - Entity enrichment parameters
 * @param {string} params.entity_type - Type of entity to enrich
 * @param {string} params.entity_id - UUID of the entity
 * @param {Object} params.enrichment_data - Enrichment data to apply
 * @returns {Promise<Object>} Enrichment result
 * @throws {Error} When required parameters are missing
 * @throws {Error} Feature not implemented
 */
const enrichEntity = async ({ entity_type, entity_id, enrichment_data }) => {
  if (!entity_type) {
    throw new Error('Missing required parameter: entity_type');
  }
  if (!entity_id) {
    throw new Error('Missing required parameter: entity_id');
  }
  if (!enrichment_data) {
    throw new Error('Missing required parameter: enrichment_data');
  }
  throw new Error('FEATURE_NOT_IMPLEMENTED: Entity enrichment is not available in local mode. This feature requires external data enrichment service.');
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
const extractParticipantProfile = async ({ document_id, participant_data: _participant_data }) => {
  if (!document_id) {
    throw new Error('Missing required parameter: document_id');
  }
  throw new Error('FEATURE_NOT_IMPLEMENTED: Participant profile extraction is not available in local mode. This feature requires external document processing service.');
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
  if (!document_id) {
    throw new Error('Missing required parameter: document_id');
  }
  throw new Error('FEATURE_NOT_IMPLEMENTED: Welcome pack extraction is not available in local mode. This feature requires external document processing service.');
};

/**
 * Analyzes a document using the DSPy service.
 *
 * Performs comprehensive document analysis including classification,
 * key information extraction, and content summarization.
 *
 * @param {Object} params - Document analysis parameters
 * @param {string} params.document_id - UUID of the document to analyze
 * @param {string} [params.document_text] - Pre-extracted document text
 * @param {boolean} [params.enhanced] - Whether to use enhanced analysis
 * @returns {Promise<Object>} Analysis result
 */
const analyzeDocument = async ({ document_id, document_text, enhanced = true }) => {
  if (!document_id) {
    throw new Error('Missing required parameter: document_id');
  }

  // Perform classification analysis
  return documentIntelligence({
    document_id,
    analysis_type: 'classification',
    document_text,
    enhanced
  });
};

/**
 * Performs specialized contract analysis using the DSPy service.
 *
 * Analyzes contract documents to extract parties, terms, dates, and obligations.
 *
 * @param {Object} params - Contract analysis parameters
 * @param {string} params.document_id - UUID of the contract document
 * @param {string} [params.document_text] - Pre-extracted document text
 * @returns {Promise<Object>} Contract analysis result
 */
const analyzeContract = async ({ document_id, document_text }) => {
  if (!document_id) {
    throw new Error('Missing required parameter: document_id');
  }

  // First classify the document
  const classificationResult = await documentIntelligence({
    document_id,
    analysis_type: 'classification',
    document_text,
    available_document_types: ['contract', 'lease', 'service_agreement'],
    enhanced: true
  });

  // Update document with contract-specific analysis
  await supabase
    .from('documents')
    .update({
      ai_analysis: {
        ...classificationResult,
        contract_analysis: {
          is_contract: classificationResult.document_type === 'contract' ||
            classificationResult.document_type === 'lease' ||
            classificationResult.document_type === 'service_agreement',
          analyzed_at: new Date().toISOString()
        }
      }
    })
    .eq('id', document_id);

  return classificationResult;
};

/**
 * Suggests relevant tags for a document using AI.
 *
 * Analyzes document content and metadata to suggest appropriate tags.
 *
 * @param {Object} params - Tag suggestion parameters
 * @param {string} [params.document_id] - UUID of the document
 * @param {string} [params.file_url] - URL of the document file
 * @param {string} [params.document_type] - Type of document
 * @param {string} [params.title] - Document title
 * @param {string} [params.description] - Document description
 * @param {string} [params.document_text] - Document text content
 * @returns {Promise<Object>} Tag suggestions
 * @returns {Array<string>} return.suggested_tags - Array of suggested tag names
 * @returns {number} return.confidence - Overall suggestion confidence
 */
const suggestDocumentTags = async ({
  document_id,
  file_url,
  document_type,
  title,
  description,
  document_text
}) => {
  // Generate tags based on document type and content
  const suggestedTags = [];

  // Add type-based tags
  if (document_type) {
    suggestedTags.push(document_type);

    // Add related tags based on type
    const typeTagMap = {
      contract: ['legal', 'agreement'],
      lease: ['rental', 'tenancy', 'property'],
      insurance: ['coverage', 'policy'],
      certification: ['compliance', 'qualified'],
      inspection_report: ['maintenance', 'property', 'inspection'],
      welcome_pack: ['onboarding', 'information'],
      service_agreement: ['services', 'agreement']
    };

    const relatedTags = typeTagMap[document_type] || [];
    suggestedTags.push(...relatedTags);
  }

  // Add content-based tags from title and description
  if (title) {
    const titleWords = title.toLowerCase()
      .split(/\s+/)
      .filter(word => word.length > 3 && !['the', 'and', 'for', 'with'].includes(word));
    suggestedTags.push(...titleWords.slice(0, 3));
  }

  // Remove duplicates and limit to 8 tags
  const uniqueTags = [...new Set(suggestedTags)].slice(0, 8);

  return {
    suggested_tags: uniqueTags,
    confidence: 0.8,
    source: 'rule-based'
  };
};

/**
 * Reprocesses existing documents with DSPy service.
 *
 * Batch processes selected documents for classification and analysis.
 *
 * @param {Object} params - Reprocessing parameters
 * @param {Array<string>} params.document_ids - Array of document UUIDs to reprocess
 * @param {string} [params.analysis_type] - Type of analysis to perform
 * @param {boolean} [params.force] - Whether to force reprocessing even if already analyzed
 * @returns {Promise<Object>} Reprocessing result
 * @returns {number} return.total - Total documents processed
 * @returns {number} return.successful - Successfully processed count
 * @returns {number} return.failed - Failed processing count
 * @returns {Array} return.errors - Array of error messages
 */
const reprocessExistingDocuments = async ({
  document_ids,
  analysis_type = 'classification',
  force = false
}) => {
  if (!document_ids || !Array.isArray(document_ids)) {
    throw new Error('Missing or invalid parameter: document_ids must be an array');
  }

  const results = {
    total: document_ids.length,
    successful: 0,
    failed: 0,
    errors: []
  };

  for (const document_id of document_ids) {
    try {
      await documentIntelligence({
        document_id,
        analysis_type,
        enhanced: true
      });
      results.successful++;
    } catch (error) {
      results.failed++;
      results.errors.push({
        document_id,
        error: error.message
      });
    }
  }

  return results;
};

const scheduledHealthMonitor = async () => {
  return postDspyService('/api/knowledge/scan-health', {});
};

const proactiveSearchAutomation = async (params) => {
  return postDspyService('/api/knowledge/proactive-search', params);
};

const agentRetrainingTrigger = async () => {
  const res = await scheduledHealthMonitor();
  return {
    retraining_triggered: res.critical || 0,
    total_tasks_created: res.critical || 0
  };
};

const automatedWorkflowOrchestrator = async ({ workflows }) => {
  const results = {
    workflows_executed: [],
    total_tasks_created: 0,
    total_alerts_sent: 0,
    errors: []
  };

  const selectedWorkflows = Array.isArray(workflows) ? workflows : [];
  const tasks = [];

  if (selectedWorkflows.includes('health_monitor') || selectedWorkflows.includes('retraining')) {
    tasks.push((async () => {
      try {
        const h = await scheduledHealthMonitor();
        results.workflows_executed.push('health_monitor');
        if (selectedWorkflows.includes('retraining')) results.workflows_executed.push('retraining');
        results.total_tasks_created += (h.critical || 0);
      } catch (e) { results.errors.push(`Health/Retraining: ${e.message}`); }
    })());
  }

  if (selectedWorkflows.includes('proactive_search')) {
    tasks.push((async () => {
      try {
        await proactiveSearchAutomation({});
        results.workflows_executed.push('proactive_search');
      } catch (e) { results.errors.push(`Proactive Search: ${e.message}`); }
    })());
  }

  await Promise.all(tasks);
  return results;
};

const contextualSemanticSearch = async ({ query, conversation_context, knowledge_source_id, top_k = 5 }) => {
  // 1. Perform Search via RAG Proxy
  const result = await postRagProxy('/query', {
    query,
    history: conversation_context,
    knowledge_source_id,
    top_k,
    include_summary: true
  });

  // 2. Save Session to DB for Proactive Search Analysis
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const orgId = await getOrgContext() || user.user_metadata?.org_id;
      if (orgId) {
        // Normalize context for storage
        const messages = [
          ...(conversation_context || []).map(c => ([
            { role: 'user', content: c.query },
            { role: 'assistant', content: c.summary || c.results?.[0]?.context_snippet }
          ])).flat(),
          { role: 'user', content: query },
          { role: 'assistant', content: result.search_summary || result.answer || "No answer generated" }
        ];

        await supabase.from('qa_sessions').insert({
          org_id: orgId,
          user_id: user.id,
          session_name: query.slice(0, 50) + '...',
          messages_json: messages,
          metadata_json: { knowledge_source_id, results_count: result.results?.length }
        });
      }
    }
  } catch (err) {
    console.error('Failed to save QA session:', err);
  }

  return result;
};

const functionHandlers = {
  uploadParticipants,
  updateStaff,
  extractForm18a,
  createNotification,
  seedFormTemplates,
  seedInitialTemplates: seedFormTemplates, // Alias for seedFormTemplates
  seedStaff,
  seedAppRoles,
  seedParticipants,
  seedRolePermissions,
  extractFormData,
  suggestFormTemplate,
  analyzeTemplates,
  processNDISDocument,
  documentIntelligence,
  analyzeDocument,
  analyzeContract,
  suggestDocumentTags,
  reprocessExistingDocuments,
  extractEntities,
  linkExtractedEntities,
  createRecurringWorkOrders,
  sendAutomatedQuoteRequests,
  generateWorkOrderSummary,
  invokeRAG,
  ragIngestDocument,
  enrichEntity,
  extractParticipantProfile,
  extractWelcomePack,
  scheduledHealthMonitor,
  proactiveSearchAutomation,
  agentRetrainingTrigger,
  automatedWorkflowOrchestrator,
  contextualSemanticSearch,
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

const integrationAvailability = new Set([
  'Core.UploadFile',
  'SignalLedger.connect',
  'SignalLedger.me',
  'SignalLedger.refresh',
  'SignalLedger.disconnect',
  'SignalLedger.timeline.list',
  'SignalLedger.evidence.list',
  'SignalLedger.audits.list',
  'SignalLedger.status.list',
  'SignalLedger.tasks.list',
]);
const isIntegrationAvailable = (namespace, method) => {
  return integrationAvailability.has(`${namespace}.${method}`);
};

export {
  functionHandlers,
  isFunctionAvailable,
  createUnavailableHandler,
  createIntegrationProxy,
  integrationAvailability,
  isIntegrationAvailable,
};
