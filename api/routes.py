"""API routes for DSPy service"""

from fastapi import APIRouter, HTTPException
from api.models import (
    AnalyzeInspectionFindingRequest,
    AnalyzeInspectionFindingResponse
)
from modules.inspection_analyzer import InspectionFindingAnalyzer
import time

router = APIRouter()

# Initialize analyzer (reuse across requests)
inspection_analyzer = InspectionFindingAnalyzer()


@router.post(
    "/api/analyze-inspection-finding",
    response_model=AnalyzeInspectionFindingResponse,
    summary="Analyze a single inspection finding",
    description="Analyzes an inspection finding to determine if it requires a work order"
)
async def analyze_inspection_finding(
    request: AnalyzeInspectionFindingRequest
) -> AnalyzeInspectionFindingResponse:
    """Analyze inspection finding and generate work order recommendation."""

    try:
        start_time = time.time()

        result = inspection_analyzer(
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
        raise HTTPException(
            status_code=500,
            detail=f"Analysis failed: {str(e)}"
        )
