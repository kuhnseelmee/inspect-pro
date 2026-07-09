/* global describe, it, expect */
// tests/utils/fieldExtractor.test.js
import { extractContractFields } from '@/utils/fieldExtractor';

describe('extractContractFields', () => {
  it('should extract landlord name from contract text', () => {
    const text = 'Landlord: John Smith\nTenant: Jane Doe';
    const rules = [{ field_name: 'landlord_name', pattern: 'Landlord:\\s*([^\\n]+)' }];

    const result = extractContractFields(text, rules);
    expect(result.landlord_name).toBe('John Smith');
  });

  it('should extract multiple fields with confidence scores', () => {
    const text = 'Rent: $1500 per month\nLease Term: 12 months';
    const rules = [
      { field_name: 'rent_amount', pattern: 'Rent:\\s*\\$([\\d]+)' },
      { field_name: 'lease_term', pattern: 'Lease Term:\\s*([\\d]+)' }
    ];

    const result = extractContractFields(text, rules);
    expect(result.rent_amount).toBe('1500');
    expect(result.lease_term).toBe('12');
    expect(result.rent_amount_confidence).toBeGreaterThan(0.8);
  });

  it('should handle invalid text input', () => {
    expect(() => extractContractFields(null, [])).toThrow('Invalid text input');
    expect(() => extractContractFields('', [])).toThrow('Invalid text input');
    expect(() => extractContractFields(123, [])).toThrow('Invalid text input');
  });

  it('should handle invalid extractionRules input', () => {
    expect(() => extractContractFields('text', null)).toThrow('Invalid extractionRules');
    expect(() => extractContractFields('text', 'not-array')).toThrow('Invalid extractionRules');
  });

  it('should skip invalid rules gracefully', () => {
    const text = 'Landlord: John Smith';
    const rules = [
      { field_name: 'landlord_name', pattern: 'Landlord:\\s*([\\w\\s]+)' },
      null, // Invalid rule
      { field_name: 'invalid_field' }, // Missing pattern
      {} // Empty rule
    ];

    const result = extractContractFields(text, rules);
    expect(result.landlord_name).toBe('John Smith');
    expect(result.invalid_field).toBeUndefined();
  });

  it('should handle regex compilation errors gracefully', () => {
    const text = 'Some text';
    const rules = [
      { field_name: 'valid_field', pattern: 'valid:\\s*(\\w+)' },
      { field_name: 'invalid_field', pattern: '[invalid regex' } // Unclosed bracket
    ];

    const result = extractContractFields(text, rules);
    // Valid field should work, invalid should be skipped
    expect(result.valid_field).toBeUndefined(); // No match
    expect(result.invalid_field).toBeUndefined(); // Should not be set due to error
  });

  it('should handle patterns with no capture groups', () => {
    const text = 'Landlord: John Smith';
    const rules = [
      { field_name: 'has_landlord', pattern: 'Landlord:' } // No capture group
    ];

    const result = extractContractFields(text, rules);
    expect(result.has_landlord).toBeUndefined(); // Should not extract since no capture group
  });

  it('should reject overly long patterns for security', () => {
    const text = 'Some text';
    const longPattern = 'a'.repeat(1001); // Too long
    const rules = [{ field_name: 'test', pattern: longPattern }];

    const result = extractContractFields(text, rules);
    expect(result.test).toBeUndefined(); // Should be skipped due to security check
  });

  it('should reject patterns with dangerous regex constructs', () => {
    const text = 'Some text';
    const dangerousPattern = '(a|b)*'; // Contains alternation and quantifiers that could cause ReDoS
    const rules = [{ field_name: 'test', pattern: dangerousPattern }];

    const result = extractContractFields(text, rules);
    expect(result.test).toBeUndefined(); // Should be skipped due to security check
  });

  it('should integrate validation with field extraction', () => {
    const text = 'Rent: $1500 per month\nLease Term: 12 months\nStart Date: 2024-01-01';
    const rules = [
      { field_name: 'rent_amount', pattern: 'Rent:\\s*\\$([\\d]+(?:\\.\\d+)?)' },
      { field_name: 'lease_term', pattern: 'Lease Term:\\s*([\\d]+)' },
      { field_name: 'start_date', pattern: 'Start Date:\\s*(\\d{4}-\\d{2}-\\d{2})' }
    ];

    const result = extractContractFields(text, rules);

    // Valid fields should be extracted and validated
    expect(result.rent_amount).toBe('1500');
    expect(result.lease_term).toBe('12');
    expect(result.start_date).toBe('2024-01-01');
    expect(result.rent_amount_confidence).toBeGreaterThan(0.8);
    expect(result.lease_term_confidence).toBeGreaterThan(0.8);
    expect(result.start_date_confidence).toBeGreaterThan(0.8);
  });

  it('should remove invalid fields during validation integration', () => {
    const text = 'Rent: $invalid per month\nLease Term: not-a-number\nStart Date: 2024-01-01';
    const rules = [
      { field_name: 'rent_amount', pattern: 'Rent:\\s*\\$([\\w]+)' }, // Will extract 'invalid'
      { field_name: 'lease_term', pattern: 'Lease Term:\\s*([\\w-]+)' }, // Will extract 'not-a-number'
      { field_name: 'start_date', pattern: 'Start Date:\\s*(\\d{4}-\\d{2}-\\d{2})' }
    ];

    const result = extractContractFields(text, rules);

    // Invalid currency and number should be removed by validation
    expect(result.rent_amount).toBeUndefined();
    expect(result.lease_term).toBeUndefined();
    expect(result.rent_amount_confidence).toBeUndefined();
    expect(result.lease_term_confidence).toBeUndefined();

    // Valid date should remain
    expect(result.start_date).toBe('2024-01-01');
    expect(result.start_date_confidence).toBeGreaterThan(0.8);
  });
});
