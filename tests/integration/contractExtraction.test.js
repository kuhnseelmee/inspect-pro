// tests/integration/contractExtraction.test.js
import { describe, it, expect } from 'vitest';
import { data } from '@/api/dataClient';

describe('Contract Extraction Integration', () => {
  it('should throw FEATURE_NOT_IMPLEMENTED for extractFormData', async () => {
    const params = {
      submission_id: '550e8400-e29b-41d4-a716-446655440000',
      template_id: '550e8400-e29b-41d4-a716-446655440001',
      file_url: 'https://example.com/contract.pdf'
    };

    await expect(data.functions.invoke('extractFormData', params))
      .rejects.toThrow('FEATURE_NOT_IMPLEMENTED');
  });

  it('should validate submission_id parameter', async () => {
    const params = {
      template_id: '550e8400-e29b-41d4-a716-446655440001',
      file_url: 'https://example.com/contract.pdf'
    };

    await expect(data.functions.invoke('extractFormData', params))
      .rejects.toThrow('Missing required parameter: submission_id');
  });

  it('should validate template_id parameter', async () => {
    const params = {
      submission_id: '550e8400-e29b-41d4-a716-446655440000',
      file_url: 'https://example.com/contract.pdf'
    };

    await expect(data.functions.invoke('extractFormData', params))
      .rejects.toThrow('Missing required parameter: template_id');
  });

  it('should validate file_url parameter', async () => {
    const params = {
      submission_id: '550e8400-e29b-41d4-a716-446655440000',
      template_id: '550e8400-e29b-41d4-a716-446655440001'
    };

    await expect(data.functions.invoke('extractFormData', params))
      .rejects.toThrow('Missing required parameter: file_url');
  });

  it('should validate all parameters are provided', async () => {
    await expect(data.functions.invoke('extractFormData', {}))
      .rejects.toThrow('Missing required parameter');
  });
});
