/* global describe, it, expect */
// tests/utils/documentExtractor.test.js
import { extractDocumentContent, extractFieldsFromDocument } from '@/utils/documentExtractor';

describe('extractDocumentContent', () => {
  it('should extract text content from PDF document URL', async () => {
    const mockUrl = 'https://example.com/contract.pdf';
    const result = await extractDocumentContent(mockUrl);
    expect(result).toBeDefined();
    expect(typeof result.content).toBe('string');
    expect(result.content.length).toBeGreaterThan(0);
  });

  it('should handle invalid URLs gracefully', async () => {
    await expect(extractDocumentContent('invalid-url')).rejects.toThrow();
  });
});

describe('extractFieldsFromDocument', () => {
  it('should extract fields from document using extraction rules', async () => {
    const mockUrl = 'https://example.com/contract.pdf';
    const extractionRules = [
      { field_name: 'landlord_name', pattern: 'Landlord:\\s*([\\w\\s]+)' }
    ];

    const result = await extractFieldsFromDocument(mockUrl, extractionRules);
    expect(result).toBeDefined();
    expect(typeof result).toBe('object');
  });

  it('should return empty object when no fields match', async () => {
    const mockUrl = 'https://example.com/contract.pdf';
    const extractionRules = [
      { field_name: 'nonexistent_field', pattern: 'Pattern:\\s*that\\s*wont\\s*match' }
    ];

    const result = await extractFieldsFromDocument(mockUrl, extractionRules);
    expect(result).toEqual({});
  });

  it('should handle invalid extraction rules gracefully', async () => {
    const mockUrl = 'https://example.com/contract.pdf';
    const extractionRules = 'invalid-rules'; // Should be an array

    await expect(extractFieldsFromDocument(mockUrl, extractionRules)).rejects.toThrow();
  });
});
