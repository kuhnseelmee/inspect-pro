#!/usr/bin/env node

/**
 * Test script to validate document data structure
 * Helps identify circular references or serialization issues
 */

console.log('='.repeat(60));
console.log('Document Data Structure Test');
console.log('='.repeat(60));

// Simulate the document data creation
function createDocumentData(formData, selectedFile, user, enableAIExtraction) {
  const file_url = 'https://example.com/file.pdf';

  const docData = {
    title: String(formData.title),
    description: formData.description ? String(formData.description) : null,
    document_type: String(formData.document_type),
    related_entity_type: formData.related_entity_type === 'none' ? null : String(formData.related_entity_type),
    related_entity_id: formData.related_entity_type === 'none' ? null : String(formData.related_entity_id),
    issue_date: formData.issue_date || null,
    expiry_date: formData.expiry_date || null,
    access_level: String(formData.access_level),
    tags: Array.isArray(formData.tags) ? formData.tags.map(t => String(t)) : [],
    file_url: String(file_url),
    file_name: String(selectedFile.name),
    file_size: Number(selectedFile.size),
    file_type: String(selectedFile.type),
    uploaded_by: String(user.email || user.id || 'unknown'),
    uploaded_at: new Date().toISOString(),
    ai_enabled: Boolean(enableAIExtraction)
  };

  if (enableAIExtraction) {
    docData.ai_analysis = {
      status: 'pending',
      started_at: new Date().toISOString()
    };
  }

  return docData;
}

// Test Case 1: Normal document with all fields
console.log('\nTest 1: Normal document with all fields');
try {
  const formData1 = {
    title: 'Test Document',
    description: 'Test description',
    document_type: 'contract',
    related_entity_type: 'Property',
    related_entity_id: '123-456',
    issue_date: '2024-01-15',
    expiry_date: '2024-12-31',
    access_level: 'admin_only',
    tags: ['legal', 'contract', 'important']
  };

  const selectedFile1 = {
    name: 'contract.pdf',
    size: 1024000,
    type: 'application/pdf'
  };

  const user1 = {
    email: 'test@example.com',
    id: 'user-123'
  };

  const docData1 = createDocumentData(formData1, selectedFile1, user1, true);
  const serialized1 = JSON.stringify(docData1, null, 2);
  console.log('✓ PASS: Document data is serializable');
  console.log('Data size:', serialized1.length, 'bytes');
} catch (error) {
  console.log('✗ FAIL:', error.message);
}

// Test Case 2: Document with empty optional fields
console.log('\nTest 2: Document with empty optional fields');
try {
  const formData2 = {
    title: 'Minimal Document',
    description: '',
    document_type: 'other',
    related_entity_type: 'none',
    related_entity_id: '',
    issue_date: null,
    expiry_date: null,
    access_level: 'admin_only',
    tags: []
  };

  const selectedFile2 = {
    name: 'document.pdf',
    size: 500,
    type: 'application/pdf'
  };

  const user2 = {
    email: 'user@example.com',
    id: 'user-456'
  };

  const docData2 = createDocumentData(formData2, selectedFile2, user2, false);
  const serialized2 = JSON.stringify(docData2, null, 2);
  console.log('✓ PASS: Minimal document data is serializable');
  console.log('Data size:', serialized2.length, 'bytes');
} catch (error) {
  console.log('✗ FAIL:', error.message);
}

// Test Case 3: Check for potential circular reference scenarios
console.log('\nTest 3: Checking for circular reference vulnerabilities');
try {
  // Simulate a problematic scenario where tags might contain objects
  const formData3 = {
    title: 'Test',
    description: 'Test',
    document_type: 'other',
    related_entity_type: 'none',
    related_entity_id: '',
    issue_date: null,
    expiry_date: null,
    access_level: 'admin_only',
    tags: [{ name: 'tag1' }, { name: 'tag2' }] // Objects instead of strings
  };

  const selectedFile3 = {
    name: 'test.pdf',
    size: 100,
    type: 'application/pdf'
  };

  const user3 = {
    email: 'test@example.com',
    id: 'user-789'
  };

  const docData3 = createDocumentData(formData3, selectedFile3, user3, false);
  const serialized3 = JSON.stringify(docData3, null, 2);

  // Check if tags were properly converted to strings
  const tagsAreStrings = docData3.tags.every(tag => typeof tag === 'string');

  if (tagsAreStrings) {
    console.log('✓ PASS: Tag objects properly converted to strings');
  } else {
    console.log('✗ WARNING: Tags might still contain objects');
  }
} catch (error) {
  console.log('✗ FAIL:', error.message);
}

// Test Case 4: Very large document data
console.log('\nTest 4: Large document with many tags');
try {
  const formData4 = {
    title: 'Large Document',
    description: 'A'.repeat(1000),
    document_type: 'policy',
    related_entity_type: 'Property',
    related_entity_id: 'prop-123',
    issue_date: '2024-01-01',
    expiry_date: '2025-01-01',
    access_level: 'admin_only',
    tags: Array.from({ length: 50 }, (_, i) => `tag-${i}`)
  };

  const selectedFile4 = {
    name: 'large-policy.pdf',
    size: 5000000,
    type: 'application/pdf'
  };

  const user4 = {
    email: 'admin@example.com',
    id: 'user-admin'
  };

  const docData4 = createDocumentData(formData4, selectedFile4, user4, true);
  const serialized4 = JSON.stringify(docData4);
  console.log('✓ PASS: Large document data is serializable');
  console.log('Data size:', serialized4.length, 'bytes');
  console.log('Tags count:', docData4.tags.length);
} catch (error) {
  console.log('✗ FAIL:', error.message);
}

console.log('\n' + '='.repeat(60));
console.log('All tests completed!');
console.log('='.repeat(60));
console.log('\nIf all tests pass, the document data structure is valid.');
console.log('Stack depth errors are likely caused by:');
console.log('1. Circular references in user object');
console.log('2. Supabase client configuration issues');
console.log('3. React state update loops');
console.log('\nCheck browser console for more detailed error information.');
console.log('='.repeat(60));
