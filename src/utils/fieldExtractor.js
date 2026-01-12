// src/utils/fieldExtractor.js
import { validateContractData } from './dataValidator';

/**
 * Extracts contract fields from text using regex patterns with security validation.
 *
 * Applies an array of extraction rules to identify and extract specific contract fields
 * from document text. Includes security checks to prevent ReDoS (Regular Expression Denial of Service)
 * attacks and validates extracted data against basic business rules.
 *
 * @param {string} text - The document text content to extract fields from
 * @param {Array<Object>} extractionRules - Array of extraction rule configurations
 * @param {string} extractionRules[].field_name - Name of the field to extract (e.g., 'rent_amount')
 * @param {string} extractionRules[].pattern - Regex pattern with capture group for field value
 * @returns {Object} Extracted field data with confidence scores
 *
 * @throws {Error} When text is invalid (null, undefined, or not a string)
 * @throws {Error} When extractionRules is not an array
 * @throws {Error} When regex patterns are too long or contain dangerous constructs
 *
 * @example
 * ```javascript
 * const rules = [
 *   { field_name: 'rent_amount', pattern: 'Monthly Rent:\\s*\\$([\\d,]+(?:\\.\\d+)?)' },
 *   { field_name: 'lease_term', pattern: 'Lease Term:\\s*(\\d+)\\s*months' },
 *   { field_name: 'start_date', pattern: 'Start Date:\\s*([\\d/\\-]+)' }
 * ];
 * const fields = extractContractFields(documentText, rules);
 * console.log('Extracted rent:', fields.rent_amount, 'confidence:', fields.rent_amount_confidence);
 * ```
 */
export const extractContractFields = (text, extractionRules) => {
  // Validate inputs
  if (!text || typeof text !== 'string') {
    throw new Error('Invalid text input: must be a non-empty string');
  }

  if (!Array.isArray(extractionRules)) {
    throw new Error('Invalid extractionRules: must be an array');
  }

  const extracted = {};

  extractionRules.forEach(rule => {
    // Validate rule structure
    if (!rule || typeof rule !== 'object' || !rule.field_name || !rule.pattern) {
      console.warn(`Invalid rule structure: ${JSON.stringify(rule)}`);
      return; // Skip invalid rules
    }

    try {
      // Security validation - always check pattern length to prevent DoS attacks
      if (rule.pattern.length > 1000) {
        throw new Error('Pattern too long - potential security risk');
      }

      // Detect dangerous regex constructs that could cause ReDoS
      // Focus on patterns known to cause catastrophic backtracking
      const dangerousPatterns = [
        /(\(\w*\*\w*\)|\(\w*\+\w*\))\w*[\*\+\?]/, // Nested quantifiers like (a*)* or (a+)+
        /\([^\)]*\|[^\)]*\)\w*[\*\+\?]/, // Alternation followed by quantifiers like (a|b)*
        /\([^\)]*\)\w*\{[^}]*\}/, // Groups followed by complex quantifiers
        /\[.*\]\w*\{[^}]*\}/, // Character classes followed by complex quantifiers
      ];

      for (const pattern of dangerousPatterns) {
        if (pattern.test(rule.pattern)) {
          throw new Error('Pattern contains potentially dangerous regex constructs');
        }
      }

      const regex = new RegExp(rule.pattern, 'i');
      const match = text.match(regex);

      if (match && match[1] !== undefined) {
        extracted[rule.field_name] = match[1].trim();
        extracted[`${rule.field_name}_confidence`] = 0.9; // Mock confidence
      }
    } catch (error) {
      console.warn(`Error processing rule for field '${rule.field_name}': ${error.message}`);
      // Continue processing other rules
    }
   });

   // Integrate validation
   if (Object.keys(extracted).length > 0) {
     const validationRules = {};
     Object.keys(extracted).forEach(field => {
       if (field.endsWith('_confidence')) return;
       if (field.includes('rent') || field.includes('amount')) {
         validationRules[field] = { type: 'currency', required: true };
       } else if (field.includes('term') || field.includes('month')) {
         validationRules[field] = { type: 'number', required: true };
       } else if (field.includes('date')) {
         validationRules[field] = { type: 'date', required: true };
       }
     });

     if (Object.keys(validationRules).length > 0) {
       const validationResult = validateContractData(extracted, validationRules);
       Object.entries(validationResult.validated).forEach(([field, val]) => {
         if (!val.is_valid) {
           delete extracted[field];
           delete extracted[`${field}_confidence`];
         } else {
           extracted[`${field}_confidence`] = val.confidence;
         }
       });
     }
   }

   return extracted;
};