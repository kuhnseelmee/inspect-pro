# Contract Form Data Extraction

This document describes the contract form data extraction feature in Inspect Pro, which automatically extracts structured data from contract documents and populates the system with relevant entities.

## Overview

The contract extraction system processes uploaded contract documents (primarily tenancy agreements and lease forms) through a multi-step pipeline that extracts key information, validates the data, and creates or updates related entities in the database.

## Architecture

The extraction pipeline consists of the following components:

1. **Document Content Extraction** (`documentExtractor.js`)
   - Extracts text content from PDF documents
   - Handles various document formats and layouts

2. **Template Matching** (`templateMatcher.js`)
   - Matches documents against predefined extraction templates
   - Validates template compatibility and active status

3. **Field Extraction** (`fieldExtractor.js`)
   - Applies regex patterns to extract specific fields
   - Includes security validation to prevent regex-based attacks

4. **Data Validation** (`dataValidator.js`)
   - Validates extracted data against business rules
   - Performs type conversion and format normalization

5. **Entity Updates** (`entityUpdater.js`)
   - Creates contract records and links related entities
   - Updates form submission status

6. **Error Handling** (`errorHandler.js`)
   - Manages extraction failures and retry logic
   - Sends notifications for manual intervention

## API Usage

### Extract Contract Data

Extract structured data from a contract document:

```javascript
import { data } from '@/api/dataClient';

// Required parameters
const submissionId = 'form-submission-uuid';
const templateId = 'template-uuid';
const fileUrl = 'https://storage.example.com/contract.pdf';

try {
  const result = await data.functions.invoke('extractFormData', {
    submission_id: submissionId,
    template_id: templateId,
    file_url: fileUrl
  });

  if (result.data.success) {
    console.log('Extraction completed successfully');
    console.log('Contract ID:', result.data.contract_id);
    console.log('Confidence:', result.data.confidence);
  } else {
    console.log('Extraction needs review:', result.data.errors);
  }
} catch (error) {
  console.error('Extraction failed:', error.message);
}
```

### Response Format

```javascript
{
  "success": true,           // Boolean indicating overall success
  "submission_id": "uuid",   // Original form submission ID
  "extracted_data": {        // Structured extracted data
    "rent_amount": 2500,
    "rent_amount_confidence": 0.95,
    "lease_term_months": 12,
    "lease_term_months_confidence": 0.90
  },
  "confidence": 0.92,       // Overall extraction confidence (0-1)
  "errors": [],             // Array of validation errors
  "contract_id": "uuid"     // Created contract entity ID
}
```

## Template Configuration

Templates define the extraction rules and field mappings for different contract types:

```javascript
{
  "id": "template-uuid",
  "name": "Residential Tenancy Agreement",
  "category": "contract",
  "is_active": true,
  "extraction_rules": [
    {
      "field_name": "rent_amount",
      "pattern": "rent\\s+\\$([\\d,]+(?:\\.\\d+)?)",
      "description": "Extracts rent amount from contract text"
    },
    {
      "field_name": "lease_term_months",
      "pattern": "term\\s+of\\s+(\\d+)\\s+months?",
      "description": "Extracts lease term in months"
    }
  ],
  "field_mappings": {
    "rent_amount": { "type": "currency", "required": true },
    "lease_term_months": { "type": "number", "required": true }
  }
}
```

## Supported Field Types

### Currency Fields
- Automatic dollar sign detection
- Comma removal and decimal handling
- Example: "$2,500.00" → 2500.00

### Number Fields
- Integer and decimal support
- Comma-separated thousands
- Example: "12,000" → 12000

### Date Fields
- Multiple format recognition
- ISO date string output
- Example: "March 15, 2024" → "2024-03-15"

## Error Handling

The system includes comprehensive error handling:

- **Retry Logic**: Automatic retries for network timeouts and temporary failures
- **Validation Errors**: Detailed field-level validation messages
- **Manual Review**: Automatic flagging for human intervention when needed
- **Notifications**: Admin alerts for failed extractions

## Performance Considerations

- **Processing Time**: Target <30 seconds for typical contract documents
- **Security**: Regex pattern validation prevents ReDoS attacks
- **Memory Usage**: Streaming document processing for large files
- **Concurrency**: Support for multiple simultaneous extractions

## Integration Points

The extraction system integrates with:

- **Supabase Storage**: Document file storage and retrieval
- **Form Submissions**: Links extracted data to original submissions
- **Contracts**: Creates structured contract entities
- **Properties**: Links contracts to property records
- **Notifications**: Alerts administrators of issues

## Testing

Run the extraction tests:

```bash
npm test -- --testNamePattern="contract.*extraction"
```

## Monitoring

Monitor extraction performance through:

- Form submission status updates
- Confidence score tracking
- Error rate analytics
- Processing time metrics

## Future Enhancements

Planned improvements include:

- AI-powered OCR for scanned documents
- Machine learning confidence scoring
- Multi-language document support
- Advanced template auto-generation
- Batch processing capabilities</content>
<parameter name="filePath">README-contract-extraction.md