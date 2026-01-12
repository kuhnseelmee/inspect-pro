// tests/integration/contractExtraction.test.js
import { data } from '@/api/dataClient';
import { createTestClient, generateTestUUID } from '../utils/testHelpers';

describe('Contract Extraction Integration', () => {
  let testClient;
  let createdTemplates = [];
  let createdSubmissions = [];
  let createdContracts = [];

  beforeAll(() => {
    // Use service role client for tests to bypass RLS
    testClient = createTestClient();
  });

  afterEach(async () => {
    // Clean up created entities in reverse order to avoid foreign key constraints
    for (const contractId of createdContracts) {
      try {
        await testClient.from('contracts').delete().eq('id', contractId);
      } catch (error) {
        console.warn(`Failed to delete contract ${contractId}:`, error.message);
      }
    }
    for (const submissionId of createdSubmissions) {
      try {
        await testClient.from('form_submissions').delete().eq('id', submissionId);
      } catch (error) {
        console.warn(`Failed to delete submission ${submissionId}:`, error.message);
      }
    }
    for (const templateId of createdTemplates) {
      try {
        await testClient.from('form_templates').delete().eq('id', templateId);
      } catch (error) {
        console.warn(`Failed to delete template ${templateId}:`, error.message);
      }
    }
    // Reset arrays
    createdTemplates = [];
    createdSubmissions = [];
    createdContracts = [];
  });

  it('should process complete contract form submission', async () => {
    // Create test template
    const template = await data.entities.FormTemplate.create({
      name: 'Test Contract Template',
      template_type: 'contract',
      extraction_rules: [
        { field_name: 'landlord_name', pattern: 'Landlord:\\s*([\\w\\s]+)' },
        { field_name: 'rent_amount', pattern: 'Rent:\\s*\\$([\\d]+)' }
      ],
      field_mappings: {
        landlord_name: { type: 'string', required: true },
        rent_amount: { type: 'currency', required: true }
      }
    });
    createdTemplates.push(template.id);

    // Create test submission
    const submission = await data.entities.FormSubmission.create({
      template_id: template.id,
      status: 'submitted',
      file_url: 'https://example.com/test-contract.pdf'
    });
    createdSubmissions.push(submission.id);

    // Process extraction
    const startTime = Date.now();
    const result = await data.functions.invoke('extractFormData', {
      submission_id: submission.id,
      template_id: template.id,
      file_url: 'https://example.com/test-contract.pdf'
    });
    const duration = Date.now() - startTime;

    // Verify results
    expect(result.data.success).toBe(true);
    expect(result.data.contract_id).toBeDefined();
    expect(duration).toBeLessThan(30000); // Under 30 seconds

    // Verify contract was created
    const contract = await data.entities.Contract.get(result.data.contract_id);
    expect(contract).toBeDefined();
    expect(contract.extraction_status).toBe('completed');

    if (result.data.contract_id) {
      createdContracts.push(result.data.contract_id);
    }
  });

  it('should handle invalid template ID', async () => {
    const invalidTemplateId = 'non-existent-template-id';
    const submission = await data.entities.FormSubmission.create({
      template_id: invalidTemplateId,
      status: 'submitted',
      file_url: 'https://example.com/test-contract.pdf'
    });
    createdSubmissions.push(submission.id);

    await expect(data.functions.invoke('extractFormData', {
      submission_id: submission.id,
      template_id: invalidTemplateId,
      file_url: 'https://example.com/test-contract.pdf'
    })).rejects.toThrow();
  });

  it('should handle document access errors', async () => {
    const template = await data.entities.FormTemplate.create({
      name: 'Test Template for Error',
      template_type: 'contract',
      extraction_rules: [{ field_name: 'test', pattern: 'Test:\\s*(.+)' }],
      field_mappings: { test: { type: 'string', required: false } }
    });
    createdTemplates.push(template.id);

    const submission = await data.entities.FormSubmission.create({
      template_id: template.id,
      status: 'submitted',
      file_url: 'https://invalid-url-that-does-not-exist.com/test.pdf'
    });
    createdSubmissions.push(submission.id);

    await expect(data.functions.invoke('extractFormData', {
      submission_id: submission.id,
      template_id: template.id,
      file_url: 'https://invalid-url-that-does-not-exist.com/test.pdf'
    })).rejects.toThrow();
  });

  it('should handle missing required parameters', async () => {
    await expect(data.functions.invoke('extractFormData', {})).rejects.toThrow('Missing required fields: submission_id and template_id');
  });

  it('should handle concurrent extractions', async () => {
    const testData = [];

    // Create multiple test submissions
    const promises = Array(5).fill().map(async (_, index) => {
      const template = await data.entities.FormTemplate.create({
        name: `Concurrent Test Template ${index}`,
        template_type: 'contract',
        extraction_rules: [{ field_name: 'test_field', pattern: 'Test:\\s*(.+)' }],
        field_mappings: { test_field: { type: 'string', required: false } }
      });
      createdTemplates.push(template.id);

      const submission = await data.entities.FormSubmission.create({
        template_id: template.id,
        status: 'submitted',
        file_url: 'https://example.com/test.pdf'
      });
      createdSubmissions.push(submission.id);

      testData.push({ templateId: template.id, submissionId: submission.id });

      return data.functions.invoke('extractFormData', {
        submission_id: submission.id,
        template_id: template.id,
        file_url: 'https://example.com/test.pdf'
      });
    });

    const results = await Promise.all(promises);

    // Verify all extractions succeeded
    results.forEach((result, index) => {
      expect(result.data.success).toBe(true);
      expect(result.data.contract_id).toBeDefined();
      if (result.data.contract_id) {
        createdContracts.push(result.data.contract_id);
      }
    });

    // Verify data consistency - all contracts should be created successfully
    const contractPromises = results.map(result =>
      result.data.contract_id ? data.entities.Contract.get(result.data.contract_id) : null
    ).filter(Boolean);

    const contracts = await Promise.all(contractPromises);
    contracts.forEach((contract, index) => {
      expect(contract).toBeDefined();
      expect(contract.extraction_status).toBe('completed');
      expect(contract.form_submission_id).toBe(testData[index].submissionId);
    });

    // Verify no race conditions - all contracts have unique IDs
    const contractIds = results.map(r => r.data.contract_id).filter(Boolean);
    const uniqueIds = new Set(contractIds);
    expect(uniqueIds.size).toBe(contractIds.length);
  });
});