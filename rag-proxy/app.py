import asyncio
import traceback
import json
import os
import re
from datetime import datetime
from pathlib import Path
from time import time
from typing import Any, Dict, Optional

import httpx
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from lightrag.base import QueryParam
from lightrag.llm.openai import openai_complete_if_cache, openai_embed
from lightrag.utils import EmbeddingFunc
from raganything import RAGAnything, RAGAnythingConfig

SAFE_ID_RE = re.compile(r"^[a-zA-Z0-9-]+$")


def bool_from_env(name: str, default: bool) -> bool:
    value = os.getenv(name)
    if value is None:
        return default
    return value.strip().lower() in {"1", "true", "yes", "on"}


class Settings:
    def __init__(self) -> None:
        api_key = os.getenv("RAGANYTHING_API_KEY") or os.getenv("OPENAI_API_KEY")
        if not api_key:
            raise RuntimeError(
                "Missing RAGANYTHING_API_KEY (or OPENAI_API_KEY) for raganything."
            )

        self.api_key = api_key
        self.base_url = os.getenv("RAGANYTHING_BASE_URL") or os.getenv("OPENAI_BASE_URL")
        self.embedding_model = os.getenv(
            "RAGANYTHING_EMBEDDING_MODEL", "text-embedding-3-large"
        )
        self.embedding_dim = int(os.getenv("RAGANYTHING_EMBEDDING_DIM", "3072"))
        self.llm_model = os.getenv("RAGANYTHING_LLM_MODEL", "gpt-4o-mini")
        self.vision_model = os.getenv("RAGANYTHING_VISION_MODEL", "gpt-4o")
        self.parser = os.getenv("RAGANYTHING_PARSER", "mineru")
        self.parse_method = os.getenv("RAGANYTHING_PARSE_METHOD", "auto")
        self.storage_root = Path(
            os.getenv("RAGANYTHING_STORAGE_ROOT", "./rag_storage")
        ).resolve()
        self.output_root = Path(
            os.getenv("RAGANYTHING_OUTPUT_ROOT", "./rag_output")
        ).resolve()
        self.enable_image = bool_from_env("RAGANYTHING_ENABLE_IMAGE", True)
        self.enable_table = bool_from_env("RAGANYTHING_ENABLE_TABLE", True)
        self.enable_equation = bool_from_env("RAGANYTHING_ENABLE_EQUATION", True)
        self.global_index_id = os.getenv("RAGANYTHING_GLOBAL_INDEX_ID", "global")
        self.allowed_origins = [
            origin.strip()
            for origin in os.getenv(
                "RAGANYTHING_ALLOWED_ORIGINS", "http://localhost:5173"
            ).split(",")
            if origin.strip()
        ]

        self.storage_root.mkdir(parents=True, exist_ok=True)
        self.output_root.mkdir(parents=True, exist_ok=True)


class IngestRequest(BaseModel):
    document_id: str = Field(..., min_length=1)
    file_url: str = Field(..., min_length=1)
    file_name: Optional[str] = None
    force: bool = False
    document_meta: Dict[str, Any] = Field(default_factory=dict)


class QueryRequest(BaseModel):
    document_id: str = Field(..., min_length=1)
    query: str = Field(..., min_length=1)
    mode: str = "hybrid"
    options: Dict[str, Any] = Field(default_factory=dict)
    action: Optional[str] = None


class RAGManager:
    def __init__(self, settings: Settings) -> None:
        self.settings = settings
        self.instances: Dict[str, RAGAnything] = {}
        self.locks: Dict[str, asyncio.Lock] = {}

    def sanitize_id(self, document_id: str) -> str:
        if not SAFE_ID_RE.match(document_id):
            raise HTTPException(status_code=400, detail="Invalid document_id")
        return document_id

    def get_paths(self, document_id: str) -> Dict[str, Path]:
        safe_id = self.sanitize_id(document_id)
        working_dir = self.settings.storage_root / safe_id
        output_dir = self.settings.output_root / safe_id
        source_dir = working_dir / "source"
        return {
            "working_dir": working_dir,
            "output_dir": output_dir,
            "source_dir": source_dir,
        }

    def get_marker_dir(self, document_id: str) -> Path:
        paths = self.get_paths(document_id)
        return paths["working_dir"] / "ingested"

    def get_marker_path(self, index_id: str, source_document_id: str) -> Path:
        marker_dir = self.get_marker_dir(index_id)
        return marker_dir / f"{source_document_id}.json"

    def get_lock(self, document_id: str) -> asyncio.Lock:
        safe_id = self.sanitize_id(document_id)
        if safe_id not in self.locks:
            self.locks[safe_id] = asyncio.Lock()
        return self.locks[safe_id]

    def create_rag(self, working_dir: Path) -> RAGAnything:
        config = RAGAnythingConfig(
            working_dir=str(working_dir),
            parser=self.settings.parser,
            parse_method=self.settings.parse_method,
            enable_image_processing=self.settings.enable_image,
            enable_table_processing=self.settings.enable_table,
            enable_equation_processing=self.settings.enable_equation,
        )

        def llm_model_func(prompt, system_prompt=None, history_messages=None, **kwargs):
            return openai_complete_if_cache(
                self.settings.llm_model,
                prompt,
                system_prompt=system_prompt,
                history_messages=history_messages or [],
                api_key=self.settings.api_key,
                base_url=self.settings.base_url,
                **kwargs,
            )

        def vision_model_func(
            prompt,
            system_prompt=None,
            history_messages=None,
            image_data=None,
            messages=None,
            **kwargs,
        ):
            if messages:
                return openai_complete_if_cache(
                    self.settings.vision_model,
                    "",
                    system_prompt=None,
                    history_messages=[],
                    messages=messages,
                    api_key=self.settings.api_key,
                    base_url=self.settings.base_url,
                    **kwargs,
                )
            if image_data:
                return openai_complete_if_cache(
                    self.settings.vision_model,
                    "",
                    system_prompt=None,
                    history_messages=[],
                    messages=[
                        {"role": "system", "content": system_prompt}
                        if system_prompt
                        else None,
                        {
                            "role": "user",
                            "content": [
                                {"type": "text", "text": prompt},
                                {
                                    "type": "image_url",
                                    "image_url": {
                                        "url": f"data:image/jpeg;base64,{image_data}"
                                    },
                                },
                            ],
                        },
                    ],
                    api_key=self.settings.api_key,
                    base_url=self.settings.base_url,
                    **kwargs,
                )
            return llm_model_func(prompt, system_prompt, history_messages, **kwargs)

        embedding_func = EmbeddingFunc(
            embedding_dim=self.settings.embedding_dim,
            max_token_size=8192,
            func=lambda texts: openai_embed(
                texts,
                model=self.settings.embedding_model,
                api_key=self.settings.api_key,
                base_url=self.settings.base_url,
            ),
        )

        rag = RAGAnything(
            config=config,
            llm_model_func=llm_model_func,
            vision_model_func=vision_model_func,
            embedding_func=embedding_func,
        )
        rag.verify_parser_installation_once()
        return rag

    async def get_rag(self, document_id: str) -> RAGAnything:
        safe_id = self.sanitize_id(document_id)
        if safe_id in self.instances:
            return self.instances[safe_id]

        paths = self.get_paths(safe_id)
        paths["working_dir"].mkdir(parents=True, exist_ok=True)
        paths["output_dir"].mkdir(parents=True, exist_ok=True)
        paths["source_dir"].mkdir(parents=True, exist_ok=True)

        rag = self.create_rag(paths["working_dir"])
        self.instances[safe_id] = rag
        return rag

    def is_ingested(self, document_id: str) -> bool:
        if document_id == self.settings.global_index_id:
            marker_dir = self.get_marker_dir(document_id)
            return marker_dir.exists() and any(marker_dir.iterdir())

        marker_path = self.get_marker_path(document_id, document_id)
        return marker_path.exists()

    async def download_file(self, file_url: str, dest_path: Path) -> None:
        print(f"Downloading document from: {file_url}")
        async with httpx.AsyncClient(timeout=300.0, follow_redirects=True) as client:
            try:
                async with client.stream("GET", file_url) as response:
                    if response.status_code >= 400:
                        error_text = await response.aread()
                        print(f"Failed to download document. Status: {response.status_code}, Error: {error_text.decode()}")
                        raise HTTPException(
                            status_code=400,
                            detail=f"Failed to download document: {response.status_code}. {error_text.decode()}",
                        )
                    with dest_path.open("wb") as handle:
                        async for chunk in response.aiter_bytes():
                            handle.write(chunk)
                print(f"Successfully downloaded to: {dest_path}")
            except Exception as e:
                print(f"Error downloading file: {str(e)}")
                if isinstance(e, HTTPException):
                    raise
                raise HTTPException(status_code=500, detail=f"Download error: {str(e)}")

    def resolve_file_path(self, source_dir: Path, file_name: str) -> Path:
        safe_name = Path(file_name).name
        if not safe_name:
            raise HTTPException(status_code=400, detail="Invalid file_name")
        return source_dir / safe_name

    async def ingest(self, payload: IngestRequest) -> Dict[str, Any]:
        paths = self.get_paths(payload.document_id)

        paths["working_dir"].mkdir(parents=True, exist_ok=True)
        paths["output_dir"].mkdir(parents=True, exist_ok=True)
        paths["source_dir"].mkdir(parents=True, exist_ok=True)

        primary_marker = self.get_marker_path(payload.document_id, payload.document_id)
        global_marker = None
        if self.settings.global_index_id != payload.document_id:
            global_marker = self.get_marker_path(
                self.settings.global_index_id, payload.document_id
            )

        if not payload.force:
            if primary_marker.exists() and (not global_marker or global_marker.exists()):
                return {"success": True, "skipped": True}

        file_name = payload.file_name or Path(payload.file_url).name or "document"
        file_path = self.resolve_file_path(paths["source_dir"], file_name)

        await self.download_file(payload.file_url, file_path)

        start_time = time()
        results = {}

        primary_result = await self.ingest_index(
            index_id=payload.document_id,
            source_document_id=payload.document_id,
            file_path=file_path,
            file_url=payload.file_url,
            file_name=file_name,
            document_meta=payload.document_meta,
            force=payload.force,
        )
        results[payload.document_id] = primary_result

        if self.settings.global_index_id != payload.document_id:
            global_result = await self.ingest_index(
                index_id=self.settings.global_index_id,
                source_document_id=payload.document_id,
                file_path=file_path,
                file_url=payload.file_url,
                file_name=file_name,
                document_meta=payload.document_meta,
                force=payload.force,
            )
            results[self.settings.global_index_id] = global_result

        return {
            "success": True,
            "results": results,
            "processing_time_ms": int((time() - start_time) * 1000),
        }

    async def ingest_index(
        self,
        index_id: str,
        source_document_id: str,
        file_path: Path,
        file_url: str,
        file_name: str,
        document_meta: Dict[str, Any],
        force: bool,
    ) -> Dict[str, Any]:
        marker_path = self.get_marker_path(index_id, source_document_id)
        if marker_path.exists() and not force:
            return {"success": True, "skipped": True}

        marker_path.parent.mkdir(parents=True, exist_ok=True)

        rag = await self.get_rag(index_id)
        lock = self.get_lock(index_id)

        async with lock:
            await rag.process_document_complete(
                file_path=str(file_path),
                output_dir=str(self.get_paths(index_id)["output_dir"]),
                parse_method=self.settings.parse_method,
            )

        marker_payload = {
            "index_id": index_id,
            "source_document_id": source_document_id,
            "file_url": file_url,
            "file_name": file_name,
            "file_path": str(file_path),
            "document_meta": document_meta,
            "ingested_at": time(),
        }
        marker_path.write_text(json.dumps(marker_payload, indent=2))

        return {"success": True, "skipped": False}

    async def query(self, payload: QueryRequest) -> Dict[str, Any]:
        if not self.is_ingested(payload.document_id):
            raise HTTPException(
                status_code=400, detail="Document is not ingested yet."
            )

        rag = await self.get_rag(payload.document_id)
        if payload.action == "search":
            return await self.query_search(rag, payload)

        result = await rag.aquery(payload.query, mode=payload.mode)

        if isinstance(result, dict):
            answer = result.get("answer") or result.get("result") or str(result)
            sources = result.get("sources") or []
            confidence = result.get("confidence")
        else:
            answer = str(result)
            sources = []
            confidence = None

        return {
            "success": True,
            "answer": answer,
            "confidence": confidence,
            "sources": sources,
        }

    async def query_search(self, rag: RAGAnything, payload: QueryRequest) -> Dict[str, Any]:
        param = QueryParam(mode=payload.mode or "mix")
        if "top_k" in payload.options:
            param.top_k = int(payload.options["top_k"])
        if "chunk_top_k" in payload.options:
            param.chunk_top_k = int(payload.options["chunk_top_k"])

        filters = payload.options.get("filters", {}) if payload.options else {}
        filter_types = set(filters.get("document_types", []) or [])
        filter_related = set(filters.get("related_entities", []) or [])
        date_from = filters.get("date_from")
        date_to = filters.get("date_to")

        result = await rag.lightrag.aquery_data(payload.query, param)
        data = result.get("data", {}) if isinstance(result, dict) else {}
        chunks = data.get("chunks", [])

        marker_map = self.load_marker_map(payload.document_id)
        keywords = result.get("metadata", {}).get("keywords", {}) if isinstance(result, dict) else {}
        highlighted_terms = (keywords.get("high_level") or []) + (keywords.get("low_level") or [])

        results = []
        seen_documents = set()
        for chunk in chunks:
            file_path = chunk.get("file_path")
            marker = marker_map.get(file_path)
            document_id = marker.get("source_document_id") if marker else None
            if document_id and document_id in seen_documents:
                continue
            if document_id:
                seen_documents.add(document_id)

            document_meta = marker.get("document_meta") if marker else {}
            if filter_types and document_meta.get("document_type") not in filter_types:
                continue
            if filter_related and document_meta.get("related_entity_id") not in filter_related:
                continue
            if date_from or date_to:
                created_at = document_meta.get("created_date")
                if not created_at:
                    continue
                try:
                    created_dt = datetime.fromisoformat(created_at.replace("Z", "+00:00"))
                except ValueError:
                    continue
                if date_from:
                    start_dt = datetime.fromisoformat(date_from)
                    if created_dt < start_dt:
                        continue
                if date_to:
                    end_dt = datetime.fromisoformat(date_to)
                    if created_dt > end_dt:
                        continue

            document_payload = {"id": document_id} if document_id else None
            if document_payload is not None and document_meta:
                document_payload.update(document_meta)

            results.append({
                "document_id": document_id or chunk.get("chunk_id"),
                "document": document_payload,
                "context_snippet": chunk.get("content"),
                "highlighted_terms": highlighted_terms[:5],
            })

        return {
            "success": True,
            "results": results,
            "query_suggestions": [],
            "has_typos": False,
            "search_summary": "",
        }

    def load_marker_map(self, document_id: str) -> Dict[str, Dict[str, Any]]:
        marker_dir = self.get_marker_dir(document_id)
        if not marker_dir.exists():
            return {}

        markers = {}
        for marker_path in marker_dir.glob("*.json"):
            try:
                marker_data = json.loads(marker_path.read_text())
            except json.JSONDecodeError:
                continue
            file_path = marker_data.get("file_path")
            if file_path:
                markers[file_path] = marker_data
        return markers

    async def shutdown(self) -> None:
        if not self.instances:
            return
        await asyncio.gather(
            *[instance.finalize_storages() for instance in self.instances.values()]
        )


settings = Settings()
manager = RAGManager(settings)

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health_check() -> Dict[str, Any]:
    return {
        "status": "ok",
        "parser": settings.parser,
        "storage_root": str(settings.storage_root),
        "output_root": str(settings.output_root),
    }


@app.post("/ingest")
async def ingest_document(payload: IngestRequest) -> Dict[str, Any]:
    try:
        result = await manager.ingest(payload)
        return result
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@app.post("/query")
async def query_document(payload: QueryRequest) -> Dict[str, Any]:
    try:
        result = await manager.query(payload)
        return result
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@app.on_event("shutdown")
async def shutdown_event() -> None:
    await manager.shutdown()

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    print(f"ERROR: Unhandled exception: {str(exc)}")
    traceback.print_exc()
    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "error": str(exc),
            "traceback": traceback.format_exc()
        }
    )
