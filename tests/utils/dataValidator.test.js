/* global describe, it, expect */
// tests/utils/dataValidator.test.js
import { validateContractData } from '@/utils/dataValidator';

describe('validateContractData', () => {
  it('should validate rent amount as number', () => {
    const data = { rent_amount: '$1500' };
    const rules = { rent_amount: { type: 'currency', required: true } };

    const result = validateContractData(data, rules);
    expect(result.validated.rent_amount.is_valid).toBe(true);
    expect(result.validated.rent_amount.value).toBe(1500);
    expect(result.validated.rent_amount.confidence).toBeGreaterThan(0.8);
  });

  it('should validate currency with decimal values', () => {
    const data = { rent_amount: '$1500.50' };
    const rules = { rent_amount: { type: 'currency', required: true } };

    const result = validateContractData(data, rules);
    expect(result.validated.rent_amount.is_valid).toBe(true);
    expect(result.validated.rent_amount.value).toBe(1500.50);
    expect(result.validated.rent_amount.confidence).toBeGreaterThan(0.8);
  });

  it('should reject invalid date format', () => {
    const data = { start_date: 'invalid-date' };
    const rules = { start_date: { type: 'date', required: true } };

    const result = validateContractData(data, rules);
    expect(result.validated.start_date.is_valid).toBe(false);
    expect(result.errors).toContain('start_date: Invalid date format');
  });

  it('should calculate overall confidence score', () => {
    const data = { rent_amount: '$1500', lease_term: '12' };
    const rules = {
      rent_amount: { type: 'currency', required: true },
      lease_term: { type: 'number', required: true }
    };

    const result = validateContractData(data, rules);
    expect(result.overall_confidence).toBeGreaterThan(0.8);
    expect(result.errors).toHaveLength(0);
  });

  it('should handle required field validation', () => {
    const data = { rent_amount: '$1500' }; // Missing lease_term which is required
    const rules = {
      rent_amount: { type: 'currency', required: true },
      lease_term: { type: 'number', required: true }
    };

    const result = validateContractData(data, rules);
    expect(result.validated.lease_term.is_valid).toBe(false);
    expect(result.errors).toContain('lease_term: Required field is missing');
    expect(result.errors).toHaveLength(1);
  });

  it('should handle edge cases gracefully', () => {
    const data = {
      rent_amount: null,
      lease_term: '',
      start_date: 'invalid-date',
      security_deposit: '$abc123'
    };
    const rules = {
      rent_amount: { type: 'currency', required: false },
      lease_term: { type: 'number', required: false },
      start_date: { type: 'date', required: false },
      security_deposit: { type: 'currency', required: false }
    };

    const result = validateContractData(data, rules);

    // null value should be invalid for currency
    expect(result.validated.rent_amount.is_valid).toBe(false);
    expect(result.errors).toContain('rent_amount: Invalid currency format');

    // empty string should be invalid for number
    expect(result.validated.lease_term.is_valid).toBe(false);
    expect(result.errors).toContain('lease_term: Invalid number format');

    // invalid date should be invalid
    expect(result.validated.start_date.is_valid).toBe(false);
    expect(result.errors).toContain('start_date: Invalid date format');

    // malformed currency should be invalid
    expect(result.validated.security_deposit.is_valid).toBe(false);
    expect(result.errors).toContain('security_deposit: Invalid currency format');
  });
});
