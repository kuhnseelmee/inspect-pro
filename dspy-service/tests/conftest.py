"""
Pytest configuration and fixtures for DSPy service tests.

This module provides common fixtures and configuration for all tests.
"""

import pytest
import sys
from pathlib import Path

# Add project root to Python path
project_root = Path(__file__).parent.parent
sys.path.insert(0, str(project_root))


def pytest_addoption(parser):
    """Add custom command line options for pytest."""
    parser.addoption(
        "--run-integration",
        action="store_true",
        default=False,
        help="Run integration tests that require API keys"
    )


def pytest_configure(config):
    """Configure pytest with custom markers."""
    config.addinivalue_line(
        "markers", "integration: mark test as integration test requiring external APIs"
    )
    config.addinivalue_line(
        "markers", "slow: mark test as slow running"
    )


@pytest.fixture(scope="session")
def test_settings():
    """Provide test settings."""
    from config.settings import Settings

    return Settings(
        test_mode=True,
        debug=True,
        environment="test",
        llm_model="gpt-3.5-turbo",
        enable_caching=False
    )


@pytest.fixture
def sample_documents():
    """Provide sample documents for testing."""
    return {
        "lease": """
        RESIDENTIAL LEASE AGREEMENT

        This Residential Lease Agreement is entered into on January 1, 2024,
        by and between John Doe (Landlord) and Jane Smith (Tenant).

        Property: 123 Main Street, Apartment 4B
        Rent: $1,500.00 per month
        Term: One (1) year from January 1, 2024 to December 31, 2024
        """,
        "contract": """
        SERVICE CONTRACT

        This Service Contract is entered into on March 15, 2024,
        between ABC Services LLC (Service Provider) and XYZ Corp (Client).

        Services: Monthly property maintenance and emergency repairs
        Fee: $5,000.00 per month
        Term: 2 years
        """,
        "inspection_report": """
        PROPERTY INSPECTION REPORT

        Date: February 10, 2024
        Property: 456 Oak Avenue
        Inspector: Michael Johnson

        Findings:
        - Kitchen: Leak under sink (requires repair)
        - Bathroom: Good condition
        - Electrical: Satisfactory
        """
    }
