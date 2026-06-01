"""
Configuration settings for DSPy service.

Uses pydantic-settings for environment variable management.
"""

from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List, Optional


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False
    )

    # Service configuration
    service_name: str = "inspect-pro-dspy-service"
    service_version: str = "1.0.0"
    environment: str = "development"
    debug: bool = False
    test_mode: bool = False

    # API configuration
    api_host: str = "0.0.0.0"
    api_port: int = 8000
    api_workers: int = 4
    cors_origins: List[str] = ["http://localhost:5173", "http://localhost:3000"]

    # LLM configuration
    llm_provider: str = "openai"  # openai, anthropic, or local
    llm_model: str = "gpt-4-turbo-preview"
    llm_fallback_model: str = "gpt-3.5-turbo"
    max_tokens: int = 4096
    temperature: float = 0.1
    openai_api_key: Optional[str] = None
    anthropic_api_key: Optional[str] = None

    # Database configuration
    database_url: str = "postgresql://postgres:postgres@localhost:5432/inspectpro"
    database_pool_size: int = 10
    database_max_overflow: int = 20

    # Supabase configuration
    supabase_url: Optional[str] = None
    supabase_key: Optional[str] = None
    supabase_service_role_key: Optional[str] = None

    # Storage configuration
    storage_url: Optional[str] = None
    storage_bucket: str = "documents"

    # Redis configuration (for caching)
    redis_url: str = "redis://localhost:6379/0"
    cache_ttl: int = 3600  # 1 hour

    # Document types configuration
    document_types: List[str] = [
        "contract",
        "lease",
        "inspection_report",
        "form_18a",
        "ndis_document",
        "welcome_pack",
        "maintenance_request",
        "work_order"
    ]

    # Processing configuration
    max_document_size_mb: int = 50
    processing_timeout_seconds: int = 300
    confidence_threshold: float = 0.7

    # Feature flags
    enable_caching: bool = True
    enable_metrics: bool = True
    enable_tracing: bool = False

    # Optimization configuration
    dspy_optimization_enabled: bool = False
    dspy_model_path: Optional[str] = "./models"

    @property
    def is_production(self) -> bool:
        """Check if running in production environment."""
        return self.environment == "production"

    @property
    def log_level(self) -> str:
        """Get appropriate log level based on environment."""
        if self.debug or self.test_mode:
            return "DEBUG"
        return "INFO" if not self.is_production else "WARNING"


# Global settings instance
settings = Settings()
