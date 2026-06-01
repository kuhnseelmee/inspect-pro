"""
Unit tests for DocumentClassifier module.

Tests the document classification functionality using mock LLMs
and real examples to validate module behavior.
"""

import pytest
import dspy
from unittest.mock import Mock, patch

from modules.classifier import (
    DocumentClassifier,
    EnhancedDocumentClassifier,
    classify_document
)


# Sample documents for testing
SAMPLE_LEASE = """
RESIDENTIAL LEASE AGREEMENT

This Residential Lease Agreement ("Lease") is made and entered into on January 1, 2024,
by and between John Doe ("Landlord") and Jane Smith ("Tenant").

PROPERTY: The Landlord hereby leases to the Tenant the premises located at:
123 Main Street, Apartment 4B, Anytown, ST 12345

RENT: Tenant agrees to pay rent in the amount of $1,500.00 per month.

TERM: The term of this Lease shall be for one (1) year commencing on January 1, 2024
and ending on December 31, 2024.
"""

SAMPLE_CONTRACT = """
SERVICE CONTRACT

This Service Contract is entered into as of March 15, 2024, by and between
ABC Services LLC ("Service Provider") and XYZ Corporation ("Client").

SCOPE OF SERVICES: Service Provider agrees to provide the following services:
1. Monthly property maintenance
2. Emergency repairs within 24 hours
3. Quarterly inspections

COMPENSATION: Client shall pay Service Provider a total fee of $5,000.00
per month for the services rendered under this Agreement.
"""

SAMPLE_INSPECTION_REPORT = """
PROPERTY INSPECTION REPORT

Inspection Date: February 10, 2024
Property Address: 456 Oak Avenue, Anytown, ST 12345
Inspector: Michael Johnson, Certified Property Inspector

INSPECTION FINDINGS:

Kitchen:
- DEFECT: Leak detected under sink
- CONDITION: Fair - minor wear on cabinets

Bathroom:
- CONDITION: Good - recently renovated
- NO DEFECTS FOUND

Electrical System:
- CONDITION: Satisfactory
- RECOMMENDATION: Update circuit breaker panel within 2 years
"""


@pytest.fixture
def mock_dspy_predictor():
    """
    Fixture to mock DSPy predictor for testing without API calls.

    This allows testing the module logic without making actual LLM API calls.
    """

    class MockPrediction:
        def __init__(self, document_type, confidence, reasoning):
            self.document_type = document_type
            self.confidence = str(confidence)
            self.reasoning = reasoning

    with patch('dspy.ChainOfThought') as mock_cot:
        mock_instance = Mock()
        mock_cot.return_value = mock_instance

        def mock_call(document_text, available_document_types):
            # Simple keyword-based classification for testing
            text_lower = document_text.lower()

            if "lease" in text_lower or "tenant" in text_lower:
                return MockPrediction("lease", 0.95, "Document contains lease-specific terms")
            elif "service" in text_lower or "contractor" in text_lower:
                return MockPrediction("contract", 0.85, "Document contains contract language")
            elif "inspection" in text_lower or "defect" in text_lower:
                return MockPrediction("inspection_report", 0.90, "Document appears to be an inspection report")
            else:
                return MockPrediction("contract", 0.50, "Default classification")

        mock_instance.side_effect = mock_call
        yield mock_instance


class TestDocumentClassifier:
    """Tests for the basic DocumentClassifier."""

    def test_classifier_initialization(self):
        """Test that classifier initializes correctly."""
        classifier = DocumentClassifier()
        assert classifier is not None
        assert hasattr(classifier, 'classify')

    def test_classify_lease_document(self, mock_dspy_predictor):
        """Test classification of a lease document."""
        classifier = DocumentClassifier()

        result = classifier(
            document_text=SAMPLE_LEASE,
            available_document_types=["contract", "lease", "inspection_report"]
        )

        assert result.document_type == "lease"
        assert 0.0 <= result.confidence <= 1.0
        assert result.confidence > 0.7  # Should be confident
        assert isinstance(result.reasoning, str)
        assert len(result.reasoning) > 0

    def test_classify_inspection_report(self, mock_dspy_predictor):
        """Test classification of an inspection report."""
        classifier = DocumentClassifier()

        result = classifier(
            document_text=SAMPLE_INSPECTION_REPORT,
            available_document_types=["contract", "lease", "inspection_report"]
        )

        assert result.document_type == "inspection_report"
        assert result.confidence > 0.7

    def test_classify_contract(self, mock_dspy_predictor):
        """Test classification of a contract document."""
        classifier = DocumentClassifier()

        result = classifier(
            document_text=SAMPLE_CONTRACT,
            available_document_types=["contract", "lease", "inspection_report"]
        )

        assert result.document_type == "contract"
        assert result.confidence > 0.7

    def test_truncation_of_long_documents(self, mock_dspy_predictor):
        """Test that long documents are properly truncated."""
        classifier = DocumentClassifier()

        # Create a very long document
        long_document = "Test content " * 1000  # > 2000 characters

        result = classifier(
            document_text=long_document,
            available_document_types=["contract", "lease"]
        )

        # Check truncation metadata
        assert hasattr(result, 'truncated_length')
        assert result.truncated_length <= 2000

    def test_confidence_clamping(self, mock_dspy_predictor):
        """Test that confidence values are clamped to [0, 1]."""
        classifier = DocumentClassifier()

        # The mock already returns valid values, but test the clamping logic
        result = classifier(
            document_text=SAMPLE_LEASE,
            available_document_types=["contract", "lease"]
        )

        assert 0.0 <= result.confidence <= 1.0

    def test_invalid_document_type_handling(self, mock_dspy_predictor):
        """Test handling of invalid document types from LLM."""

        class InvalidMockPrediction:
            document_type = "invalid_type"
            confidence = "0.8"
            reasoning = "Test"

        mock_dspy_predictor.side_effect = lambda *args, **kwargs: InvalidMockPrediction()

        classifier = DocumentClassifier()
        result = classifier(
            document_text=SAMPLE_LEASE,
            available_document_types=["contract", "lease"]
        )

        # Should fallback to first available type
        assert result.document_type in ["contract", "lease"]
        assert result.confidence <= 0.5  # Low confidence for fallback

    def test_empty_document_handling(self, mock_dspy_predictor):
        """Test behavior with minimal document content."""
        classifier = DocumentClassifier()

        result = classifier(
            document_text="Document",
            available_document_types=["contract", "lease"]
        )

        # Should still return a classification
        assert result.document_type in ["contract", "lease"]
        assert isinstance(result.confidence, float)


class TestEnhancedDocumentClassifier:
    """Tests for the EnhancedDocumentClassifier."""

    def test_enhanced_classifier_with_alternatives(self, mock_dspy_predictor):
        """Test that enhanced classifier provides alternatives."""
        classifier = EnhancedDocumentClassifier()

        result = classifier(
            document_text=SAMPLE_LEASE,
            available_document_types=["contract", "lease", "inspection_report"],
            include_alternatives=True
        )

        assert result.document_type == "lease"
        assert hasattr(result, 'alternatives')
        assert isinstance(result.alternatives, list)
        assert len(result.alternatives) == 0  # High confidence, no alternatives

    def test_structural_indicators(self, mock_dspy_predictor):
        """Test structural analysis of documents."""
        classifier = EnhancedDocumentClassifier()

        result = classifier(
            document_text=SAMPLE_LEASE,
            available_document_types=["contract", "lease"],
            include_alternatives=True
        )

        assert hasattr(result, 'structural_indicators')
        assert isinstance(result.structural_indicators, dict)

        indicators = result.structural_indicators
        assert 'has_signature_line' in indicators
        assert 'has_amounts' in indicators
        assert indicators['has_amounts'] is True  # $1,500 in sample

    def test_alternatives_for_low_confidence(self, mock_dspy_predictor):
        """Test that alternatives are provided when confidence is low."""

        class LowConfidenceMock:
            document_type = "contract"
            confidence = "0.6"
            reasoning = "Uncertain classification"

        mock_dspy_predictor.side_effect = lambda *args, **kwargs: LowConfidenceMock()

        classifier = EnhancedDocumentClassifier()
        result = classifier(
            document_text=SAMPLE_LEASE,
            available_document_types=["contract", "lease", "inspection_report"],
            include_alternatives=True
        )

        # Should have alternatives when confidence < 0.9
        assert len(result.alternatives) > 0

    def test_no_alternatives_for_high_confidence(self, mock_dspy_predictor):
        """Test that alternatives are not included for high confidence."""

        class HighConfidenceMock:
            document_type = "lease"
            confidence = "0.95"
            reasoning = "Clear lease document"

        mock_dspy_predictor.side_effect = lambda *args, **kwargs: HighConfidenceMock()

        classifier = EnhancedDocumentClassifier()
        result = classifier(
            document_text=SAMPLE_LEASE,
            available_document_types=["contract", "lease"],
            include_alternatives=True
        )

        # Should have minimal or no alternatives for high confidence
        assert len(result.alternatives) <= 1


class TestConvenienceFunction:
    """Tests for the classify_document convenience function."""

    def test_convenience_function_basic(self, mock_dspy_predictor):
        """Test basic usage of convenience function."""
        result = classify_document(
            document_text=SAMPLE_LEASE,
            available_types=["contract", "lease", "inspection_report"],
            enhanced=False
        )

        assert isinstance(result, dict)
        assert 'document_type' in result
        assert 'confidence' in result
        assert 'reasoning' in result
        assert result['document_type'] == "lease"

    def test_convenience_function_enhanced(self, mock_dspy_predictor):
        """Test convenience function with enhanced mode."""
        result = classify_document(
            document_text=SAMPLE_LEASE,
            available_types=["contract", "lease"],
            enhanced=True
        )

        assert 'alternatives' in result
        assert 'structural_indicators' in result


@pytest.mark.integration
class TestClassifierIntegration:
    """
    Integration tests that require actual LLM API access.

    These tests are marked with @pytest.mark.integration and are
    skipped by default. Run with: pytest -m integration
    """

    @pytest.mark.skipif(
        "not config.getoption('--run-integration', default=False)",
        reason="Integration tests require --run-integration flag"
    )
    def test_real_llm_classification(self):
        """Test classification with real LLM (requires API key)."""
        import os

        if not os.getenv("OPENAI_API_KEY"):
            pytest.skip("OpenAI API key not configured")

        # Configure DSPy with real LLM
        dspy.settings.configure(
            lm=dspy.OpenAI(model="gpt-3.5-turbo", max_tokens=500)
        )

        classifier = DocumentClassifier()
        result = classifier(
            document_text=SAMPLE_LEASE,
            available_document_types=["contract", "lease", "inspection_report"]
        )

        # Verify result structure
        assert result.document_type in ["contract", "lease", "inspection_report"]
        assert 0.0 <= result.confidence <= 1.0
        assert len(result.reasoning) > 10
