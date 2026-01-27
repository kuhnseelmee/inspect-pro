import pytest
from modules.inspection_analyzer import InspectionFindingAnalyzer


def test_inspection_finding_analyzer_initializes():
    """Test that InspectionFindingAnalyzer can be instantiated"""
    analyzer = InspectionFindingAnalyzer()
    assert analyzer is not None
    assert hasattr(analyzer, 'predictor')
    assert hasattr(analyzer, 'forward')


def test_inspection_finding_analyzer_has_correct_signature():
    """Test that analyzer has correct method signature"""
    analyzer = InspectionFindingAnalyzer()

    # Verify forward method accepts correct parameters
    import inspect
    sig = inspect.signature(analyzer.forward)
    params = list(sig.parameters.keys())

    assert 'finding_description' in params
    assert 'finding_severity' in params
    assert 'area_name' in params
    assert 'property_context' in params
