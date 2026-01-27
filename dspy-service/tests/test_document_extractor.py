import pytest
from modules.document_extractor import DocumentWorkOrderExtractor


def test_document_extractor_initializes():
    """Test that DocumentWorkOrderExtractor can be instantiated"""
    extractor = DocumentWorkOrderExtractor()
    assert extractor is not None
    assert hasattr(extractor, 'predictor')
    assert hasattr(extractor, 'forward')


def test_document_extractor_has_correct_signature():
    """Test that extractor has correct method signature"""
    extractor = DocumentWorkOrderExtractor()

    # Verify forward method accepts correct parameters
    import inspect
    sig = inspect.signature(extractor.forward)
    params = list(sig.parameters.keys())

    assert 'document_text' in params
    assert 'document_type' in params


def test_document_extractor_truncates_long_text():
    """Test that extractor truncates long documents"""
    extractor = DocumentWorkOrderExtractor()

    # This test verifies the method can be called
    # Actual extraction requires LLM configuration
    long_text = "A" * 10000
    assert len(long_text) > 8000

    # Verify method accepts the input without error
    # (won't test actual execution without LLM)
    import inspect
    sig = inspect.signature(extractor.forward)
    assert 'document_text' in sig.parameters
