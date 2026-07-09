// tests/api/extractFormData.test.js
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { data } from '@/api/dataClient';

describe('extractFormData', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should throw FEATURE_NOT_IMPLEMENTED error with valid parameters', async () => {
    const params = {
      submission_id: '550e8400-e29b-41d4-a716-446655440000',
      template_id: '550e8400-e29b-41d4-a716-446655440001',
      file_url: 'https://example.com/contract.pdf'
    };

    await expect(data.functions.invoke('extractFormData', params))
      .rejects.toThrow('FEATURE_NOT_IMPLEMENTED: Enable VITE_USE_DSPY_SERVICE to use the DSPy extraction service.');
  });

  it('should validate required parameters before throwing not implemented error', async () => {
    // Missing submission_id
    await expect(data.functions.invoke('extractFormData', {
      template_id: 'test-id',
      file_url: 'https://example.com/test.pdf'
    })).rejects.toThrow('Missing required parameter: submission_id');

    // Missing template_id
    await expect(data.functions.invoke('extractFormData', {
      submission_id: 'test-id',
      file_url: 'https://example.com/test.pdf'
    })).rejects.toThrow('Missing required parameter: template_id');

    // Missing file_url
    await expect(data.functions.invoke('extractFormData', {
      submission_id: 'test-id',
      template_id: 'test-id'
    })).rejects.toThrow('Missing required parameter: file_url');
  });

});
