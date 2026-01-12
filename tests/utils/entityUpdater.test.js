// tests/utils/entityUpdater.test.js
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { updateContractEntities } from '@/utils/entityUpdater';
import { data } from '@/api/dataClient';

// Mock the data client
vi.mock('@/api/dataClient', () => ({
  data: {
    entities: {
      Contract: {
        create: vi.fn(),
        update: vi.fn()
      },
      Property: {
        filter: vi.fn()
      },
      FormSubmission: {
        update: vi.fn()
      }
    }
  }
}));

describe('updateContractEntities', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should create contract record with validated data', async () => {
    const mockContract = { id: 'contract-123' };
    data.entities.Contract.create.mockResolvedValue(mockContract);

    const validatedData = {
      landlord_name: { value: 'John Smith', is_valid: true },
      rent_amount: { value: 1500, is_valid: true },
      start_date: { value: '2024-01-01', is_valid: true }
    };
    const submissionId = 'test-submission-id';

    const result = await updateContractEntities(submissionId, validatedData);

    expect(data.entities.Contract.create).toHaveBeenCalledWith({
      landlord_name: 'John Smith',
      rent_amount: 1500,
      start_date: '2024-01-01',
      form_submission_id: submissionId
    });
    expect(result).toHaveProperty('contract_id', 'contract-123');
    expect(result).toHaveProperty('updated_entities', ['contract']);
    expect(data.entities.FormSubmission.update).toHaveBeenCalledWith(submissionId, {
      extraction_status: 'completed'
    });
  });

  it('should handle property linking when address is extracted', async () => {
    const mockContract = { id: 'contract-456' };
    const mockProperties = [{ id: 'property-123' }];
    data.entities.Contract.create.mockResolvedValue(mockContract);
    data.entities.Property.filter.mockResolvedValue(mockProperties);

    const validatedData = {
      property_address: { value: '123 Main St', is_valid: true },
      rent_amount: { value: 1500, is_valid: true }
    };

    const result = await updateContractEntities('submission-id', validatedData);

    expect(data.entities.Property.filter).toHaveBeenCalledWith({
      address: '123 Main St'
    });
    expect(data.entities.Contract.update).toHaveBeenCalledWith('contract-456', {
      property_id: 'property-123'
    });
    expect(result.property_linked).toBe(true);
  });
});