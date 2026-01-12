// src/utils/documentExtractor.js
import { extractContractFields } from './fieldExtractor';

/**
 * Extracts text content and metadata from a document URL.
 *
 * This function processes document files (PDF, DOCX, etc.) to extract readable text content
 * and associated metadata. Currently implements a mock version that returns placeholder data.
 * Future implementation will include actual PDF parsing and OCR capabilities.
 *
 * @param {string} documentUrl - The URL of the document file to process
 * @returns {Promise<Object>} Document extraction result
 * @returns {string} return.content - Extracted text content from the document
 * @returns {Object} return.metadata - Document metadata including page count and timestamps
 * @returns {number} return.metadata.pages - Number of pages in the document
 * @returns {string} return.metadata.extracted_at - ISO timestamp of when extraction occurred
 *
 * @throws {Error} When documentUrl is not a valid URL
 * @throws {Error} When document processing fails (network, file access, etc.)
 *
 * @example
 * ```javascript
 * const result = await extractDocumentContent('https://example.com/contract.pdf');
 * console.log('Pages:', result.metadata.pages);
 * console.log('Content:', result.content);
 * ```
 */
export const extractDocumentContent = async (documentUrl) => {
  // Basic URL validation
  try {
    new URL(documentUrl);
  } catch {
    throw new Error('Invalid URL provided');
  }

  // Mock content for testing - PDF text extraction to be implemented
  return {
    content: 'Mock extracted text content from document',
    metadata: {
      pages: 1,
      extracted_at: new Date().toISOString()
    }
  };
};

/**
 * Extracts structured fields from a document using extraction rules.
 *
 * This is a convenience function that combines document content extraction with
 * field extraction in a single call. It first extracts text from the document,
 * then applies the provided extraction rules to identify and extract specific fields.
 *
 * @param {string} documentUrl - The URL of the document file to process
 * @param {Array<Object>} extractionRules - Array of extraction rule objects defining field patterns
 * @param {string} extractionRules[].field_name - Name of the field to extract
 * @param {string} extractionRules[].pattern - Regex pattern to match the field value
 * @returns {Promise<Object>} Extracted field data with confidence scores
 *
 * @throws {Error} When documentUrl is invalid or document processing fails
 * @throws {Error} When extraction rules are malformed or processing fails
 *
 * @example
 * ```javascript
 * const rules = [
 *   { field_name: 'rent_amount', pattern: 'Rent:\\s*\\$([\\d,]+(?:\\.\\d+)?)' },
 *   { field_name: 'lease_term', pattern: 'Term:\\s*(\\d+)\\s*months' }
 * ];
 * const fields = await extractFieldsFromDocument('https://example.com/contract.pdf', rules);
 * console.log('Rent:', fields.rent_amount);
 * ```
 */
export const extractFieldsFromDocument = async (documentUrl, extractionRules) => {
  const { content } = await extractDocumentContent(documentUrl);
  return extractContractFields(content, extractionRules);
};