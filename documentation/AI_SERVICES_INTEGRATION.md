# AI Services Integration Guide

This guide explains how the Inspect Pro document management system integrates with AI services for intelligent document processing.

## Overview

Inspect Pro uses two AI services for document processing:

1. **DSPy Service** (Port 8000) - Document classification and extraction
2. **RAG Proxy** (Port 8001) - Document ingestion and semantic search

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     Inspect Pro Frontend                         │
│                    (React + Vite)                                │
└───────────┬─────────────────────────────────────────────────────┘
            │
            ├─────────────────┬──────────────────┐
            │                 │                  │
            ▼                 ▼                  ▼
┌───────────────────┐  ┌──────────────┐  ┌──────────────┐
│   Supabase        │  │ DSPy Service │  │  RAG Proxy   │
│   (Database +     │  │   (Port      │  │  (Port       │
│   Storage)        │  │    8000)     │  │   8001)      │
└───────────────────┘  └──────────────┘  └──────────────┘
                              │                  │
                              └────────┬─────────┘
                                       │
                              ┌────────▼─────────┐
                              │  OpenAI API      │
                              │  (GPT-4o-mini)   │
                              └──────────────────┘
```

## Service Configuration

### Environment Variables

Located in `.env`:

```bash
# Supabase
VITE_SUPABASE_URL=http://127.0.0.1:55421
VITE_SUPABASE_ANON_KEY=sb_publishable_...
VITE_SUPABASE_STORAGE_BUCKET=Documents

# AI Services
VITE_USE_DSPY_SERVICE=true
VITE_DSPY_SERVICE_URL=http://127.0.0.1:8000
VITE_RAG_PROXY_URL=http://127.0.0.1:8001
VITE_RAG_GLOBAL_INDEX_ID=global

# OpenAI (required for both services)
OPENAI_API_KEY=sk-proj-...
```

### Starting Services

```bash
# Terminal 1: Start RAG Proxy
cd rag-proxy
source .venv/bin/activate
uvicorn app:app --reload --port 8001

# Terminal 2: Start DSPy Service
cd dspy-service
source venv/bin/activate
uvicorn api.main:app --reload --port 8000

# Terminal 3: Start Frontend
npm run dev
```

## Available AI Functions

All functions are accessible via `dataClient.functions.invoke()`.

### Document Classification

**Function:** `documentIntelligence` or `analyzeDocument`

```javascript
// Basic classification
const result = await dataClient.functions.invoke('analyzeDocument', {
  document_id: 'uuid-here',
  enhanced: true
});

// Result includes:
{
  document_type: 'contract',
  confidence: 0.95,
  reasoning: 'Document contains lease-specific terms...',
  alternatives: [...],
  structural_indicators: {...}
}
```

**Supported Document Types:**
- contract
- lease
- inspection_report
- certification
- insurance
- identification
- license
- policy
- compliance
- welcome_pack
- service_agreement
- other

### Contract Analysis

**Function:** `analyzeContract`

```javascript
const result = await dataClient.functions.invoke('analyzeContract', {
  document_id: 'uuid-here'
});
```

Performs specialized analysis for contracts including:
- Party identification
- Terms and obligations
- Key dates
- Financial amounts

### Tag Suggestions

**Function:** `suggestDocumentTags`

```javascript
const result = await dataClient.functions.invoke('suggestDocumentTags', {
  document_type: 'lease',
  title: 'Residential Lease Agreement',
  description: 'Lease for property at 123 Main St'
});

// Result:
{
  suggested_tags: ['lease', 'rental', 'tenancy', 'residential'],
  confidence: 0.8,
  source: 'rule-based'
}
```

### Batch Reprocessing

**Function:** `reprocessExistingDocuments`

```javascript
const result = await dataClient.functions.invoke('reprocessExistingDocuments', {
  document_ids: ['uuid1', 'uuid2', 'uuid3'],
  analysis_type: 'classification',
  force: false
});

// Result:
{
  total: 3,
  successful: 3,
  failed: 0,
  errors: []
}
```

### RAG Document Ingestion

**Function:** `ragIngestDocument`

```javascript
const result = await dataClient.functions.invoke('ragIngestDocument', {
  document_id: 'uuid-here',
  file_url: 'https://storage.example.com/doc.pdf',
  file_name: 'Contract.pdf',
  document_meta: {
    title: 'Service Contract',
    type: 'contract',
    date: '2024-01-15'
  },
  force: false  // Set to true to re-ingest
});
```

### RAG Semantic Search

**Function:** `invokeRAG` with action='search'

```javascript
const result = await dataClient.functions.invoke('invokeRAG', {
  action: 'search',
  query: 'What are the maintenance requirements?',
  options: {
    mode: 'hybrid',  // 'hybrid', 'semantic', or 'keyword'
    top_k: 5
  }
});
```

### RAG Document Q&A

**Function:** `invokeRAG` with action='qna'

```javascript
const result = await dataClient.functions.invoke('invokeRAG', {
  action: 'qna',
  document_id: 'uuid-here',
  query: 'What is the lease duration?',
  options: {
    mode: 'hybrid'
  }
});
```

## Document Upload Flow

When a user uploads a document with AI processing enabled:

1. **File Upload to Supabase Storage**
   ```javascript
   const fileUrl = await dataClient.integrations.Core.UploadFile(file);
   ```

2. **Create Document Record**
   ```javascript
   const doc = await dataClient.entities.Document.create({
     title,
     file_url: fileUrl,
     document_type,
     ai_enabled: true,
     ai_analysis: { status: 'pending' }
   });
   ```

3. **AI Classification (DSPy Service)**
   ```javascript
   await dataClient.functions.invoke('analyzeDocument', {
     document_id: doc.id,
     enhanced: true
   });
   // Updates document with classification results
   ```

4. **RAG Ingestion**
   ```javascript
   await dataClient.functions.invoke('ragIngestDocument', {
     document_id: doc.id,
     file_url: fileUrl,
     file_name: file.name,
     document_meta: {
       title: doc.title,
       type: doc.document_type
     }
   });
   // Indexes document for semantic search
   ```

## DSPy Service API

### Endpoints

#### GET /health
Health check endpoint.

```bash
curl http://localhost:8000/health
```

Response:
```json
{
  "status": "healthy",
  "service": "inspect-pro-dspy-service",
  "version": "1.0.0",
  "llm_provider": "openai",
  "llm_model": "gpt-4o-mini"
}
```

#### POST /api/classify-document
Classify a document.

```bash
curl -X POST http://localhost:8000/api/classify-document \
  -H "Content-Type: application/json" \
  -d '{
    "document_text": "RESIDENTIAL LEASE AGREEMENT...",
    "available_document_types": ["contract", "lease", "other"],
    "enhanced": true
  }'
```

Response:
```json
{
  "document_type": "lease",
  "confidence": 0.95,
  "reasoning": "Document contains lease-specific terms...",
  "alternatives": [
    {
      "document_type": "contract",
      "confidence": 0.6,
      "reason": "Found 2 matching keywords"
    }
  ],
  "structural_indicators": {
    "has_signature_line": true,
    "has_date_field": true,
    "has_parties_section": true,
    "has_amounts": true
  },
  "processing_time_ms": 1234.5
}
```

## RAG Proxy API

### Endpoints

#### GET /health
Health check endpoint.

```bash
curl http://localhost:8001/health
```

#### POST /ingest
Ingest a document for semantic search.

```bash
curl -X POST http://localhost:8001/ingest \
  -H "Content-Type: application/json" \
  -d '{
    "document_id": "uuid-here",
    "file_url": "https://storage.example.com/doc.pdf",
    "file_name": "Contract.pdf",
    "document_meta": {
      "title": "Service Contract",
      "type": "contract"
    },
    "force": false
  }'
```

#### POST /query
Query documents with semantic search.

```bash
curl -X POST http://localhost:8001/query \
  -H "Content-Type: application/json" \
  -d '{
    "document_id": "uuid-here",
    "query": "What are the payment terms?",
    "mode": "hybrid",
    "options": {
      "top_k": 5
    }
  }'
```

## Database Schema

### documents table

Key columns related to AI processing:

```sql
CREATE TABLE documents (
  id UUID PRIMARY KEY,
  org_id UUID REFERENCES organizations(id),

  -- File metadata
  file_url TEXT NOT NULL,
  file_name TEXT,
  file_type TEXT,

  -- Classification
  document_type TEXT DEFAULT 'other',

  -- AI processing
  ai_enabled BOOLEAN DEFAULT false,
  ai_analysis JSONB DEFAULT '{
    "status": "pending",
    "extraction_status": null,
    "rag_status": null,
    "suggested_category": null,
    "category_confidence": null,
    "reasoning": null,
    "alternatives": [],
    "structural_indicators": {},
    "contract_analysis": {},
    "last_analyzed_at": null
  }'::jsonb,

  -- Metadata
  tags TEXT[],
  uploaded_at TIMESTAMP DEFAULT NOW()
);
```

## UI Components

### Document Upload with AI

The `DocumentUploadDialog` component includes AI processing options:

```jsx
<Checkbox
  id="ai-extraction"
  checked={formData.extractData}
  onCheckedChange={(checked) =>
    setFormData(prev => ({ ...prev, extractData: checked }))
  }
/>
<Label htmlFor="ai-extraction">
  Extract data with AI (classification + key info + tags)
</Label>
```

### AI Document Analysis Display

The `AIDocumentAnalysis` component shows classification results:

```jsx
<AIDocumentAnalysis
  analysis={document.ai_analysis}
  onUpdateDocument={handleUpdate}
/>
```

### Batch Reprocessing

The `ReprocessDocumentsDialog` allows batch analysis:

```jsx
<ReprocessDocumentsDialog
  selectedDocuments={selectedDocs}
  onComplete={refreshDocuments}
/>
```

## Best Practices

### 1. Enable AI Processing Selectively

Not all documents need AI processing. Enable it for:
- Legal documents (contracts, leases)
- Compliance documents
- Complex forms requiring extraction

### 2. Use Enhanced Classification for Important Documents

```javascript
await dataClient.functions.invoke('analyzeDocument', {
  document_id: doc.id,
  enhanced: true  // Provides alternatives and structural analysis
});
```

### 3. Index Documents in RAG for Searchability

Always ingest important documents into RAG:

```javascript
await dataClient.functions.invoke('ragIngestDocument', {
  document_id: doc.id,
  file_url: doc.file_url,
  file_name: doc.file_name,
  document_meta: {
    title: doc.title,
    type: doc.document_type,
    date: doc.issue_date
  }
});
```

### 4. Handle Errors Gracefully

```javascript
try {
  const result = await dataClient.functions.invoke('analyzeDocument', {
    document_id: doc.id
  });

  if (result.confidence < 0.7) {
    // Flag for manual review
    await markForReview(doc.id);
  }
} catch (error) {
  console.error('AI processing failed:', error);
  // Fallback to manual classification
}
```

### 5. Monitor Service Health

Check service status regularly:

```bash
# DSPy Service
curl http://localhost:8000/health

# RAG Proxy
curl http://localhost:8001/health
```

## Troubleshooting

### Services Not Running

**Problem:** API calls fail with "DSPy service is disabled" or "RAG proxy is not configured"

**Solution:**
1. Check `.env` configuration
2. Ensure services are running:
   ```bash
   # Check DSPy service
   curl http://localhost:8000/health

   # Check RAG proxy
   curl http://localhost:8001/health
   ```
3. Restart frontend after changing `.env`:
   ```bash
   npm run dev
   ```

### Low Classification Confidence

**Problem:** `confidence` scores consistently below 0.7

**Solution:**
1. Provide more document context in `document_text`
2. Use `enhanced: true` for better analysis
3. Check if document type is in the available types list
4. Consider adding domain-specific document types

### RAG Ingestion Failures

**Problem:** Documents fail to ingest into RAG

**Solution:**
1. Check file URL is accessible
2. Ensure document format is supported (PDF, DOCX, etc.)
3. Check RAG proxy logs:
   ```bash
   tail -f rag-proxy/uvicorn.log
   ```
4. Try re-ingesting with `force: true`

### Rate Limiting

**Problem:** OpenAI API rate limits exceeded

**Solution:**
1. Reduce batch processing size
2. Add delays between API calls
3. Consider using a different model tier
4. Implement request caching

## Performance Considerations

### Classification Performance

- **Average processing time:** 1-2 seconds per document
- **Enhanced classification:** 2-4 seconds per document
- **Batch processing:** Process in batches of 5-10 documents

### RAG Ingestion Performance

- **Small documents (< 5 pages):** 3-5 seconds
- **Medium documents (5-20 pages):** 10-20 seconds
- **Large documents (> 20 pages):** 30-60 seconds

### Optimization Tips

1. **Use caching:** Enable DSPy service caching in production
2. **Parallel processing:** Process independent documents in parallel
3. **Lazy loading:** Only ingest into RAG when needed for search
4. **Model selection:** Use `gpt-4o-mini` for cost/performance balance

## Security

### API Keys

- Store OpenAI API key in `.env` (never commit)
- Use different API keys for dev/staging/production
- Rotate keys regularly

### Access Control

- Document access controlled by Supabase RLS policies
- AI analysis results respect row-level security
- Service-to-service communication on localhost only

## Monitoring

### Metrics to Track

1. **Classification Accuracy**
   - Track confidence scores
   - Monitor manual override rate

2. **Processing Times**
   - DSPy classification latency
   - RAG ingestion duration

3. **Error Rates**
   - Failed classifications
   - Failed RAG ingestions
   - API errors

### Logging

Check service logs:

```bash
# DSPy service logs
tail -f dspy-service/dspy-service.log

# RAG proxy logs
tail -f rag-proxy/uvicorn.log

# Frontend (browser console)
console.log('AI processing result:', result);
```

## Future Enhancements

1. **Entity Extraction:** Extract named entities (people, organizations, dates)
2. **Contract Analysis:** Extract parties, terms, obligations
3. **Multi-modal Processing:** Handle images and scanned documents
4. **Custom Models:** Train domain-specific classifiers
5. **Workflow Automation:** Trigger actions based on classification

## Support

For issues or questions:
- Check service health endpoints
- Review logs in service directories
- Consult DSPy documentation: https://github.com/stanfordnlp/dspy
- Check RAG-Anything documentation

---

**Last Updated:** 2026-01-15
**Version:** 1.0.0
