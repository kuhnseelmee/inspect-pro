#!/usr/bin/env node
/* global process */

/**
 * Test script for AI services integration
 *
 * This script tests the DSPy service and RAG proxy integration
 * to ensure document classification and ingestion work correctly.
 */

const DSPY_URL = 'http://localhost:8000';
const RAG_URL = 'http://localhost:8001';

async function testService(name, url, path = '/health') {
  try {
    const response = await fetch(`${url}${path}`);
    const data = await response.json();
    console.log(`✓ ${name} is healthy:`, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error(`✗ ${name} failed:`, error.message);
    return false;
  }
}

async function testDocumentClassification() {
  console.log('\n--- Testing Document Classification ---');

  const sampleDocument = `
    RESIDENTIAL LEASE AGREEMENT

    This Lease Agreement ("Agreement") is entered into on January 15, 2024,
    between John Smith ("Landlord") and Jane Doe ("Tenant").

    PROPERTY: 123 Main Street, Apartment 4B, Springfield, IL 62701

    TERM: The lease term shall be for twelve (12) months, commencing on
    February 1, 2024 and ending on January 31, 2025.

    RENT: The monthly rent shall be $1,200.00, payable on the first day of
    each month.

    SECURITY DEPOSIT: Tenant agrees to pay a security deposit of $1,200.00.
  `;

  try {
    const response = await fetch(`${DSPY_URL}/api/classify-document`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        document_text: sampleDocument,
        available_document_types: [
          'contract', 'lease', 'inspection_report',
          'certification', 'insurance', 'other'
        ],
        enhanced: true
      })
    });

    const result = await response.json();

    console.log('\nClassification Result:');
    console.log('  Document Type:', result.document_type);
    console.log('  Confidence:', result.confidence);
    console.log('  Reasoning:', result.reasoning);

    if (result.alternatives) {
      console.log('  Alternatives:', result.alternatives.length, 'found');
    }

    if (result.structural_indicators) {
      console.log('  Structural Indicators:', Object.keys(result.structural_indicators).length, 'indicators');
    }

    console.log('  Processing Time:', result.processing_time_ms, 'ms');

    if (result.document_type === 'lease' && result.confidence > 0.7) {
      console.log('\n✓ Classification test PASSED');
      return true;
    } else {
      console.log('\n✗ Classification test FAILED: Expected "lease" with confidence > 0.7');
      return false;
    }
  } catch (error) {
    console.error('✗ Classification test failed:', error.message);
    return false;
  }
}

async function testRAGHealth() {
  console.log('\n--- Testing RAG Proxy ---');

  try {
    const response = await fetch(`${RAG_URL}/health`);
    const data = await response.json();

    console.log('RAG Proxy Status:');
    console.log('  Status:', data.status);
    console.log('  Parser:', data.parser);
    console.log('  Storage Root:', data.storage_root);
    console.log('  Output Root:', data.output_root);

    if (data.status === 'ok') {
      console.log('\n✓ RAG Proxy test PASSED');
      return true;
    } else {
      console.log('\n✗ RAG Proxy test FAILED');
      return false;
    }
  } catch (error) {
    console.error('✗ RAG Proxy test failed:', error.message);
    return false;
  }
}

async function runTests() {
  console.log('='.repeat(60));
  console.log('AI Services Integration Test Suite');
  console.log('='.repeat(60));

  const results = {
    dspyHealth: false,
    ragHealth: false,
    classification: false
  };

  // Test 1: DSPy Service Health
  console.log('\n--- Testing DSPy Service Health ---');
  results.dspyHealth = await testService('DSPy Service', DSPY_URL);

  // Test 2: RAG Proxy Health
  console.log('\n--- Testing RAG Proxy Health ---');
  results.ragHealth = await testService('RAG Proxy', RAG_URL);

  // Test 3: Document Classification (only if DSPy is healthy)
  if (results.dspyHealth) {
    results.classification = await testDocumentClassification();
  } else {
    console.log('\n⊘ Skipping classification test (DSPy service not healthy)');
  }

  // Test 4: RAG Detailed Test (only if RAG is healthy)
  if (results.ragHealth) {
    await testRAGHealth();
  }

  // Summary
  console.log('\n' + '='.repeat(60));
  console.log('Test Results Summary');
  console.log('='.repeat(60));
  console.log('DSPy Service Health:        ', results.dspyHealth ? '✓ PASS' : '✗ FAIL');
  console.log('RAG Proxy Health:           ', results.ragHealth ? '✓ PASS' : '✗ FAIL');
  console.log('Document Classification:    ', results.classification ? '✓ PASS' : '✗ FAIL');
  console.log('='.repeat(60));

  const allPassed = Object.values(results).every(r => r);

  if (allPassed) {
    console.log('\n🎉 All tests PASSED! AI services are properly configured.');
    process.exit(0);
  } else {
    console.log('\n⚠️  Some tests FAILED. Check the logs above for details.');
    process.exit(1);
  }
}

// Run tests
runTests().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
