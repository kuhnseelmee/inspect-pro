import pytest
from modules.contractor_matcher import ContractorMatcher


def test_contractor_matcher_initializes():
    """Test that ContractorMatcher can be instantiated"""
    matcher = ContractorMatcher()
    assert matcher is not None
    assert hasattr(matcher, 'predictor')
    assert hasattr(matcher, 'forward')


def test_contractor_matcher_has_correct_signature():
    """Test that matcher has correct method signature"""
    matcher = ContractorMatcher()

    # Verify forward method accepts correct parameters
    import inspect
    sig = inspect.signature(matcher.forward)
    params = list(sig.parameters.keys())

    assert 'work_order_category' in params
    assert 'work_order_description' in params
    assert 'work_order_priority' in params
    assert 'estimated_cost' in params
    assert 'available_contractors' in params
    assert 'historical_performance' in params
