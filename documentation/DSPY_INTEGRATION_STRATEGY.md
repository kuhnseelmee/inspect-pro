# DSPy Integration Strategy for Inspect Pro

## Executive Summary

This document outlines a comprehensive strategy for integrating DSPy into the Inspect Pro property management platform to implement AI-powered document processing features. The integration will be incremental, non-breaking, and designed to coexist with existing functionality.

---

## 1. Current Application Architecture

### Application Overview

**Inspect Pro** is a React-based property management and inspection platform with:
- **Frontend**: React 18.2, Vite 6.1, TanStack Query for state management
- **Backend**: Supabase (PostgreSQL + Auth + Storage)
- **API Layer**: Centralized data client with CRUD operations (`src/api/dataClient.js`)
- **Architecture**: Modular with feature-based organization

### Current AI/LLM Integration Points

The application has **12 AI-powered features** currently marked as `FEATURE_NOT_IMPLEMENTED` or `MOCK_IMPLEMENTATION`:

#### High Priority - Document Processing Pipeline
1. **extractFormData** - Multi-step contract extraction pipeline
2. **extractEntities** - Named entity recognition from documents
3. **linkExtractedEntities** - Entity resolution and linking
4. **extractParticipantProfile** - Participant data extraction
5. **extractWelcomePack** - Welcome pack processing
6. **extractForm18a** - Tenancy agreement extraction
7. **processNDISDocument** - NDIS-specific document processing
8. **documentIntelligence** - General document analysis

#### Medium Priority - AI Features
9. **invokeRAG** - Retrieval-Augmented Generation for queries
10. **enrichEntity** - Entity enrichment with external data
11. **suggestFormTemplate** - AI-powered template recommendations
12. **analyzeTemplates** - Template performance analysis

### Existing Infrastructure

The application already has utility modules that map to pipeline steps:

```
src/utils/
├── documentExtractor.js    # Text extraction from PDFs/documents
├── templateMatcher.js       # Document-to-template matching
├── fieldExtractor.js        # Regex-based field extraction
├── dataValidator.js         # Data validation and confidence scoring
└── entityUpdater.js         # Database entity updates
```

### Current Data Flow (Documented but Not Implemented)

```
extractFormData Pipeline:
1. Extract text content from document (documentExtractor)
2. Match document against template (templateMatcher)
3. Extract fields using regex patterns (fieldExtractor)
4. Validate extracted data (dataValidator)
5. Update related entities (entityUpdater)

Input:  { submission_id, template_id, file_url }
Output: { success, extracted_data, confidence, contract_id, errors }
```

### Constraints Identified

**Runtime Environment:**
- Node.js (backend processing via Supabase Edge Functions or separate service)
- React 18 frontend
- PostgreSQL database

**Performance Requirements:**
- Document processing: < 30 seconds per document
- Interactive queries (RAG): < 5 seconds response time
- Batch processing support for multiple documents

**Cost Constraints:**
- Prefer efficient models (GPT-3.5/4, Claude Haiku/Sonnet)
- Implement caching for repeated queries
- Token usage monitoring and optimization

**Compliance:**
- Property management data (PII, financial information)
- NDIS participant data (healthcare information)
- Audit trail requirements

**Deployment:**
- Can run as separate Python service
- Can integrate with Supabase Edge Functions
- Must support both sync and async processing

---

## 2. DSPy Architecture Design

### Core Philosophy

We will design a **modular, composable pipeline** where:
- Each AI task is a distinct DSPy module with clear Signature
- Modules can be tested, optimized, and deployed independently
- The pipeline supports both end-to-end execution and step-by-step processing
- Existing utility modules can coexist and be gradually replaced

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     Inspect Pro Application                      │
│                    (React Frontend + API)                        │
└──────────────────────────┬──────────────────────────────────────┘
                           │
                           │ HTTP/REST API
                           │
┌──────────────────────────▼──────────────────────────────────────┐
│              DSPy Processing Service (Python)                    │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │           Document Processing Pipeline                     │ │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  │ │
│  │  │ Document │→ │ Template │→ │  Field   │→ │Validation│  │ │
│  │  │Classifier│  │ Matcher  │  │Extractor │  │ & Linking│  │ │
│  │  └──────────┘  └──────────┘  └──────────┘  └──────────┘  │ │
│  └────────────────────────────────────────────────────────────┘ │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │              RAG Query Pipeline                            │ │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐                │ │
│  │  │ Retrieval│→ │ Context  │→ │ Response │                │ │
│  │  │          │  │ Ranking  │  │Generation│                │ │
│  │  └──────────┘  └──────────┘  └──────────┘                │ │
│  └────────────────────────────────────────────────────────────┘ │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │         Entity Extraction & Linking Pipeline               │ │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐                │ │
│  │  │  Entity  │→ │ Relation │→ │  Entity  │                │ │
│  │  │Extraction│  │Extraction│  │Resolution│                │ │
│  │  └──────────┘  └──────────┘  └──────────┘                │ │
│  └────────────────────────────────────────────────────────────┘ │
└─────────────────────────┬───────────────────────────────────────┘
                          │
                          │ Database Operations
                          │
┌─────────────────────────▼───────────────────────────────────────┐
│                    Supabase (PostgreSQL)                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │ form_templates│  │form_submissions│ │  contracts  │          │
│  │  documents   │  │  properties   │  │participants │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
└──────────────────────────────────────────────────────────────────┘
```

---

## 3. DSPy Module Design

### Pipeline 1: Document Processing

#### Module 1.1: Document Classifier

**Purpose:** Classify the document type and determine the appropriate processing pipeline.

**DSPy Signature:**
```python
class DocumentClassification(dspy.Signature):
    """Classify a document based on its content and structure."""

    document_text: str = dspy.InputField(
        desc="First 2000 characters of document text"
    )
    available_document_types: list[str] = dspy.InputField(
        desc="List of known document types (contract, lease, inspection_report, etc.)"
    )

    document_type: str = dspy.OutputField(
        desc="Classified document type from available types"
    )
    confidence: float = dspy.OutputField(
        desc="Confidence score between 0 and 1"
    )
    reasoning: str = dspy.OutputField(
        desc="Brief explanation of classification decision"
    )
```

**DSPy Module:**
```python
class DocumentClassifier(dspy.Module):
    def __init__(self):
        super().__init__()
        self.classify = dspy.ChainOfThought(DocumentClassification)

    def forward(self, document_text, available_document_types):
        result = self.classify(
            document_text=document_text[:2000],
            available_document_types=available_document_types
        )
        return dspy.Prediction(
            document_type=result.document_type,
            confidence=float(result.confidence),
            reasoning=result.reasoning
        )
```

#### Module 1.2: Template Matcher

**Purpose:** Match a document to the most appropriate extraction template.

**DSPy Signature:**
```python
class TemplateMatching(dspy.Signature):
    """Match a document to the most appropriate extraction template."""

    document_text: str = dspy.InputField(
        desc="Full document text content"
    )
    document_type: str = dspy.InputField(
        desc="Classified document type"
    )
    available_templates: list[dict] = dspy.InputField(
        desc="List of templates with names, descriptions, and sample fields"
    )

    template_id: str = dspy.OutputField(
        desc="ID of the best matching template"
    )
    confidence: float = dspy.OutputField(
        desc="Matching confidence between 0 and 1"
    )
    reasoning: str = dspy.OutputField(
        desc="Explanation of why this template was selected"
    )
```

**DSPy Module:**
```python
class TemplateMatcher(dspy.Module):
    def __init__(self):
        super().__init__()
        self.match = dspy.ChainOfThought(TemplateMatching)

    def forward(self, document_text, document_type, available_templates):
        # Convert templates to concise descriptions for LLM
        template_descriptions = [
            f"ID: {t['id']}, Name: {t['name']}, Fields: {', '.join(t['fields'])}"
            for t in available_templates
        ]

        result = self.match(
            document_text=document_text,
            document_type=document_type,
            available_templates=template_descriptions
        )

        return dspy.Prediction(
            template_id=result.template_id,
            confidence=float(result.confidence),
            reasoning=result.reasoning
        )
```

#### Module 1.3: Field Extractor

**Purpose:** Extract structured fields from document using template rules.

**DSPy Signature:**
```python
class FieldExtraction(dspy.Signature):
    """Extract specific fields from a document based on template rules."""

    document_text: str = dspy.InputField(
        desc="Full document text content"
    )
    field_name: str = dspy.InputField(
        desc="Name of the field to extract"
    )
    field_description: str = dspy.InputField(
        desc="Description of what this field represents"
    )
    field_type: str = dspy.InputField(
        desc="Expected type: string, date, currency, number, address, etc."
    )
    example_value: str = dspy.InputField(
        desc="Example of a valid value for this field"
    )

    extracted_value: str = dspy.OutputField(
        desc="The extracted value for this field"
    )
    confidence: float = dspy.OutputField(
        desc="Extraction confidence between 0 and 1"
    )
    location: str = dspy.OutputField(
        desc="Approximate location in document where value was found"
    )
```

**DSPy Module:**
```python
class FieldExtractor(dspy.Module):
    def __init__(self):
        super().__init__()
        self.extract = dspy.ChainOfThought(FieldExtraction)

    def forward(self, document_text, field_definition):
        result = self.extract(
            document_text=document_text,
            field_name=field_definition['name'],
            field_description=field_definition['description'],
            field_type=field_definition['type'],
            example_value=field_definition.get('example', '')
        )

        return dspy.Prediction(
            field_name=field_definition['name'],
            extracted_value=result.extracted_value,
            confidence=float(result.confidence),
            location=result.location
        )
```

#### Module 1.4: Data Validator & Confidence Scorer

**Purpose:** Validate extracted data and assign overall confidence score.

**DSPy Signature:**
```python
class DataValidation(dspy.Signature):
    """Validate extracted data for consistency and completeness."""

    extracted_fields: dict = dspy.InputField(
        desc="Dictionary of extracted field names and values"
    )
    validation_rules: list[dict] = dspy.InputField(
        desc="List of validation rules (required fields, format constraints, etc.)"
    )

    validation_result: str = dspy.OutputField(
        desc="Overall validation status: 'valid', 'needs_review', or 'invalid'"
    )
    overall_confidence: float = dspy.OutputField(
        desc="Overall confidence in the extraction (0-1)"
    )
    errors: list[str] = dspy.OutputField(
        desc="List of validation errors or warnings"
    )
    suggestions: list[str] = dspy.OutputField(
        desc="Suggestions for improving data quality"
    )
```

### Pipeline 2: RAG Query System

#### Module 2.1: Query Analyzer

**DSPy Signature:**
```python
class QueryAnalysis(dspy.Signature):
    """Analyze user query to determine retrieval strategy."""

    query: str = dspy.InputField(desc="User's natural language query")
    available_document_types: list[str] = dspy.InputField(
        desc="Types of documents available to search"
    )

    query_intent: str = dspy.OutputField(
        desc="Primary intent: 'factual_lookup', 'comparison', 'summarization', 'analysis'"
    )
    key_entities: list[str] = dspy.OutputField(
        desc="Key entities mentioned (property IDs, dates, people, etc.)"
    )
    document_filter: list[str] = dspy.OutputField(
        desc="Document types to filter by"
    )
    search_query: str = dspy.OutputField(
        desc="Optimized search query for retrieval"
    )
```

#### Module 2.2: Context Ranker

**DSPy Signature:**
```python
class ContextRanking(dspy.Signature):
    """Rank retrieved contexts by relevance to the query."""

    query: str = dspy.InputField(desc="Original user query")
    contexts: list[str] = dspy.InputField(
        desc="List of retrieved document chunks"
    )

    ranked_indices: list[int] = dspy.OutputField(
        desc="Indices of contexts in order of relevance"
    )
    relevance_scores: list[float] = dspy.OutputField(
        desc="Relevance score (0-1) for each context"
    )
```

#### Module 2.3: Response Generator

**DSPy Signature:**
```python
class ResponseGeneration(dspy.Signature):
    """Generate a response based on query and ranked contexts."""

    query: str = dspy.InputField(desc="User's query")
    contexts: list[str] = dspy.InputField(desc="Top-ranked relevant contexts")
    query_intent: str = dspy.InputField(desc="Intent from query analysis")

    response: str = dspy.OutputField(
        desc="Natural language response to the query"
    )
    citations: list[str] = dspy.OutputField(
        desc="Source document IDs for traceability"
    )
    confidence: float = dspy.OutputField(
        desc="Confidence in the response (0-1)"
    )
```

### Pipeline 3: Entity Extraction & Linking

#### Module 3.1: Entity Extractor

**DSPy Signature:**
```python
class EntityExtraction(dspy.Signature):
    """Extract named entities from document text."""

    text: str = dspy.InputField(desc="Document text to process")
    entity_types: list[str] = dspy.InputField(
        desc="Types of entities to extract: person, organization, address, date, etc."
    )

    entities: list[dict] = dspy.OutputField(
        desc="List of extracted entities with type, value, and context"
    )
```

#### Module 3.2: Entity Resolver

**DSPy Signature:**
```python
class EntityResolution(dspy.Signature):
    """Match extracted entities to existing database records."""

    extracted_entity: dict = dspy.InputField(
        desc="Entity with type, value, and context"
    )
    candidate_records: list[dict] = dspy.InputField(
        desc="Potential matching records from database"
    )

    match_found: bool = dspy.OutputField(
        desc="Whether a matching record was found"
    )
    matched_record_id: str = dspy.OutputField(
        desc="ID of matched record, or empty if no match"
    )
    confidence: float = dspy.OutputField(
        desc="Matching confidence (0-1)"
    )
    reasoning: str = dspy.OutputField(
        desc="Explanation of matching decision"
    )
```

---

## 4. End-to-End Pipeline Composition

### Document Processing Pipeline (Primary Use Case)

```python
class DocumentProcessingPipeline(dspy.Module):
    """Complete pipeline for processing documents and extracting structured data."""

    def __init__(self, config):
        super().__init__()
        self.config = config

        # Initialize all modules
        self.classifier = DocumentClassifier()
        self.template_matcher = TemplateMatcher()
        self.field_extractor = FieldExtractor()
        self.validator = DataValidator()

        # Database connections (external to DSPy)
        self.db = DatabaseClient(config.database_url)
        self.storage = StorageClient(config.storage_url)

    def forward(self, submission_id, template_id, file_url):
        """
        Process a document submission through the full pipeline.

        Args:
            submission_id: UUID of form submission
            template_id: UUID of template to use (optional if auto-detect)
            file_url: URL of document file

        Returns:
            dspy.Prediction with extracted_data, confidence, contract_id, etc.
        """

        # Step 1: Download and extract text from document
        document_text = self._extract_document_text(file_url)

        # Step 2: Classify document type
        classification = self.classifier(
            document_text=document_text,
            available_document_types=self.config.document_types
        )

        # Step 3: Match to template (or use provided template_id)
        if not template_id:
            template_match = self.template_matcher(
                document_text=document_text,
                document_type=classification.document_type,
                available_templates=self._get_templates(classification.document_type)
            )
            template_id = template_match.template_id

        # Step 4: Get template definition from database
        template = self.db.get_template(template_id)

        # Step 5: Extract fields according to template
        extracted_fields = {}
        field_confidences = {}

        for field_def in template['fields']:
            extraction = self.field_extractor(
                document_text=document_text,
                field_definition=field_def
            )
            extracted_fields[field_def['name']] = extraction.extracted_value
            field_confidences[field_def['name']] = extraction.confidence

        # Step 6: Validate extracted data
        validation = self.validator(
            extracted_fields=extracted_fields,
            validation_rules=template['validation_rules']
        )

        # Step 7: Create or update entities in database
        if validation.validation_result == 'valid':
            contract_id = self._create_contract(
                submission_id=submission_id,
                extracted_data=extracted_fields
            )
        else:
            contract_id = None

        # Step 8: Update submission status
        self.db.update_submission(
            submission_id=submission_id,
            status='completed' if validation.validation_result == 'valid' else 'needs_review',
            extracted_data=extracted_fields,
            confidence=validation.overall_confidence
        )

        return dspy.Prediction(
            success=(validation.validation_result == 'valid'),
            submission_id=submission_id,
            extracted_data=extracted_fields,
            confidence=validation.overall_confidence,
            errors=validation.errors,
            contract_id=contract_id,
            document_type=classification.document_type,
            template_id=template_id
        )

    def _extract_document_text(self, file_url):
        """Download and extract text from document (PDF, DOCX, etc.)."""
        # Implementation using existing documentExtractor utility
        # or integrate with specialized libraries (PyPDF2, python-docx, etc.)
        pass

    def _get_templates(self, document_type):
        """Fetch available templates for a document type."""
        return self.db.get_templates_by_type(document_type)

    def _create_contract(self, submission_id, extracted_data):
        """Create contract entity from extracted data."""
        return self.db.create_contract({
            'submission_id': submission_id,
            **extracted_data
        })
```

### RAG Query Pipeline

```python
class RAGQueryPipeline(dspy.Module):
    """Pipeline for answering queries using retrieval-augmented generation."""

    def __init__(self, config):
        super().__init__()
        self.config = config

        # DSPy modules
        self.query_analyzer = QueryAnalyzer()
        self.context_ranker = ContextRanker()
        self.response_generator = ResponseGenerator()

        # External systems
        self.vector_store = VectorStoreClient(config.vector_db_url)
        self.db = DatabaseClient(config.database_url)

    def forward(self, query, context_documents=None):
        """
        Answer a query using RAG.

        Args:
            query: User's natural language query
            context_documents: Optional list of document IDs to restrict search

        Returns:
            dspy.Prediction with response, citations, confidence
        """

        # Step 1: Analyze query
        analysis = self.query_analyzer(
            query=query,
            available_document_types=self.config.document_types
        )

        # Step 2: Retrieve relevant contexts from vector store
        retrieved_contexts = self.vector_store.search(
            query=analysis.search_query,
            document_filter=analysis.document_filter,
            document_ids=context_documents,
            top_k=20
        )

        # Step 3: Rank contexts by relevance
        ranking = self.context_ranker(
            query=query,
            contexts=[ctx['text'] for ctx in retrieved_contexts]
        )

        # Select top-ranked contexts
        top_contexts = [
            retrieved_contexts[idx]
            for idx in ranking.ranked_indices[:5]
            if ranking.relevance_scores[idx] > 0.5
        ]

        # Step 4: Generate response
        response = self.response_generator(
            query=query,
            contexts=[ctx['text'] for ctx in top_contexts],
            query_intent=analysis.query_intent
        )

        return dspy.Prediction(
            response=response.response,
            citations=[ctx['document_id'] for ctx in top_contexts],
            confidence=response.confidence,
            query_intent=analysis.query_intent
        )
```

---

## 5. Integration with Existing Codebase

### Strategy: Side-by-Side Integration with Feature Flags

We'll implement a **gradual migration** approach:

1. **Phase 1**: Deploy DSPy service alongside existing application
2. **Phase 2**: Route specific features through DSPy with feature flags
3. **Phase 3**: Gradually migrate all AI features to DSPy
4. **Phase 4**: Remove legacy placeholders

### Project Structure

```
inspect-pro/
├── src/                          # Existing React frontend
│   ├── api/
│   │   └── modules/
│   │       └── functions.js      # Updated to call DSPy service
│   └── utils/
│       ├── documentExtractor.js  # Keep for fallback
│       └── ...
│
├── dspy-service/                 # NEW: Python DSPy service
│   ├── pipelines/
│   │   ├── document_processing.py
│   │   ├── rag_query.py
│   │   └── entity_extraction.py
│   ├── modules/
│   │   ├── classifier.py
│   │   ├── template_matcher.py
│   │   ├── field_extractor.py
│   │   └── ...
│   ├── signatures/
│   │   ├── document_signatures.py
│   │   ├── rag_signatures.py
│   │   └── entity_signatures.py
│   ├── api/
│   │   ├── main.py              # FastAPI application
│   │   └── routes.py
│   ├── config/
│   │   ├── settings.py
│   │   └── prompts.py
│   ├── utils/
│   │   ├── database.py
│   │   └── storage.py
│   ├── tests/
│   │   ├── test_pipelines.py
│   │   └── test_modules.py
│   ├── requirements.txt
│   └── Dockerfile
│
└── documentation/
    └── DSPY_INTEGRATION_STRATEGY.md  # This document
```

### Integration Points

#### 1. Update Existing Function to Call DSPy Service

```javascript
// src/api/modules/functions.js

const extractFormData = async ({ submission_id, template_id, file_url }) => {
  // Parameter validation (keep existing)
  if (!submission_id) {
    throw new Error('Missing required parameter: submission_id');
  }
  if (!template_id) {
    throw new Error('Missing required parameter: template_id');
  }
  if (!file_url) {
    throw new Error('Missing required parameter: file_url');
  }

  // Check feature flag
  const USE_DSPY_SERVICE = import.meta.env.VITE_USE_DSPY_SERVICE === 'true';

  if (USE_DSPY_SERVICE) {
    // Call DSPy service
    try {
      const response = await fetch(`${import.meta.env.VITE_DSPY_SERVICE_URL}/api/extract-form-data`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getApiKey()}`
        },
        body: JSON.stringify({
          submission_id,
          template_id,
          file_url
        })
      });

      if (!response.ok) {
        throw new Error(`DSPy service error: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('DSPy service call failed, falling back to legacy:', error);
      // Fall back to legacy implementation if enabled
      if (import.meta.env.VITE_FALLBACK_TO_LEGACY === 'true') {
        return await extractFormDataLegacy({ submission_id, template_id, file_url });
      }
      throw error;
    }
  } else {
    // Keep throwing not implemented for now
    throw new Error('FEATURE_NOT_IMPLEMENTED: Form data extraction is not available in local mode. This feature requires external AI service integration.');
  }
};
```

#### 2. DSPy Service API Endpoint

```python
# dspy-service/api/main.py

from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import dspy
from pipelines.document_processing import DocumentProcessingPipeline
from config.settings import Settings

app = FastAPI(title="Inspect Pro DSPy Service")

# CORS middleware for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure appropriately for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load configuration
settings = Settings()

# Configure DSPy with LLM
dspy.settings.configure(
    lm=dspy.OpenAI(
        model=settings.llm_model,
        api_key=settings.openai_api_key,
        max_tokens=settings.max_tokens
    )
)

# Initialize pipeline (singleton)
document_pipeline = DocumentProcessingPipeline(settings)


class ExtractFormDataRequest(BaseModel):
    submission_id: str
    template_id: str
    file_url: str


class ExtractFormDataResponse(BaseModel):
    success: bool
    submission_id: str
    extracted_data: dict
    confidence: float
    errors: list[str]
    contract_id: str | None
    document_type: str
    template_id: str


@app.post("/api/extract-form-data", response_model=ExtractFormDataResponse)
async def extract_form_data(request: ExtractFormDataRequest):
    """
    Extract structured data from a document submission.
    """
    try:
        result = document_pipeline(
            submission_id=request.submission_id,
            template_id=request.template_id,
            file_url=request.file_url
        )

        return ExtractFormDataResponse(
            success=result.success,
            submission_id=result.submission_id,
            extracted_data=result.extracted_data,
            confidence=result.confidence,
            errors=result.errors,
            contract_id=result.contract_id,
            document_type=result.document_type,
            template_id=result.template_id
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy", "service": "dspy-processing"}
```

### Environment Configuration

```bash
# .env for React frontend
VITE_USE_DSPY_SERVICE=true
VITE_DSPY_SERVICE_URL=http://localhost:8000
VITE_FALLBACK_TO_LEGACY=false

# .env for DSPy service
OPENAI_API_KEY=sk-...
LLM_MODEL=gpt-4-turbo-preview
MAX_TOKENS=4096
DATABASE_URL=postgresql://...
STORAGE_URL=https://...
```

---

## 6. Testing Strategy

### Unit Tests for DSPy Modules

```python
# dspy-service/tests/test_modules.py

import dspy
from modules.classifier import DocumentClassifier

def test_document_classifier():
    """Test document classification module."""

    # Configure with test LLM (or mock)
    dspy.settings.configure(lm=dspy.OpenAI(model="gpt-3.5-turbo"))

    classifier = DocumentClassifier()

    # Test with sample document
    document_text = """
    RESIDENTIAL LEASE AGREEMENT

    This lease agreement is made on January 1, 2024
    between John Doe (Landlord) and Jane Smith (Tenant)
    for the property located at 123 Main St...
    """

    result = classifier(
        document_text=document_text,
        available_document_types=['contract', 'lease', 'inspection_report']
    )

    assert result.document_type == 'lease'
    assert result.confidence > 0.7
    assert 'lease' in result.reasoning.lower()
```

### Integration Tests for Pipelines

```python
# dspy-service/tests/test_pipelines.py

import pytest
from pipelines.document_processing import DocumentProcessingPipeline
from config.settings import Settings

@pytest.fixture
def pipeline():
    settings = Settings(test_mode=True)
    return DocumentProcessingPipeline(settings)

def test_document_processing_pipeline_end_to_end(pipeline):
    """Test full document processing pipeline."""

    result = pipeline(
        submission_id="test-submission-123",
        template_id="test-template-456",
        file_url="https://example.com/test-lease.pdf"
    )

    assert result.success is not None
    assert result.extracted_data is not None
    assert 0 <= result.confidence <= 1
    assert result.document_type in ['contract', 'lease', 'inspection_report']
```

### Evaluation Dataset

```python
# dspy-service/evaluation/create_eval_dataset.py

import json
from datasets import Dataset

def create_evaluation_dataset():
    """Create evaluation dataset for DSPy optimization."""

    examples = [
        {
            "document_text": "...",  # Real document text
            "expected_fields": {
                "landlord_name": "John Doe",
                "tenant_name": "Jane Smith",
                "rent_amount": "1500",
                "lease_start_date": "2024-01-01"
            },
            "document_type": "lease"
        },
        # Add more examples...
    ]

    return Dataset.from_list(examples)

# Save for training
dataset = create_evaluation_dataset()
dataset.save_to_disk("./eval_data/document_extraction")
```

### DSPy Optimization

```python
# dspy-service/training/optimize_pipeline.py

import dspy
from dspy.teleprompt import BootstrapFewShot
from pipelines.document_processing import DocumentProcessingPipeline
from evaluation.metrics import extraction_accuracy

# Load evaluation dataset
eval_dataset = load_eval_dataset()

# Define metric
def metric(example, prediction, trace=None):
    """Calculate extraction accuracy."""
    return extraction_accuracy(
        expected=example.expected_fields,
        predicted=prediction.extracted_data
    )

# Configure optimizer
optimizer = BootstrapFewShot(
    metric=metric,
    max_bootstrapped_demos=8,
    max_labeled_demos=4
)

# Optimize pipeline
pipeline = DocumentProcessingPipeline(settings)
optimized_pipeline = optimizer.compile(
    pipeline,
    trainset=eval_dataset
)

# Save optimized pipeline
optimized_pipeline.save("./models/document_pipeline_v1")
```

---

## 7. Monitoring and Observability

### Logging Configuration

```python
# dspy-service/utils/logging_config.py

import logging
import json
from datetime import datetime

class StructuredLogger:
    """Structured logging for DSPy pipeline."""

    def __init__(self, name):
        self.logger = logging.getLogger(name)
        self.logger.setLevel(logging.INFO)

    def log_pipeline_execution(self, pipeline_name, input_data, output_data, duration):
        """Log pipeline execution with structured data."""
        log_entry = {
            "timestamp": datetime.utcnow().isoformat(),
            "pipeline": pipeline_name,
            "input": self._sanitize(input_data),
            "output": self._sanitize(output_data),
            "duration_ms": duration * 1000,
            "success": output_data.get('success', False)
        }
        self.logger.info(json.dumps(log_entry))

    def _sanitize(self, data):
        """Remove sensitive data before logging."""
        # Implement PII removal logic
        return data
```

### Metrics Collection

```python
# dspy-service/utils/metrics.py

from prometheus_client import Counter, Histogram, Gauge

# Define metrics
pipeline_requests = Counter(
    'dspy_pipeline_requests_total',
    'Total number of pipeline requests',
    ['pipeline_name', 'status']
)

pipeline_duration = Histogram(
    'dspy_pipeline_duration_seconds',
    'Pipeline execution duration',
    ['pipeline_name']
)

extraction_confidence = Gauge(
    'dspy_extraction_confidence',
    'Confidence score of extractions',
    ['document_type']
)

# Usage in pipeline
def track_pipeline_execution(func):
    """Decorator to track pipeline metrics."""
    def wrapper(*args, **kwargs):
        pipeline_name = func.__name__
        start_time = time.time()

        try:
            result = func(*args, **kwargs)
            duration = time.time() - start_time

            pipeline_requests.labels(
                pipeline_name=pipeline_name,
                status='success'
            ).inc()

            pipeline_duration.labels(
                pipeline_name=pipeline_name
            ).observe(duration)

            if hasattr(result, 'confidence'):
                extraction_confidence.labels(
                    document_type=result.document_type
                ).set(result.confidence)

            return result
        except Exception as e:
            pipeline_requests.labels(
                pipeline_name=pipeline_name,
                status='error'
            ).inc()
            raise

    return wrapper
```

---

## 8. Deployment Strategy

### Docker Configuration

```dockerfile
# dspy-service/Dockerfile

FROM python:3.11-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    build-essential \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements and install
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY . .

# Expose port
EXPOSE 8000

# Run with gunicorn for production
CMD ["gunicorn", "api.main:app", "-w", "4", "-k", "uvicorn.workers.UvicornWorker", "-b", "0.0.0.0:8000"]
```

### Docker Compose for Local Development

```yaml
# docker-compose.yml

version: '3.8'

services:
  dspy-service:
    build: ./dspy-service
    ports:
      - "8000:8000"
    environment:
      - OPENAI_API_KEY=${OPENAI_API_KEY}
      - DATABASE_URL=${DATABASE_URL}
      - STORAGE_URL=${STORAGE_URL}
    volumes:
      - ./dspy-service:/app
      - dspy-models:/app/models
    depends_on:
      - postgres
      - redis

  postgres:
    image: postgres:15
    environment:
      - POSTGRES_DB=inspectpro
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=postgres
    ports:
      - "5432:5432"
    volumes:
      - postgres-data:/var/lib/postgresql/data

  redis:
    image: redis:7
    ports:
      - "6379:6379"

volumes:
  dspy-models:
  postgres-data:
```

### Production Deployment Options

1. **Kubernetes**: Deploy as microservice with horizontal scaling
2. **AWS Lambda**: Serverless deployment for cost efficiency
3. **Cloud Run**: Fully managed container deployment
4. **VM/Container**: Traditional deployment with load balancer

---

## 9. Migration Timeline

### Phase 1: Foundation (Weeks 1-2)

- [ ] Set up DSPy service project structure
- [ ] Implement core signatures and modules
- [ ] Create document processing pipeline
- [ ] Set up FastAPI endpoints
- [ ] Add basic tests

### Phase 2: Integration (Weeks 3-4)

- [ ] Deploy DSPy service to development environment
- [ ] Update frontend to call DSPy service (with feature flag)
- [ ] Implement fallback mechanism
- [ ] Add monitoring and logging
- [ ] Create evaluation dataset

### Phase 3: Optimization (Weeks 5-6)

- [ ] Collect real-world data
- [ ] Run DSPy optimization on pipelines
- [ ] A/B test against legacy (if exists)
- [ ] Tune performance and latency
- [ ] Expand test coverage

### Phase 4: Production (Weeks 7-8)

- [ ] Deploy to production with feature flag
- [ ] Gradual rollout to users
- [ ] Monitor metrics and errors
- [ ] Iterate based on feedback
- [ ] Document learnings

### Phase 5: Scale (Weeks 9+)

- [ ] Implement remaining AI features (RAG, entity linking, etc.)
- [ ] Optimize for cost and latency
- [ ] Add advanced features (batch processing, webhooks)
- [ ] Remove legacy code and feature flags

---

## 10. Success Metrics

### Technical Metrics

- **Extraction Accuracy**: > 90% for well-formed documents
- **Processing Latency**: < 30 seconds per document
- **API Availability**: > 99.5% uptime
- **Cost per Document**: < $0.10 (GPT-4) or < $0.02 (GPT-3.5)

### Business Metrics

- **Manual Review Reduction**: 60% reduction in documents needing manual review
- **Processing Throughput**: 1000+ documents per day
- **User Satisfaction**: 4.5+ rating for extraction quality
- **Time Savings**: 80% reduction in manual data entry time

### Quality Metrics

- **Confidence Calibration**: Predicted confidence correlates with actual accuracy
- **Field-Level Accuracy**:
  - High priority fields (addresses, amounts): > 95%
  - Medium priority fields (dates, names): > 90%
  - Low priority fields (notes, descriptions): > 80%

---

## 11. Risk Mitigation

### Technical Risks

| Risk | Mitigation |
|------|------------|
| LLM API outages | Implement retry logic, fallback models, caching |
| Latency spikes | Optimize prompts, use streaming, implement timeouts |
| Cost overruns | Set budgets, use cheaper models where possible, cache aggressively |
| Data quality issues | Extensive validation, confidence thresholds, human-in-the-loop |

### Operational Risks

| Risk | Mitigation |
|------|------------|
| Service downtime | High availability deployment, health checks, auto-scaling |
| PII exposure | Data sanitization, encryption, access controls, audit logs |
| Model drift | Regular evaluation, monitoring, retraining schedule |
| Integration bugs | Comprehensive testing, feature flags, gradual rollout |

---

## 12. Next Steps

### Immediate Actions

1. **Review and approve this strategy** with the development team
2. **Set up development environment** for DSPy service
3. **Create evaluation dataset** from existing documents (if available)
4. **Implement first module** (DocumentClassifier) as proof of concept
5. **Deploy to development** and test end-to-end integration

### Questions to Resolve

1. Which LLM provider/model should we use? (OpenAI, Anthropic, open-source?)
2. What is the budget for LLM API calls?
3. Do we have labeled data for evaluation/optimization?
4. What is the priority order for implementing features?
5. Should we deploy as separate service or integrate with Supabase Edge Functions?

---

**Document Version**: 1.0
**Last Updated**: 2026-01-13
**Author**: DSPy Integration Team
**Status**: Proposal - Awaiting Review
