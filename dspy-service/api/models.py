"""Pydantic models for API requests and responses"""

from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any


class AnalyzeInspectionFindingRequest(BaseModel):
    """Request model for analyzing a single inspection finding"""

    finding_description: str = Field(
        ...,
        description="Text describing the inspection finding",
        min_length=1,
        max_length=2000
    )
    finding_severity: str = Field(
        ...,
        description="Severity level",
        pattern="^(minor|moderate|major|critical)$"
    )
    area_name: str = Field(
        ...,
        description="Area or room where finding was observed",
        max_length=200
    )
    property_context: str = Field(
        ...,
        description="Property type and relevant context",
        max_length=500
    )


class AnalyzeInspectionFindingResponse(BaseModel):
    """Response model for inspection finding analysis"""

    requires_work_order: bool
    urgency_level: str
    work_order_category: str
    estimated_cost_range: str
    suggested_title: str
    suggested_description: str
    reasoning: str
    confidence: float = Field(
        default=0.0,
        description="Confidence score 0-1",
        ge=0.0,
        le=1.0
    )
    processing_time_ms: Optional[float] = None


class ExtractWorkOrderFromDocumentRequest(BaseModel):
    """Request model for extracting work order from document"""

    document_text: str = Field(
        ...,
        description="Full text content from document",
        min_length=1,
        max_length=10000
    )
    document_type: str = Field(
        ...,
        description="Type of document",
        pattern="^(quote|maintenance_report|tenant_request|invoice|inspection_report|email|unknown)$"
    )


class ExtractWorkOrderFromDocumentResponse(BaseModel):
    """Response model for document work order extraction"""

    is_work_order_candidate: bool
    title: str
    description: str
    category: str
    priority: str
    estimated_cost: float
    contractor_name: str
    scheduled_date: str
    extracted_items: List[str]
    extracted_data: Optional[Dict[str, Any]] = None # Added for generic extraction
    confidence: float = Field(
        description="Confidence score 0-1",
        ge=0.0,
        le=1.0
    )
    processing_time_ms: Optional[float] = None

class KnowledgeHealthCheckResponse(BaseModel):
    """Response model for knowledge source health check scan"""
    total_scanned: int
    healthy: int
    at_risk: int
    critical: int
    updates: List[Dict[str, Any]]
