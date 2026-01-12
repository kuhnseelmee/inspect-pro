# Fix Spec Issues - Add JSDoc and Quality Verification Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add comprehensive JSDoc documentation to all extraction pipeline functions and execute quality verification as specified in the spec reviewer feedback.

**Architecture:** This plan addresses the spec reviewer's findings by systematically adding JSDoc comments to all extraction pipeline utility functions, running the required quality checks (lint and test), and committing the changes. The extraction pipeline spans 7 utility files and 6 data client functions, requiring complete documentation coverage.

**Tech Stack:** JavaScript ES6+, JSDoc for documentation, ESLint for linting, npm scripts for testing and building.

## Task 1: Add JSDoc to documentExtractor.js functions

**Files:**
- Modify: `src/utils/documentExtractor.js`

**Step 1: Add JSDoc to extractDocumentContent**

Add comprehensive JSDoc comment above the `extractDocumentContent` function with:
- Function description
- Parameter types and descriptions
- Return type and structure
- Error conditions

**Step 2: Add JSDoc to extractFieldsFromDocument**

Add comprehensive JSDoc comment above the `extractFieldsFromDocument` function with:
- Function description
- Parameter types and descriptions
- Return type and structure
- Error conditions

**Step 3: Commit documentExtractor documentation**

```bash
git add src/utils/documentExtractor.js
git commit -m "docs: Add JSDoc documentation to documentExtractor.js functions"
```

## Task 2: Add JSDoc to templateMatcher.js functions

**Files:**
- Modify: `src/utils/templateMatcher.js`

**Step 1: Add JSDoc to matchContractTemplate**

Add comprehensive JSDoc comment above the `matchContractTemplate` function with:
- Function description
- Parameter types and descriptions
- Return type and structure
- Error conditions and thrown exceptions

**Step 2: Commit templateMatcher documentation**

```bash
git add src/utils/templateMatcher.js
git commit -m "docs: Add JSDoc documentation to templateMatcher.js functions"
```

## Task 3: Add JSDoc to fieldExtractor.js functions

**Files:**
- Modify: `src/utils/fieldExtractor.js`

**Step 1: Add JSDoc to extractContractFields**

Add comprehensive JSDoc comment above the `extractContractFields` function with:
- Function description
- Parameter types and descriptions
- Return type and structure
- Error conditions and security considerations

**Step 2: Commit fieldExtractor documentation**

```bash
git add src/utils/fieldExtractor.js
git commit -m "docs: Add JSDoc documentation to fieldExtractor.js functions"
```

## Task 4: Add JSDoc to dataValidator.js functions

**Files:**
- Modify: `src/utils/dataValidator.js`

**Step 1: Add JSDoc to validateContractData**

Add comprehensive JSDoc comment above the `validateContractData` function with:
- Function description
- Parameter types and descriptions
- Return type and structure
- Validation rules documentation

**Step 2: Commit dataValidator documentation**

```bash
git add src/utils/dataValidator.js
git commit -m "docs: Add JSDoc documentation to dataValidator.js functions"
```

## Task 5: Add JSDoc to entityUpdater.js functions

**Files:**
- Modify: `src/utils/entityUpdater.js`

**Step 1: Add JSDoc to updateContractEntities**

Add comprehensive JSDoc comment above the `updateContractEntities` function with:
- Function description
- Parameter types and descriptions
- Return type and structure
- Error conditions and database operations

**Step 2: Commit entityUpdater documentation**

```bash
git add src/utils/entityUpdater.js
git commit -m "docs: Add JSDoc documentation to entityUpdater.js functions"
```

## Task 6: Add JSDoc to errorHandler.js functions

**Files:**
- Modify: `src/utils/errorHandler.js`

**Step 1: Add JSDoc to handleExtractionError**

Add comprehensive JSDoc comment above the `handleExtractionError` function with:
- Function description
- Parameter types and descriptions
- Return type and structure
- Error categorization logic

**Step 2: Commit errorHandler documentation**

```bash
git add src/utils/errorHandler.js
git commit -m "docs: Add JSDoc documentation to errorHandler.js functions"
```

## Task 7: Add JSDoc to dataClient.js extraction functions

**Files:**
- Modify: `src/api/dataClient.js`

**Step 1: Add JSDoc to extractForm18a**

Add comprehensive JSDoc comment above the `extractForm18a` function.

**Step 2: Add JSDoc to extractFormData**

Add comprehensive JSDoc comment above the `extractFormData` function (main orchestrator).

**Step 3: Add JSDoc to extractEntities**

Add comprehensive JSDoc comment above the `extractEntities` function.

**Step 4: Add JSDoc to linkExtractedEntities**

Add comprehensive JSDoc comment above the `linkExtractedEntities` function.

**Step 5: Add JSDoc to extractParticipantProfile**

Add comprehensive JSDoc comment above the `extractParticipantProfile` function.

**Step 6: Add JSDoc to extractWelcomePack**

Add comprehensive JSDoc comment above the `extractWelcomePack` function.

**Step 7: Commit dataClient extraction documentation**

```bash
git add src/api/dataClient.js
git commit -m "docs: Add JSDoc documentation to dataClient.js extraction functions"
```

## Task 8: Run ESLint quality check

**Files:**
- Verify: All modified files pass linting

**Step 1: Run npm run lint**

Execute the lint command to check all JavaScript files.

```bash
npm run lint
```

**Step 2: Document lint results**

Record any linting errors or warnings found and whether they were resolved.

## Task 9: Run test suite (document results)

**Files:**
- Verify: Test infrastructure status

**Step 1: Run npm test**

Execute the test command to check for any existing tests.

```bash
npm test
```

**Step 2: Document test results**

Record test execution results, including any failures or the fact that no tests exist.

## Task 10: Run performance tests (if available)

**Files:**
- Verify: Performance test status

**Step 1: Run npm run test:performance**

Execute performance tests if the script exists.

```bash
npm run test:performance
```

**Step 2: Document performance test results**

Record performance test execution results or note if the script doesn't exist.

## Task 11: Final commit of all changes

**Files:**
- README-contract-extraction.md (if exists)
- All modified source files

**Step 1: Stage all changes**

```bash
git add README-contract-extraction.md src/utils/*.js src/api/dataClient.js
```

**Step 2: Commit with comprehensive message**

```bash
git commit -m "docs: Add comprehensive JSDoc documentation to extraction pipeline functions

- Added complete JSDoc comments to all utility functions in:
  - documentExtractor.js (extractDocumentContent, extractFieldsFromDocument)
  - templateMatcher.js (matchContractTemplate)
  - fieldExtractor.js (extractContractFields)
  - dataValidator.js (validateContractData)
  - entityUpdater.js (updateContractEntities)
  - errorHandler.js (handleExtractionError)

- Added JSDoc to extraction functions in dataClient.js:
  - extractForm18a, extractFormData, extractEntities
  - linkExtractedEntities, extractParticipantProfile, extractWelcomePack

- Executed quality verification:
  - npm run lint: [results]
  - npm test: [results]
  - npm run test:performance: [results]

Addresses spec reviewer feedback for comprehensive documentation and quality checks."
```

**Step 3: Verify commit success**

```bash
git status
```

Confirm all changes are committed successfully.</content>
<parameter name="filePath">docs/plans/2025-01-12-fix-spec-issues-jsdoc-verification.md