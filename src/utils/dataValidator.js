// src/utils/dataValidator.js

/**
 * Validates extracted contract data against business rules and formats.
 *
 * Processes extracted field data through validation rules to ensure data quality,
 * correct formatting, and business logic compliance. Supports validation for
 * currencies, numbers, dates, and required fields with confidence scoring.
 *
 * @param {Object} extractedData - Raw extracted field data with optional confidence scores
 * @param {Object} validationRules - Validation rules mapped by field name
 * @param {string} validationRules[].type - Validation type: 'currency', 'number', 'date'
 * @param {boolean} validationRules[].required - Whether the field is required
 * @returns {Object} Validation result with processed data and error reporting
 * @returns {Object} return.validated - Validated field data with confidence and validity flags
 * @returns {string[]} return.errors - Array of validation error messages
 * @returns {number} return.overall_confidence - Average confidence score across all fields (0-1)
 *
 * @example
 * ```javascript
 * const rules = {
 *   rent_amount: { type: 'currency', required: true },
 *   lease_term: { type: 'number', required: true },
 *   start_date: { type: 'date', required: false }
 * };
 * const result = validateContractData(extractedFields, rules);
 * if (result.errors.length === 0) {
 *   console.log('All data valid, confidence:', result.overall_confidence);
 * } else {
 *   console.log('Validation errors:', result.errors);
 * }
 * ```
 */
export const validateContractData = (extractedData, validationRules) => {
  const validated = {};
  const errors = [];
  let totalConfidence = 0;
  let fieldCount = 0;

  Object.keys(validationRules).forEach(field => {
    const rule = validationRules[field];
    const value = extractedData[field];
    let confidence = extractedData[`${field}_confidence`] || 0.5;

    let isValid = true;
    let processedValue = value;
    let error = null;

    // Basic validation logic
    if (rule?.required && !value) {
      isValid = false;
      error = 'Required field is missing';
    } else if (rule?.type === 'currency') {
      if (value === null || value === undefined || value === '') {
        isValid = false;
        error = 'Invalid currency format';
      } else {
        const numMatch = value.toString().match(/^\$?([\d,]+(?:\.\d+)?)$/);
        if (numMatch) {
          processedValue = parseFloat(numMatch[1].replace(/,/g, ''));
        } else {
          isValid = false;
          error = 'Invalid currency format';
        }
      }
    } else if (rule?.type === 'number') {
      if (value === null || value === undefined || value === '') {
        isValid = false;
        error = 'Invalid number format';
      } else {
        const num = parseFloat(value.toString().replace(/,/g, ''));
        if (!isNaN(num)) {
          processedValue = num;
        } else {
          isValid = false;
          error = 'Invalid number format';
        }
      }
    } else if (rule?.type === 'date') {
      if (value === null || value === undefined || value === '') {
        isValid = false;
        error = 'Invalid date format';
      } else {
        const date = new Date(value);
        if (isNaN(date.getTime())) {
          isValid = false;
          error = 'Invalid date format';
        } else {
          processedValue = date.toISOString().split('T')[0];
        }
      }
    }

    // Boost confidence for successful validation if not provided
    if (isValid && confidence === 0.5) {
      confidence = 0.9;
    }

    validated[field] = {
      value: processedValue,
      confidence,
      is_valid: isValid
    };

    if (!isValid) {
      errors.push(`${field}: ${error}`);
    }

    totalConfidence += confidence;
    fieldCount++;
  });

  return {
    validated,
    errors,
    overall_confidence: fieldCount > 0 ? totalConfidence / fieldCount : 0
  };
};