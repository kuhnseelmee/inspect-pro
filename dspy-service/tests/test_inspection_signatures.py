import pytest


def test_analyze_inspection_finding_signature_exists():
    """Test that AnalyzeInspectionFinding signature is defined"""
    from signatures.inspection_signatures import AnalyzeInspectionFinding
    assert AnalyzeInspectionFinding is not None
