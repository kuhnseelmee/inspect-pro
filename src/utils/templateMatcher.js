// src/utils/templateMatcher.js
import { data } from '@/api/dataClient';

/**
 * Matches a form submission against a contract template for extraction.
 *
 * Validates that both the submission and template exist, ensures the template is active
 * and appropriate for contract forms, then returns the template's extraction configuration.
 * This function acts as a validation and configuration retrieval step before field extraction.
 *
 * @param {string} submissionId - UUID of the form submission record
 * @param {string} templateId - UUID of the extraction template to validate and use
 * @returns {Promise<Object>} Template match result with extraction configuration
 * @returns {string} return.template_id - The validated template ID
 * @returns {Array<Object>} return.extraction_rules - Array of regex patterns for field extraction
 * @returns {Object} return.field_mappings - Validation rules mapped by field name
 *
 * @throws {Error} When submissionId or templateId are invalid/missing
 * @throws {Error} When submission or template records don't exist in database
 * @throws {Error} When template is inactive or not appropriate for contracts
 *
 * @example
 * ```javascript
 * const config = await matchContractTemplate(
 *   '123e4567-e89b-12d3-a456-426614174000',
 *   '456e7890-e89b-12d3-a456-426614174001'
 * );
 * console.log('Rules:', config.extraction_rules.length);
 * ```
 */
export const matchContractTemplate = async (submissionId, templateId) => {
  // Validate submission exists
  const submission = await data.entities.FormSubmission.get(submissionId);
  if (!submission) {
    throw new Error(`Submission ${submissionId} not found`);
  }

  // Fetch and validate template
  const template = await data.entities.FormTemplate.get(templateId);
  if (!template) {
    throw new Error(`Template ${templateId} not found`);
  }

  // Validate template is active
  if (!template.is_active) {
    throw new Error(`Template ${templateId} is not active`);
  }

  // Validate template is appropriate for contract forms
  if (template.category !== 'contract') {
    throw new Error(`Template ${templateId} is not appropriate for contract forms`);
  }

  return {
    template_id: template.id,
    extraction_rules: template.extraction_rules || [],
    field_mappings: template.field_mappings || {}
  };
};