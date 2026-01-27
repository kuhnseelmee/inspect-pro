"""
FastAPI application for Inspect Pro DSPy Service.

This service provides AI-powered document processing capabilities
using DSPy (Declarative Self-improving Python) pipelines.
"""

from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
import dspy
from typing import Optional
import logging

from config.settings import settings
from api.routes import router as api_router
from utils.logging_config import setup_logging

# Set up logging
logger = setup_logging()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Lifespan context manager for startup and shutdown events.

    Handles initialization of DSPy configuration and cleanup.
    """
    logger.info(
        f"Starting {settings.service_name} v{settings.service_version}",
        extra={"environment": settings.environment}
    )

    # Configure DSPy with the appropriate LLM
    try:
        if settings.llm_provider == "openai":
            if not settings.openai_api_key:
                raise ValueError("OpenAI API key not configured")

            lm = dspy.LM(
                model=f"openai/{settings.llm_model}",
                api_key=settings.openai_api_key,
                max_tokens=settings.max_tokens,
                temperature=settings.temperature
            )
            logger.info(f"Configured DSPy with OpenAI model: {settings.llm_model}")

        elif settings.llm_provider == "anthropic":
            if not settings.anthropic_api_key:
                raise ValueError("Anthropic API key not configured")

            lm = dspy.LM(
                model=f"anthropic/{settings.llm_model}",
                api_key=settings.anthropic_api_key,
                max_tokens=settings.max_tokens,
                temperature=settings.temperature
            )
            logger.info(f"Configured DSPy with Anthropic model: {settings.llm_model}")

        else:
            raise ValueError(f"Unsupported LLM provider: {settings.llm_provider}")

        # Configure DSPy settings
        dspy.configure(lm=lm)

        # Load optimized models if available
        if settings.dspy_optimization_enabled and settings.dspy_model_path:
            logger.info(f"Loading optimized DSPy models from {settings.dspy_model_path}")
            # TODO: Load optimized models when available

    except Exception as e:
        logger.error(f"Failed to configure DSPy: {str(e)}")
        raise

    yield

    # Cleanup on shutdown
    logger.info("Shutting down service")


# Create FastAPI application
app = FastAPI(
    title=settings.service_name,
    version=settings.service_version,
    description="AI-powered document processing service using DSPy",
    lifespan=lifespan,
    docs_url="/docs" if not settings.is_production else None,
    redoc_url="/redoc" if not settings.is_production else None
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Exception handlers
@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc):
    """Handle HTTP exceptions with structured logging."""
    logger.warning(
        f"HTTP exception: {exc.status_code}",
        extra={
            "path": request.url.path,
            "detail": exc.detail
        }
    )
    return JSONResponse(
        status_code=exc.status_code,
        content={"error": exc.detail}
    )


@app.exception_handler(Exception)
async def general_exception_handler(request, exc):
    """Handle unexpected exceptions."""
    # Handle RateLimitError specifically if it comes from litellm/dspy
    exc_name = type(exc).__name__
    if "RateLimitError" in exc_name:
        logger.warning(
            f"Rate limit or quota exceeded: {str(exc)}",
            extra={"path": request.url.path}
        )
        return JSONResponse(
            status_code=429,
            content={
                "error": "AI Service Rate Limit",
                "detail": "The AI service quota has been exceeded. Please check billing or wait before retrying.",
                "type": exc_name
            }
        )

    logger.error(
        f"Unhandled exception: {str(exc)}",
        extra={
            "path": request.url.path,
            "exception_type": exc_name
        },
        exc_info=True
    )

    if settings.debug:
        return JSONResponse(
            status_code=500,
            content={
                "error": "Internal server error",
                "detail": str(exc),
                "type": exc_name
            }
        )

    return JSONResponse(
        status_code=500,
        content={"error": "Internal server error"}
    )


# Include API routes
app.include_router(api_router, prefix="/api")


# Health check endpoint
@app.get("/health")
async def health_check():
    """
    Health check endpoint for monitoring and load balancers.

    Returns service status and basic configuration info.
    """
    return {
        "status": "healthy",
        "service": settings.service_name,
        "version": settings.service_version,
        "environment": settings.environment,
        "llm_provider": settings.llm_provider,
        "llm_model": settings.llm_model
    }


@app.get("/")
async def root():
    """Root endpoint with service information."""
    return {
        "service": settings.service_name,
        "version": settings.service_version,
        "docs": "/docs" if not settings.is_production else "disabled",
        "health": "/health"
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "api.main:app",
        host=settings.api_host,
        port=settings.api_port,
        reload=settings.debug,
        log_level=settings.log_level.lower()
    )
