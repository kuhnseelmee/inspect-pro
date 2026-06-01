"""
Document Classifier Module

Classifies incoming documents into predefined types to determine
the appropriate processing pipeline and extraction strategy.
"""

import dspy
from typing import Dict, List
import json

from signatures.document_signatures import DocumentClassification


class DocumentClassifier(dspy.Module):
    """
    Classifies documents based on their content and structure.

    This module uses DSPy's ChainOfThought predictor to analyze document
    text and classify it into one of the known document types. The classification
    guides downstream processing decisions.

    Attributes:
        classify: DSPy predictor for document classification
    """

    def __init__(self):
        """Initialize the document classifier with a ChainOfThought predictor."""
        super().__init__()
        self.classify = dspy.ChainOfThought(DocumentClassification)

    def forward(
        self,
        document_text: str,
        available_document_types: List[str]
    ) -> dspy.Prediction:
        """
        Classify a document based on its content.

        Args:
            document_text: Full or partial document text (first 2000 chars recommended)
            available_document_types: List of valid document type strings

        Returns:
            dspy.Prediction with:
                - document_type: str - Classified type from available types
                - confidence: float - Confidence score (0.0 to 1.0)
                - reasoning: str - Explanation of classification decision

        Example:
            >>> classifier = DocumentClassifier()
            >>> result = classifier(
            ...     document_text="RESIDENTIAL LEASE AGREEMENT...",
            ...     available_document_types=["contract", "lease", "inspection_report"]
            ... )
            >>> print(f"Type: {result.document_type}, Confidence: {result.confidence}")
            Type: lease, Confidence: 0.95
        """

        # Truncate document text to first 2000 characters for efficiency
        truncated_text = document_text[:2000]

        # Format available types as comma-separated string for the LLM
        types_str = ", ".join(available_document_types)

        # Invoke the DSPy predictor
        result = self.classify(
            document_text=truncated_text,
            available_document_types=types_str
        )

        # Parse and validate confidence score
        try:
            confidence_value = float(result.confidence)
            # Clamp confidence to valid range
            confidence_value = max(0.0, min(1.0, confidence_value))
        except (ValueError, TypeError):
            # Default to low confidence if parsing fails
            confidence_value = 0.5

        # Validate document type is in available types
        classified_type = result.document_type.lower().strip()
        if classified_type not in [dt.lower() for dt in available_document_types]:
            # Default to first available type if invalid
            classified_type = available_document_types[0]
            confidence_value = 0.3  # Low confidence for fallback

        return dspy.Prediction(
            document_type=classified_type,
            confidence=confidence_value,
            reasoning=result.reasoning,
            # Additional metadata for debugging
            raw_response=result,
            truncated_length=len(truncated_text)
        )


class EnhancedDocumentClassifier(dspy.Module):
    """
    Enhanced document classifier with additional features.

    Extends the basic classifier with:
    - Multi-class probability distribution
    - Secondary type suggestions
    - Structural analysis indicators
    """

    def __init__(self):
        super().__init__()
        self.classify = dspy.ChainOfThought(DocumentClassification)

    def forward(
        self,
        document_text: str,
        available_document_types: List[str],
        include_alternatives: bool = True
    ) -> dspy.Prediction:
        """
        Classify document with additional insights.

        Args:
            document_text: Document text to classify
            available_document_types: Valid document type options
            include_alternatives: Whether to include alternative classifications

        Returns:
            dspy.Prediction with primary classification plus alternatives
        """

        truncated_text = document_text[:2000]
        types_str = ", ".join(available_document_types)

        # Get primary classification
        result = self.classify(
            document_text=truncated_text,
            available_document_types=types_str
        )

        confidence_value = self._parse_confidence(result.confidence)
        classified_type = self._validate_type(
            result.document_type,
            available_document_types
        )

        # Extract structural indicators from document
        structural_indicators = self._analyze_structure(document_text)

        prediction_data = {
            "document_type": classified_type,
            "confidence": confidence_value,
            "reasoning": result.reasoning,
            "structural_indicators": structural_indicators,
            "alternatives": []
        }

        # Add alternative classifications if confidence is not very high
        if include_alternatives and confidence_value < 0.9:
            prediction_data["alternatives"] = self._suggest_alternatives(
                document_text,
                classified_type,
                available_document_types
            )

        return dspy.Prediction(**prediction_data)

    def _parse_confidence(self, confidence_str: str) -> float:
        """Parse confidence string to float with validation."""
        try:
            value = float(confidence_str)
            return max(0.0, min(1.0, value))
        except (ValueError, TypeError):
            return 0.5

    def _validate_type(
        self,
        classified_type: str,
        available_types: List[str]
    ) -> str:
        """Validate classified type against available types."""
        classified_lower = classified_type.lower().strip()
        available_lower = [t.lower() for t in available_types]

        if classified_lower in available_lower:
            return classified_lower
        return available_types[0]  # Fallback to first type

    def _analyze_structure(self, document_text: str) -> Dict[str, bool]:
        """Analyze document structure for additional signals."""
        text_lower = document_text.lower()

        return {
            "has_signature_line": "signature" in text_lower or "signed" in text_lower,
            "has_date_field": "date:" in text_lower or "dated" in text_lower,
            "has_parties_section": "party" in text_lower or "between" in text_lower,
            "has_terms_section": "terms" in text_lower or "conditions" in text_lower,
            "has_amounts": "$" in document_text or "amount" in text_lower,
            "has_addresses": any(
                indicator in text_lower
                for indicator in ["street", "avenue", "road", "suite", "apt"]
            ),
            "is_structured_form": (
                document_text.count(":") > 10 or
                document_text.count("___") > 5
            )
        }

    def _suggest_alternatives(
        self,
        document_text: str,
        primary_type: str,
        available_types: List[str]
    ) -> List[Dict[str, any]]:
        """
        Suggest alternative document types with reasoning.

        This is a heuristic-based approach for now, but could be
        enhanced with a separate DSPy module in the future.
        """
        text_lower = document_text.lower()
        alternatives = []

        # Simple keyword-based alternative suggestions
        type_keywords = {
            "contract": ["agreement", "contract", "party", "obligation"],
            "lease": ["lease", "tenant", "landlord", "rent", "premises"],
            "inspection_report": ["inspection", "defect", "condition", "report"],
            "form_18a": ["form 18a", "tenancy agreement", "residential"],
            "ndis_document": ["ndis", "participant", "support plan", "disability"],
            "welcome_pack": ["welcome", "orientation", "introduction"],
        }

        for doc_type, keywords in type_keywords.items():
            if doc_type.lower() != primary_type.lower() and doc_type in available_types:
                keyword_matches = sum(
                    1 for keyword in keywords if keyword in text_lower
                )
                if keyword_matches > 0:
                    confidence = min(0.8, keyword_matches * 0.2)
                    alternatives.append({
                        "document_type": doc_type,
                        "confidence": confidence,
                        "reason": f"Found {keyword_matches} matching keywords"
                    })

        # Sort by confidence and return top 2
        alternatives.sort(key=lambda x: x["confidence"], reverse=True)
        return alternatives[:2]


# Convenience function for quick classification
def classify_document(
    document_text: str,
    available_types: List[str],
    enhanced: bool = False
) -> Dict[str, any]:
    """
    Convenience function to classify a document.

    Args:
        document_text: Text content of the document
        available_types: List of valid document types
        enhanced: Whether to use enhanced classifier with alternatives

    Returns:
        Dictionary with classification results

    Example:
        >>> result = classify_document(
        ...     document_text="LEASE AGREEMENT...",
        ...     available_types=["contract", "lease", "inspection_report"]
        ... )
        >>> print(result["document_type"])
        lease
    """
    classifier_cls = EnhancedDocumentClassifier if enhanced else DocumentClassifier
    classifier = classifier_cls()

    result = classifier(
        document_text=document_text,
        available_document_types=available_types
    )

    # Convert DSPy Prediction to dict
    return {
        "document_type": result.document_type,
        "confidence": result.confidence,
        "reasoning": result.reasoning,
        **({
            "alternatives": result.get("alternatives", []),
            "structural_indicators": result.get("structural_indicators", {})
        } if enhanced else {})
    }
