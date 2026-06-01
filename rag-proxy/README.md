# RAG-Anything Local Proxy

This service wraps RAG-Anything for Inspect Pro and exposes simple HTTP endpoints
for ingestion and Q&A. It is intended for local development and document
processing.

## Setup

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

## Environment

Required:

```
RAGANYTHING_API_KEY=your_openai_api_key
```

Optional:

```
RAGANYTHING_BASE_URL=https://api.openai.com/v1
RAGANYTHING_PARSER=mineru
RAGANYTHING_PARSE_METHOD=auto
RAGANYTHING_STORAGE_ROOT=./rag_storage
RAGANYTHING_OUTPUT_ROOT=./rag_output
RAGANYTHING_ALLOWED_ORIGINS=http://localhost:5173
RAGANYTHING_GLOBAL_INDEX_ID=global
RAGANYTHING_EMBEDDING_MODEL=text-embedding-3-large
RAGANYTHING_EMBEDDING_DIM=3072
RAGANYTHING_LLM_MODEL=gpt-4o-mini
RAGANYTHING_VISION_MODEL=gpt-4o
```

Note: Office document parsing requires LibreOffice installed on the host.

## Run

```bash
uvicorn app:app --reload --port 8001
```

## Frontend configuration

Set the proxy URL in the Inspect Pro frontend `.env`:

```
VITE_RAG_PROXY_URL=http://localhost:8001
```

## Endpoints

- `GET /health`
- `POST /ingest` with `{ document_id, file_url, file_name?, document_meta?, force? }`
- `POST /query` with `{ document_id, query, mode?, options? }`
