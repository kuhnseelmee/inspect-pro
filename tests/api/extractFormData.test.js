// tests/api/extractFormData.test.js
import { vi, describe, it, expect, beforeEach } from 'vitest';

// Mock the utility functions
vi.mock('@/utils/documentExtractor', () => ({
  extractDocumentContent: vi.fn()
}));

vi.mock('@/utils/templateMatcher', () => ({
  matchContractTemplate: vi.fn()
}));

vi.mock('@/utils/fieldExtractor', () => ({
  extractContractFields: vi.fn()
}));

vi.mock('@/utils/dataValidator', () => ({
  validateContractData: vi.fn()
}));

vi.mock('@/utils/entityUpdater', () => ({
  updateContractEntities: vi.fn()
}));

// Mock supabase
vi.mock('@/lib/supabase', () => ({
  supabase: {
    from: vi.fn(() => ({
      update: vi.fn(() => ({
        eq: vi.fn(() => ({
          select: vi.fn(() => ({
            maybeSingle: vi.fn()
          }))
        }))
      }))
    }))
  }
}));

import { data } from '@/api/dataClient';
import { extractDocumentContent } from '@/utils/documentExtractor';
import { matchContractTemplate } from '@/utils/templateMatcher';
import { extractContractFields } from '@/utils/fieldExtractor';
import { validateContractData } from '@/utils/dataValidator';
import { updateContractEntities } from '@/utils/entityUpdater';
import { supabase } from '@/lib/supabase';

describe('extractFormData', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should process contract form submission end-to-end', async () => {
    const params = {
      submission_id: '550e8400-e29b-41d4-a716-446655440000',
      template_id: '550e8400-e29b-41d4-a716-446655440001',
      file_url: 'https://example.com/contract.pdf'
    };

    // Mock the utility functions
    extractDocumentContent.mockResolvedValue({ content: 'mock document content' });
    matchContractTemplate.mockResolvedValue({
      extraction_rules: ['rule1'],
      field_mappings: { field1: 'mapping1' }
    });
    extractContractFields.mockReturnValue({ field1: 'extracted value' });
    validateContractData.mockReturnValue({
      validated: { field1: 'validated value' },
      overall_confidence: 0.95,
      errors: []
    });
    updateContractEntities.mockResolvedValue({ contract_id: 'contract-123' });

    // Mock supabase update calls
    supabase.from.mockReturnValue({
      update: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({
            maybeSingle: vi.fn().mockResolvedValue({})
          })
        })
      })
    });

    const result = await data.functions.invoke('extractFormData', params);

    expect(result.data.success).toBe(true);
    expect(result.data).toHaveProperty('submission_id', params.submission_id);
    expect(result.data).toHaveProperty('extracted_data', { field1: 'validated value' });
    expect(result.data).toHaveProperty('confidence', 0.95);
    expect(result.data).toHaveProperty('contract_id', 'contract-123');
  });

  it('should handle missing required parameters', async () => {
    await expect(data.functions.invoke('extractFormData', {})).rejects.toThrow('Missing required fields: submission_id and template_id');
  });

  it('should update submission status during processing', async () => {
    const params = {
      submission_id: '550e8400-e29b-41d4-a716-446655440002',
      template_id: '550e8400-e29b-41d4-a716-446655440003',
      file_url: 'https://example.com/contract.pdf'
    };

    // Mock successful processing
    extractDocumentContent.mockResolvedValue({ content: 'mock content' });
    matchContractTemplate.mockResolvedValue({
      extraction_rules: [],
      field_mappings: {}
    });
    extractContractFields.mockReturnValue({});
    validateContractData.mockReturnValue({
      validated: {},
      overall_confidence: 0.8,
      errors: []
    });
    updateContractEntities.mockResolvedValue({ contract_id: null });

    const mockUpdate = vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          maybeSingle: vi.fn().mockResolvedValue({ extraction_status: 'completed' })
        })
      })
    });

    supabase.from.mockReturnValue({
      update: mockUpdate
    });

    await data.functions.invoke('extractFormData', params);

    // Verify submission status was updated
    expect(supabase.from).toHaveBeenCalledWith('form_submissions');
    expect(mockUpdate).toHaveBeenCalledWith({
      extraction_status: 'processing',
      processing_started_at: expect.any(String)
    });
  });
});