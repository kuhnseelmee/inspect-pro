"""Module for extracting work order data from documents"""

import dspy
from signatures.document_signatures import ExtractWorkOrderFromDocument


class DocumentWorkOrderExtractor(dspy.Module):
    """Extract structured work order data from document text.

    Uses chain-of-thought reasoning to identify work order candidates
    and extract relevant details from various document types.
    """

    def __init__(self):
        super().__init__()
        self.predictor = dspy.ChainOfThought(ExtractWorkOrderFromDocument)

    def forward(self, document_text: str, document_type: str):
        """Extract work order data from document.

        Args:
            document_text: Full text content from document
            document_type: Type of document (quote, maintenance_report, etc.)

        Returns:
            dspy.Prediction with extracted work order data
        """
        # Truncate long documents for performance
        truncated_text = document_text[:8000] if len(document_text) > 8000 else document_text

        result = self.predictor(
            document_text=truncated_text,
            document_type=document_type
        )

        return dspy.Prediction(
            is_work_order_candidate=result.is_work_order_candidate,
            title=result.title if result.is_work_order_candidate else "",
            description=result.description if result.is_work_order_candidate else "",
            category=result.category,
            priority=result.priority,
            estimated_cost=result.estimated_cost,
            contractor_name=result.contractor_name,
            scheduled_date=result.scheduled_date,
            extracted_items=result.extracted_items,
            confidence=result.confidence
        )
