import pytest
from modules.maintenance_optimizer import MaintenanceScheduleOptimizer


def test_maintenance_optimizer_initializes():
    """Test that MaintenanceScheduleOptimizer can be instantiated"""
    optimizer = MaintenanceScheduleOptimizer()
    assert optimizer is not None
    assert hasattr(optimizer, 'predictor')
    assert hasattr(optimizer, 'forward')


def test_maintenance_optimizer_has_correct_signature():
    """Test that optimizer has correct method signature"""
    optimizer = MaintenanceScheduleOptimizer()

    # Verify forward method accepts correct parameters
    import inspect
    sig = inspect.signature(optimizer.forward)
    params = list(sig.parameters.keys())

    assert 'schedule_title' in params
    assert 'recurrence_pattern' in params
    assert 'completion_history' in params
    assert 'property_age' in params
    assert 'last_inspection_findings' in params
