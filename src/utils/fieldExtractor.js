// src/utils/fieldExtractor.js
import { validateContractData } from './dataValidator';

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