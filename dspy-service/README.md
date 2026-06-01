# Inspect Pro DSPy Service

AI-powered document processing service using [DSPy](https://github.com/stanfordnlp/dspy) for modular, optimizable LLM pipelines.

## Overview

This service provides intelligent document classification, extraction, and analysis capabilities for the Inspect Pro property management platform. Built with DSPy, it offers:

- **Modular Architecture**: Composable DSPy modules for each AI task
- **Optimization-Ready**: Can be optimized with DSPy's training framework
- **Production-Grade**: Includes monitoring, logging, and error handling
- **Scalable**: Designed for horizontal scaling and high throughput

## Features

### ✅ Implemented

- **Document Classification**: Classify documents into types (lease, contract, inspection report, etc.)
- **Enhanced Classification**: Structural analysis and alternative suggestions
- **REST API**: FastAPI endpoints for integration
- **Comprehensive Testing**: Unit tests with mocked and real LLM tests
- **Docker Support**: Containerized deployment with Docker Compose

### 🚧 In Development

- **Form Data Extraction**: Complete pipeline for structured data extraction
- **Template Matching**: Intelligent template selection for documents
- **Field Extraction**: LLM-based field extraction with confidence scoring
- **Data Validation**: Cross-field validation and business rule checking
- **RAG Query System**: Document Q&A with retrieval-augmented generation
- **Entity Extraction**: Named entity recognition and linking

## Quick Start

### Prerequisites

- Python 3.11+
- Docker and Docker Compose (optional, for containerized deployment)
- OpenAI API key or Anthropic API key

### Installation

1. **Clone and navigate to the service directory**:
   ```bash
   cd dspy-service
   ```

2. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Configure environment**:
   ```bash
   cp .env.example .env
   # Edit .env with your API keys and configuration
   ```

4. **Run the service**:
   ```bash
   python api/main.py
   ```

   Or use uvicorn directly:
   ```bash
   uvicorn api.main:app --reload --port 8000
   ```

5. **Access the API**:
   - API Docs: http://localhost:8000/docs
   - Health Check: http://localhost:8000/health

### Docker Deployment

1. **Start all services**:
   ```bash
   docker-compose up -d
   ```

2. **View logs**:
   ```bash
   docker-compose logs -f dspy-service
   ```

3. **Stop services**:
   ```bash
   docker-compose down
   ```

## API Usage

### Classify a Document

```bash
curl -X POST "http://localhost:8000/api/classify-document" \
     -H "Content-Type: application/json" \
     -d '{
       "document_text": "RESIDENTIAL LEASE AGREEMENT\n\nThis lease is entered into...",
       "available_document_types": ["contract", "lease", "inspection_report"],
       "enhanced": false
     }'
```

**Response**:
```json
{
  "document_type": "lease",
  "confidence": 0.95,
  "reasoning": "Document contains lease-specific terms such as tenant, landlord, and rental agreement structure",
  "processing_time_ms": 1234.5
}
```

### Enhanced Classification with Alternatives

```bash
curl -X POST "http://localhost:8000/api/classify-document" \
     -H "Content-Type: application/json" \
     -d '{
       "document_text": "...",
       "enhanced": true
     }'
```

**Response**:
```json
{
  "document_type": "lease",
  "confidence": 0.92,
  "reasoning": "...",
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
  "processing_time_ms": 1456.2
}
```

## Project Structure

```
dspy-service/
├── api/                      # FastAPI application
│   ├── main.py              # Application entry point
│   └── routes.py            # API route handlers
├── config/
│   └── settings.py          # Configuration management
├── modules/                 # DSPy modules
│   └── classifier.py        # Document classification module
├── signatures/              # DSPy signatures
│   └── document_signatures.py
├── pipelines/               # Complete DSPy pipelines
├── utils/                   # Utility functions
│   └── logging_config.py
├── tests/                   # Test suite
│   └── test_classifier.py
├── evaluation/              # Evaluation datasets
├── training/                # Training/optimization scripts
├── Dockerfile
├── docker-compose.yml
├── requirements.txt
└── README.md
```

## Development

### Running Tests

```bash
# Run all tests
pytest

# Run with coverage
pytest --cov=modules --cov=api

# Run only unit tests (no integration tests)
pytest -m "not integration"

# Run integration tests (requires API keys)
pytest -m integration --run-integration
```

### Code Quality

```bash
# Format code
black .

# Lint code
flake8 .

# Type checking
mypy modules/ api/
```

### Adding a New DSPy Module

1. **Define Signature** in `signatures/`:
   ```python
   class YourSignature(dspy.Signature):
       """Description of what this module does."""
       input_field: str = dspy.InputField(desc="...")
       output_field: str = dspy.OutputField(desc="...")
   ```

2. **Implement Module** in `modules/`:
   ```python
   class YourModule(dspy.Module):
       def __init__(self):
           super().__init__()
           self.predictor = dspy.ChainOfThought(YourSignature)

       def forward(self, input_data):
           result = self.predictor(input_field=input_data)
           return dspy.Prediction(...)
   ```

3. **Add Tests** in `tests/`:
   ```python
   def test_your_module():
       module = YourModule()
       result = module(input_data="test")
       assert result.output_field is not None
   ```

4. **Create API Endpoint** in `api/routes.py`:
   ```python
   @router.post("/your-endpoint")
   async def your_endpoint(request: YourRequest):
       module = YourModule()
       result = module(...)
       return YourResponse(...)
   ```

## Configuration

### Environment Variables

See `.env.example` for all available configuration options.

**Key Settings**:

- `LLM_PROVIDER`: LLM provider (`openai`, `anthropic`)
- `LLM_MODEL`: Model to use (e.g., `gpt-4-turbo-preview`)
- `OPENAI_API_KEY`: Your OpenAI API key
- `DATABASE_URL`: PostgreSQL connection string
- `REDIS_URL`: Redis connection for caching

### Document Types

Configure available document types in settings:

```python
DOCUMENT_TYPES = [
    "contract",
    "lease",
    "inspection_report",
    "form_18a",
    "ndis_document",
    "welcome_pack",
    "maintenance_request",
    "work_order"
]
```

## DSPy Optimization

The service is designed to be optimized using DSPy's training framework:

1. **Collect Evaluation Data**:
   ```python
   # Create evaluation dataset with examples
   examples = create_evaluation_dataset()
   ```

2. **Define Metric**:
   ```python
   def classification_accuracy(example, prediction):
       return example.expected_type == prediction.document_type
   ```

3. **Optimize Pipeline**:
   ```python
   from dspy.teleprompt import BootstrapFewShot

   optimizer = BootstrapFewShot(metric=classification_accuracy)
   optimized = optimizer.compile(classifier, trainset=examples)
   ```

4. **Save and Deploy**:
   ```python
   optimized.save("./models/classifier_v2")
   ```

## Monitoring

### Metrics

The service exposes Prometheus metrics at `/metrics`:

- `dspy_pipeline_requests_total`: Total pipeline requests
- `dspy_pipeline_duration_seconds`: Processing duration
- `dspy_extraction_confidence`: Confidence scores

### Logging

Structured JSON logging in production, colored console logs in development.

**Log Levels**:
- `DEBUG`: Detailed debugging information
- `INFO`: General operational messages
- `WARNING`: Warning messages
- `ERROR`: Error messages with stack traces

## Deployment

### Production Considerations

1. **Use gunicorn** with multiple workers:
   ```bash
   gunicorn api.main:app -w 4 -k uvicorn.workers.UvicornWorker
   ```

2. **Set appropriate resource limits** in Kubernetes/Docker

3. **Configure caching** with Redis for better performance

4. **Enable monitoring** with Prometheus and Grafana

5. **Set up auto-scaling** based on request volume

### Kubernetes Deployment

Example deployment configuration:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: dspy-service
spec:
  replicas: 3
  selector:
    matchLabels:
      app: dspy-service
  template:
    metadata:
      labels:
        app: dspy-service
    spec:
      containers:
      - name: dspy-service
        image: inspect-pro-dspy-service:latest
        ports:
        - containerPort: 8000
        env:
        - name: OPENAI_API_KEY
          valueFrom:
            secretKeyRef:
              name: dspy-secrets
              key: openai-api-key
```

## Troubleshooting

### Common Issues

**1. "OpenAI API key not configured"**
- Ensure `OPENAI_API_KEY` is set in your environment or `.env` file

**2. "Module 'dspy' has no attribute 'OpenAI'"**
- Upgrade dspy-ai: `pip install --upgrade dspy-ai`

**3. "Connection refused to database"**
- Check `DATABASE_URL` configuration
- Ensure PostgreSQL is running: `docker-compose ps`

**4. "Rate limit exceeded"**
- Implement request throttling
- Use caching to reduce API calls
- Consider using a cheaper model for development

## Contributing

1. Create a feature branch
2. Make your changes
3. Add tests for new functionality
4. Ensure all tests pass: `pytest`
5. Format code: `black .`
6. Submit a pull request

## License

[Your License Here]

## Support

For issues and questions:
- GitHub Issues: [link]
- Documentation: [link]
- Email: [email]

---

**Version**: 1.0.0
**Last Updated**: 2026-01-13
**Status**: Proof of Concept - Document Classifier Implemented
