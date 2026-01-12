// tests/utils/templateMatcher.test.js
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { matchContractTemplate } from '@/utils/templateMatcher';

// Mock the data client
vi.mock('@/api/dataClient', () => ({
  data: {
    entities: {
      FormTemplate: {
        get: vi.fn()
      },
      FormSubmission: {
        get: vi.fn()
      }
    }
  }
}));

import { data } from '@/api/dataClient';

describe('matchContractTemplate', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should match submission to appropriate contract template', async () => {
    const mockSubmission = {
      id: 'test-submission-id'
    };
    const mockTemplate = {
      id: 'test-template-id',
      category: 'contract',
      is_active: true,
      extraction_rules: ['rule1', 'rule2'],
      field_mappings: { field1: 'mapping1' }
    };

    data.entities.FormSubmission.get.mockResolvedValue(mockSubmission);
    data.entities.FormTemplate.get.mockResolvedValue(mockTemplate);

    const submissionId = 'test-submission-id';
    const templateId = 'test-template-id';

    const result = await matchContractTemplate(submissionId, templateId);

    expect(data.entities.FormSubmission.get).toHaveBeenCalledWith(submissionId);
    expect(data.entities.FormTemplate.get).toHaveBeenCalledWith(templateId);
    expect(result).toHaveProperty('template_id', 'test-template-id');
    expect(result).toHaveProperty('extraction_rules', ['rule1', 'rule2']);
    expect(result).toHaveProperty('field_mappings', { field1: 'mapping1' });
  });

  it('should throw error for invalid submission', async () => {
    data.entities.FormSubmission.get.mockResolvedValue(null);

    await expect(matchContractTemplate('invalid-submission', 'template')).rejects.toThrow('Submission invalid-submission not found');
  });

  it('should throw error for invalid template', async () => {
    const mockSubmission = { id: 'test-submission-id' };
    data.entities.FormSubmission.get.mockResolvedValue(mockSubmission);
    data.entities.FormTemplate.get.mockResolvedValue(null);

    await expect(matchContractTemplate('submission', 'invalid')).rejects.toThrow('Template invalid not found');
  });

  it('should throw error for inactive template', async () => {
    const mockSubmission = { id: 'test-submission-id' };
    const mockTemplate = {
      id: 'test-template-id',
      category: 'contract',
      is_active: false
    };

    data.entities.FormSubmission.get.mockResolvedValue(mockSubmission);
    data.entities.FormTemplate.get.mockResolvedValue(mockTemplate);

    await expect(matchContractTemplate('submission', 'template')).rejects.toThrow('Template template is not active');
  });

  it('should throw error for non-contract template', async () => {
    const mockSubmission = { id: 'test-submission-id' };
    const mockTemplate = {
      id: 'test-template-id',
      category: 'inspection',
      is_active: true
    };

    data.entities.FormSubmission.get.mockResolvedValue(mockSubmission);
    data.entities.FormTemplate.get.mockResolvedValue(mockTemplate);

    await expect(matchContractTemplate('submission', 'template')).rejects.toThrow('Template template is not appropriate for contract forms');
  });
});