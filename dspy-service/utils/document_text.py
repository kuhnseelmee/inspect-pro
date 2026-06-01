"""
Helpers for extracting text from uploaded documents.
"""

from io import BytesIO
from pathlib import Path
from typing import Tuple
from urllib.parse import urlparse

import httpx
from PyPDF2 import PdfReader
from docx import Document


def _extension_from_url(file_url: str) -> str:
    parsed = urlparse(file_url)
    return Path(parsed.path).suffix.lower()


def extract_text_from_pdf(content: bytes) -> str:
    reader = PdfReader(BytesIO(content))
    pages = []
    for page in reader.pages:
        page_text = page.extract_text() or ""
        pages.append(page_text)
    return "\n".join(pages)


def extract_text_from_docx(content: bytes) -> str:
    doc = Document(BytesIO(content))
    paragraphs = [para.text for para in doc.paragraphs if para.text]
    return "\n".join(paragraphs)


def extract_text_from_bytes(content: bytes, content_type: str, extension: str) -> str:
    content_type = (content_type or "").lower()
    if extension == ".pdf" or "pdf" in content_type:
        return extract_text_from_pdf(content)
    if extension == ".docx" or "wordprocessingml" in content_type:
        return extract_text_from_docx(content)
    if content_type.startswith("text/") or extension in {".txt", ".csv"}:
        return content.decode("utf-8", errors="ignore")
    raise ValueError("Unsupported document type for extraction.")


def fetch_document_text(file_url: str, timeout_seconds: int = 30) -> Tuple[str, int]:
    with httpx.Client(timeout=timeout_seconds) as client:
        response = client.get(file_url)
        response.raise_for_status()
        content_type = response.headers.get("content-type", "")
        extension = _extension_from_url(file_url)
        text = extract_text_from_bytes(response.content, content_type, extension)
        return text, len(response.content)
