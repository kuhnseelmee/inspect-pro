"""
API routes for DSPy service endpoints.

Provides REST API endpoints for document processing operations.
"""

from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, Field, validator
from typing import List, Optional, Dict
import time
import logging
import json

from config.settings import settings
from modules.classifier import DocumentClassifier, EnhancedDocumentClassifier
from modules.field_extractor import FieldExtractor
from modules.inspection_analyzer import InspectionFindingAnalyzer
from modules.document_extractor import DocumentWorkOrderExtractor
from utils.document_text import fetch_document_text
from api.models import (
    AnalyzeInspectionFindingRequest,
    AnalyzeInspectionFindingResponse,
    ExtractWorkOrderFromDocumentRequest,
    ExtractWorkOrderFromDocumentResponse,
    KnowledgeHealthCheckResponse
)

logger = logging.getLogger(__name__)

router = APIRouter()


# Request/Response Models
class ClassifyDocumentRequest(BaseModel):
    """Request model for document classification."""

    document_text: str = Field(
        ...,
        description="Document text content (full or partial)",
        min_length=10,
        max_length=100000
    )
    available_document_types: Optional[List[str]] = Field(
        default=None,
        description="List of document types to classify into. If not provided, uses default types."
    )
    enhanced: bool = Field(
        default=False,
        description="Use enhanced classifier with alternative suggestions"
    )

    @validator('document_text')
    def validate_document_text(cls, v):
        """Validate document text is not just whitespace."""
        if not v.strip():
            raise ValueError("Document text cannot be empty or just whitespace")
        return v


class ClassifyDocumentResponse(BaseModel):
    """Response model for document classification."""

    document_type: str = Field(..., description="Classified document type")
    confidence: float = Field(..., description="Classification confidence (0.0 to 1.0)")
    reasoning: str = Field(..., description="Explanation of classification decision")
    alternatives: Optional[List[Dict]] = Field(
        default=None,
        description="Alternative classifications (if enhanced mode)"
    )
    structural_indicators: Optional[Dict[str, bool]] = Field(
        default=None,
        description="Document structure analysis (if enhanced mode)"
    )
    processing_time_ms: float = Field(..., description="Processing time in milliseconds")


class ExtractFormDataRequest(BaseModel):
    """Request model for form data extraction."""

    submission_id: Optional[str] = Field(
        default=None,
        description="Form submission ID (optional for direct calls)"
    )
    template_id: str = Field(
        ...,
        description="Template ID used for extraction"
    )
    file_url: Optional[str] = Field(
        default=None,
        description="Public URL to the uploaded document"
    )
    document_text: Optional[str] = Field(
        default=None,
        description="Raw document text (if already extracted)"
    )
    template_name: Optional[str] = Field(
        default=None,
        description="Template name for context"
    )
    extraction_schema: Dict = Field(
        ...,
        description="Extraction schema containing fields array"
    )
    extraction_prompt: Optional[str] = Field(
        default=None,
        description="Optional extraction prompt to guide the model"
    )


class ExtractFormDataResponse(BaseModel):
    """Response model for form data extraction."""

    success: bool = Field(..., description="Whether extraction completed successfully")
    submission_id: Optional[str] = Field(default=None, description="Submission ID")
    template_id: str = Field(..., description="Template ID used for extraction")
    extracted_data: Dict = Field(..., description="Extracted field values")
    confidence: float = Field(..., description="Overall extraction confidence (0.0 to 1.0)")
    errors: List[str] = Field(default_factory=list, description="Extraction errors or warnings")
    processing_time_ms: float = Field(..., description="Processing time in milliseconds")


# Initialize classifiers (singletons)
_standard_classifier = None
_enhanced_classifier = None
_field_extractor = None
_inspection_analyzer = None
_document_extractor = None


def get_classifier(enhanced: bool = False):
    """Get classifier instance (singleton pattern)."""
    global _standard_classifier, _enhanced_classifier

    if enhanced:
        if _enhanced_classifier is None:
            _enhanced_classifier = EnhancedDocumentClassifier()
        return _enhanced_classifier
    else:
        if _standard_classifier is None:
            _standard_classifier = DocumentClassifier()
        return _standard_classifier


def get_field_extractor():
    """Get field extractor instance (singleton pattern)."""
    global _field_extractor
    if _field_extractor is None:
        _field_extractor = FieldExtractor()
    return _field_extractor


def get_inspection_analyzer():
    """Get inspection analyzer instance (singleton pattern)."""
    global _inspection_analyzer
    if _inspection_analyzer is None:
        _inspection_analyzer = InspectionFindingAnalyzer()
    return _inspection_analyzer


def get_document_extractor():
    """Get document extractor instance (singleton pattern)."""
    global _document_extractor
    if _document_extractor is None:
        _document_extractor = DocumentWorkOrderExtractor()
    return _document_extractor


def _example_for_type(field_type: str) -> str:
    field_type = (field_type or "string").lower()
    if field_type == "date":
        return "2024-01-31"
    if field_type == "number":
        return "1234.56"
    if field_type == "boolean":
        return "true"
    if field_type == "array":
        return "item one, item two"
    return "Example value"


def _normalize_value(raw_value: str, field_type: str):
    if raw_value is None:
        return None
    text = str(raw_value).strip()
    if not text:
        return None

    field_type = (field_type or "string").lower()
    if field_type == "boolean":
        lowered = text.lower()
        if lowered in {"true", "yes", "y", "1"}:
            return True
        if lowered in {"false", "no", "n", "0"}:
            return False
        return None
    if field_type == "number":
        try:
            return float(text.replace(",", ""))
        except ValueError:
            return None
    if field_type == "array":
        if text.startswith("[") and text.endswith("]"):
            try:
                return json.loads(text)
            except json.JSONDecodeError:
                return [text]
        return [item.strip() for item in text.split(",") if item.strip()]
    return text


@router.post(
    "/classify-document",
    response_model=ClassifyDocumentResponse,
    status_code=status.HTTP_200_OK,
    summary="Classify a document",
    description="Classify a document into one of the available document types using DSPy"
)
async def classify_document(request: ClassifyDocumentRequest):
    """
    Classify a document based on its content.

    This endpoint uses DSPy's DocumentClassifier to analyze document text
    and determine the most appropriate document type.

    Args:
        request: ClassifyDocumentRequest with document text and options

    Returns:
        ClassifyDocumentResponse with classification results

    Raises:
        HTTPException: If classification fails

    Example:
        ```bash
        curl -X POST "http://localhost:8000/api/classify-document" \\
             -H "Content-Type: application/json" \\
             -d '{
               "document_text": "RESIDENTIAL LEASE AGREEMENT...",
               "available_document_types": ["contract", "lease", "inspection_report"]
             }'
        ```
    """
    start_time = time.time()

    try:
        # Get available document types
        doc_types = request.available_document_types or settings.document_types

        # Get appropriate classifier
        classifier = get_classifier(enhanced=request.enhanced)

        logger.info(
            f"Classifying document (length: {len(request.document_text)})",
            extra={
                "document_length": len(request.document_text),
                "available_types": doc_types,
                "enhanced": request.enhanced
            }
        )

        # Perform classification
        result = classifier(
            document_text=request.document_text,
            available_document_types=doc_types
        )

        # Calculate processing time
        processing_time = (time.time() - start_time) * 1000

        logger.info(
            f"Classification complete: {result.document_type}",
            extra={
                "document_type": result.document_type,
                "confidence": result.confidence,
                "processing_time_ms": processing_time
            }
        )

        # Build response
        response_data = {
            "document_type": result.document_type,
            "confidence": result.confidence,
            "reasoning": result.reasoning,
            "processing_time_ms": processing_time
        }

        # Add enhanced features if available
        if request.enhanced:
            response_data["alternatives"] = getattr(result, "alternatives", [])
            response_data["structural_indicators"] = getattr(
                result, "structural_indicators", {}
            )

        return ClassifyDocumentResponse(**response_data)

    except Exception as e:
        logger.error(
            f"Classification failed: {str(e)}",
            exc_info=True
        )
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Classification failed: {str(e)}"
        )


@router.get(
    "/document-types",
    response_model=Dict[str, List[str]],
    summary="Get available document types",
    description="Retrieve the list of available document types for classification"
)
async def get_document_types():
    """
    Get available document types.

    Returns:
        Dictionary with list of available document types

    Example:
        ```bash
        curl "http://localhost:8000/api/document-types"
        ```
    """
    return {
        "document_types": settings.document_types,
        "count": len(settings.document_types)
    }


@router.post(
    "/extract-form-data",
    response_model=ExtractFormDataResponse,
    status_code=status.HTTP_200_OK,
    summary="Extract structured data from a document",
    description="Extract form data using a DSPy field extraction pipeline"
)
async def extract_form_data(request: ExtractFormDataRequest):
    """
    Extract structured data from a document submission.
    """
    start_time = time.time()

    if not request.file_url and not request.document_text:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Missing file_url or document_text."
        )

    schema_fields = request.extraction_schema.get("fields")
    if not isinstance(schema_fields, list) or not schema_fields:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid extraction_schema: expected fields array."
        )

    try:
        document_text = request.document_text
        if not document_text:
            document_text, _ = fetch_document_text(
                request.file_url,
                timeout_seconds=settings.processing_timeout_seconds
            )

        if not document_text or len(document_text.strip()) < 10:
            raise ValueError("Document text extraction returned empty content.")

        extractor = get_field_extractor()
        extracted_data = {}
        errors: List[str] = []
        confidence_scores = []

        prompt_prefix = (request.extraction_prompt or "").strip()
        if prompt_prefix:
            prompt_prefix = f"{prompt_prefix}\n\n"

        for field in schema_fields:
            field_name = field.get("field_name")
            field_type = field.get("field_type", "string")
            field_description = field.get("description", "")
            required = bool(field.get("required"))

            if not field_name:
                errors.append("Encountered field with missing field_name in schema.")
                continue

            example_value = _example_for_type(field_type)
            if request.template_name:
                context = f"Template: {request.template_name}. {field_description}"
            else:
                context = field_description

            if prompt_prefix:
                context = f"{prompt_prefix}{context}".strip()

            result = extractor(
                document_text=document_text,
                field_name=field_name,
                field_description=context,
                field_type=field_type,
                field_example=example_value,
            )

            raw_value = getattr(result, "extracted_value", None)
            normalized_value = _normalize_value(raw_value, field_type)

            extracted_data[field_name] = normalized_value

            raw_confidence = getattr(result, "confidence", "0")
            try:
                confidence = max(0.0, min(1.0, float(raw_confidence)))
            except (ValueError, TypeError):
                confidence = 0.0
            confidence_scores.append(confidence)

            if required and normalized_value in (None, "", []):
                errors.append(f"Missing required field: {field_name}")

        overall_confidence = sum(confidence_scores) / max(len(confidence_scores), 1)
        processing_time = (time.time() - start_time) * 1000

        return ExtractFormDataResponse(
            success=True,
            submission_id=request.submission_id,
            template_id=request.template_id,
            extracted_data=extracted_data,
            confidence=overall_confidence,
            errors=errors,
            processing_time_ms=processing_time
        )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(
            f"Extraction failed: {str(e)}",
            exc_info=True
        )
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Extraction failed: {str(e)}"
        )


@router.post(
    "/analyze-inspection-finding",
    response_model=AnalyzeInspectionFindingResponse,
    status_code=status.HTTP_200_OK,
    summary="Analyze inspection finding for work order",
    description="Analyzes an inspection finding to determine if it requires a work order"
)
async def analyze_inspection_finding(request: AnalyzeInspectionFindingRequest):
    """
    Analyze inspection finding and generate work order recommendation.

    Args:
        request: AnalyzeInspectionFindingRequest with finding details

    Returns:
        AnalyzeInspectionFindingResponse with work order recommendation

    Raises:
        HTTPException: If analysis fails
    """
    start_time = time.time()

    try:
        analyzer = get_inspection_analyzer()

        result = analyzer(
            finding_description=request.finding_description,
            finding_severity=request.finding_severity,
            area_name=request.area_name,
            property_context=request.property_context
        )

        processing_time = (time.time() - start_time) * 1000

        return AnalyzeInspectionFindingResponse(
            requires_work_order=result.requires_work_order,
            urgency_level=result.urgency_level,
            work_order_category=result.work_order_category,
            estimated_cost_range=result.estimated_cost_range,
            suggested_title=result.suggested_title,
            suggested_description=result.suggested_description,
            reasoning=result.reasoning,
            confidence=0.85,  # TODO: Calculate actual confidence
            processing_time_ms=processing_time
        )

    except Exception as e:
        logger.error(f"Inspection finding analysis failed: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Analysis failed: {str(e)}"
        )


@router.post(
    "/extract-work-order",
    response_model=ExtractWorkOrderFromDocumentResponse,
    status_code=status.HTTP_200_OK,
    summary="Extract work order from document",
    description="Extracts structured work order details from document text"
)
async def extract_work_order(request: ExtractWorkOrderFromDocumentRequest):
    """
    Extract work order data from document.

    Args:
        request: ExtractWorkOrderFromDocumentRequest with document text

    Returns:
        ExtractWorkOrderFromDocumentResponse with extracted data

    Raises:
        HTTPException: If extraction fails
    """
    start_time = time.time()

    try:
        extractor = get_document_extractor()

        result = extractor(
            document_text=request.document_text,
            document_type=request.document_type
        )

        processing_time = (time.time() - start_time) * 1000

        return ExtractWorkOrderFromDocumentResponse(
            is_work_order_candidate=result.is_work_order_candidate,
            title=result.title,
            description=result.description,
            category=result.category,
            priority=result.priority,
            estimated_cost=result.estimated_cost,
            contractor_name=result.contractor_name,
            scheduled_date=result.scheduled_date,
            extracted_items=result.extracted_items,
            confidence=result.confidence,
            processing_time_ms=processing_time
        )

    except Exception as e:
        logger.error(f"Work order extraction failed: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Extraction failed: {str(e)}"
        )



@router.post(
    "/knowledge/scan-health",
    response_model=KnowledgeHealthCheckResponse,
    status_code=status.HTTP_200_OK,
    summary="Scan Knowledge Sources Health",
    description="Triggers a health check on all active knowledge sources"
)
async def scan_knowledge_health():
    """
    Scans all knowledge sources for health issues (missing embeddings, staleness).
    """
    from modules.health_monitor import KnowledgeHealthMonitor
    
    try:
        monitor = KnowledgeHealthMonitor()
        results = monitor.scan_knowledge_sources()
        return KnowledgeHealthCheckResponse(**results)
    except Exception as e:
        logger.error(f"Health scan failed: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Health scan failed: {str(e)}"
        )


@router.post(
    "/knowledge/proactive-search",
    status_code=status.HTTP_200_OK,
    summary="Run Proactive Search Automation",
    description="Analyzes QA sessions and triggers proactive search tasks for content gaps"
)
async def run_proactive_search(source_id: Optional[str] = None):
    """
    Runs proactive search automation.
    If source_id is provided, runs for that source.
    Otherwise, runs for all active sources.
    """
    from modules.proactive_search import ProactiveSearchAutomation
    from utils.supabase_client import get_supabase_client
    
    try:
        automation = ProactiveSearchAutomation()
        supabase = get_supabase_client()
        
        sources_to_process = []
        if source_id:
            sources_to_process = [{"id": source_id}]
        else:
            # Fetch all active sources
            res = supabase.table("knowledge_sources").select("id").eq("is_active", True).execute()
            sources_to_process = res.data
            
        results = []
        for source in sources_to_process:
            automation.run_proactive_search(source["id"])
            results.append(source["id"])
            
        return {"status": "success", "processed_sources": results}
        
    except Exception as e:
        logger.error(f"Proactive search failed: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Proactive search failed: {str(e)}"
        )
