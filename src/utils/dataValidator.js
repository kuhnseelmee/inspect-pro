// src/utils/dataValidator.js
export const validateContractData = (extractedData, validationRules) => {
  const validated = {};
  const errors = [];
  let totalConfidence = 0;
  let fieldCount = 0;

  Object.entries(extractedData).forEach(([field, value]) => {
    if (field.endsWith('_confidence')) return; // Skip confidence fields

    const rule = validationRules[field];
    let confidence = extractedData[`${field}_confidence`] || 0.5;

    let isValid = true;
    let processedValue = value;
    let error = null;

    // Basic validation logic
    if (rule?.required && !value) {
      isValid = false;
      error = 'Required field is missing';
    } else if (rule?.type === 'currency' && value) {
      const numMatch = value.toString().match(/\$?([\d,]+)/);
      if (numMatch) {
        processedValue = parseInt(numMatch[1].replace(/,/g, ''));
      } else {
        isValid = false;
        error = 'Invalid currency format';
      }
    } else if (rule?.type === 'number' && value) {
      const num = parseFloat(value.toString().replace(/,/g, ''));
      if (!isNaN(num)) {
        processedValue = num;
      } else {
        isValid = false;
        error = 'Invalid number format';
      }
    } else if (rule?.type === 'date' && value) {
      const date = new Date(value);
      if (isNaN(date.getTime())) {
        isValid = false;
        error = 'Invalid date format';
      } else {
        processedValue = date.toISOString().split('T')[0];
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