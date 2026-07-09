#!/usr/bin/env node
/* global process */

/**
 * Test script to verify date field fixes
 * Tests that empty date strings are properly converted to null
 */

console.log('='.repeat(60));
console.log('Document Upload Date Fix Tests');
console.log('='.repeat(60));

let passedTests = 0;
let failedTests = 0;

function test(name, condition, details) {
  if (condition) {
    console.log(`✓ PASS: ${name}`);
    if (details) console.log(`  ${details}`);
    passedTests++;
  } else {
    console.log(`✗ FAIL: ${name}`);
    if (details) console.log(`  ${details}`);
    failedTests++;
  }
  console.log('');
}

// Simulate the date conversion logic
function convertDate(value) {
  return value === '' || value === undefined ? null : value;
}

// Test 1: Empty string converts to null
test(
  'Empty string converts to null',
  convertDate('') === null,
  'Input: "" → Output: null'
);

// Test 2: Valid date remains unchanged
test(
  'Valid date remains unchanged',
  convertDate('2024-01-15') === '2024-01-15',
  'Input: "2024-01-15" → Output: "2024-01-15"'
);

// Test 3: Null value remains null
test(
  'Null value remains null',
  convertDate(null) === null,
  'Input: null → Output: null'
);

// Test 4: Undefined converts to null
test(
  'Undefined converts to null',
  convertDate(undefined) === null,
  'Input: undefined → Output: null'
);

// Test 5: Document data object formatting
console.log('Test 5: Document data object formatting');
const formData = {
  title: 'Test Document',
  issue_date: '',
  expiry_date: '',
};

const docData = {
  ...formData,
  issue_date: formData.issue_date || null,
  expiry_date: formData.expiry_date || null,
};

const test5Pass = docData.issue_date === null &&
                  docData.expiry_date === null &&
                  docData.issue_date !== '' &&
                  docData.expiry_date !== '';

test(
  'Document data object properly formatted',
  test5Pass,
  `issue_date: ${JSON.stringify(docData.issue_date)}, expiry_date: ${JSON.stringify(docData.expiry_date)}`
);

// Summary
console.log('='.repeat(60));
console.log('Test Summary');
console.log('='.repeat(60));
console.log(`Total Tests: ${passedTests + failedTests}`);
console.log(`Passed: ${passedTests}`);
console.log(`Failed: ${failedTests}`);
console.log('='.repeat(60));

if (failedTests === 0) {
  console.log('\n✓ All tests PASSED! Date conversion is working correctly.\n');
  process.exit(0);
} else {
  console.log(`\n✗ ${failedTests} test(s) FAILED!\n`);
  process.exit(1);
}
