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
});