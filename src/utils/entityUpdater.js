// src/utils/entityUpdater.js
import { data } from '@/api/dataClient';

/**
 * Updates database entities with validated contract extraction data.
 *
 * Creates contract records and links related entities (properties, form submissions)
 * based on successfully validated extraction data. Handles property matching by address
 * and updates extraction status throughout the process.
 *
 * @param {string} submissionId - UUID of the form submission being processed
 * @param {Object} validatedData - Validated extraction data with confidence scores
 * @param {Object} validatedData[].value - The validated field value
 * @param {number} validatedData[].confidence - Confidence score (0-1)
 * @param {boolean} validatedData[].is_valid - Whether the field passed validation
 * @returns {Promise<Object>} Entity update result with created/linked entity IDs
 * @returns {string} return.contract_id - ID of the created contract record
 * @returns {string[]} return.updated_entities - List of entity types that were updated
 * @returns {boolean} return.property_linked - Whether an existing property was linked
 *
 * @throws {Error} When submissionId is invalid or database operations fail
 * @throws {Error} When contract creation fails due to validation or constraint violations
 *
 * @example
 * ```javascript
 * const validatedData = {
 *   rent_amount: { value: 2500, confidence: 0.95, is_valid: true },
 *   property_address: { value: '123 Main St', confidence: 0.9, is_valid: true }
 * };
 * const result = await updateContractEntities('submission-123', validatedData);
 * console.log('Contract created:', result.contract_id);
 * console.log('Property linked:', result.property_linked);
 * ```
 */
export const updateContractEntities = async (submissionId, validatedData) => {
  const contractData = {};

  // Extract valid contract fields
  Object.entries(validatedData).forEach(([field, fieldData]) => {
    if (fieldData.is_valid) {
      contractData[field] = fieldData.value;
    }
  });

  contractData.form_submission_id = submissionId;

  try {
    // Create contract record
    const contract = await data.entities.Contract.create(contractData);

    // Update form submission status
    await data.entities.FormSubmission.update(submissionId, {
      extraction_status: 'completed'
    });

    const result = {
      contract_id: contract.id,
      updated_entities: ['contract'],
      property_linked: false
    };

    // Link property if address extracted
    if (validatedData.property_address?.is_valid) {
      // Find existing property
      const existingProperty = await data.entities.Property.filter({
        address: validatedData.property_address.value
      });

      if (existingProperty.length > 0) {
        // Link existing property
        await data.entities.Contract.update(contract.id, {
          property_id: existingProperty[0].id
        });
        result.property_linked = true;
      }
    }

    return result;
  } catch (error) {
    // Log the error and re-throw with meaningful message
    console.error('Failed to update contract entities:', error);
    throw new Error(`Contract entity update failed: ${error.message}`);
  }
};