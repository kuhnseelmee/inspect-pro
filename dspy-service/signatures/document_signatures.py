"""
DSPy Signatures for document processing tasks.

Signatures define the input/output interface for DSPy modules,
providing clear contracts and enabling optimization.
"""

import dspy
from typing import List


class DocumentClassification(dspy.Signature):
    """
    Classify a document based on its content and structure.

    This signature is used by the DocumentClassifier module to determine
    what type of document is being processed, which then determines the
    appropriate extraction pipeline and template matching strategy.
    """

    document_text: str = dspy.InputField(
        desc="First 2000 characters of document text, including headers and key content"
    )
    available_document_types: str = dspy.InputField(
        desc="Comma-separated list of known document types to choose from"
    )

    document_type: str = dspy.OutputField(
        desc="The classified document type, must be one from the available types"
    )
    confidence: str = dspy.OutputField(
        desc="Confidence score as a decimal between 0.0 and 1.0"
    )
    reasoning: str = dspy.OutputField(
        desc="Brief explanation (1-2 sentences) of why this document type was selected, citing specific indicators"
    )


class TemplateMatching(dspy.Signature):
    """
    Match a document to the most appropriate extraction template.

    Given a classified document and available templates, determine which
    template provides the best field extraction rules for this document.
    """

    document_text: str = dspy.InputField(
        desc="Full document text content"
    )
    document_type: str = dspy.InputField(
        desc="Previously classified document type"
    )
    available_templates: str = dspy.InputField(
        desc="JSON-formatted list of templates with id, name, description, and key fields"
    )

    template_id: str = dspy.OutputField(
        desc="UUID of the best matching template"
    )
    confidence: str = dspy.OutputField(
        desc="Matching confidence as a decimal between 0.0 and 1.0"
    )
    reasoning: str = dspy.OutputField(
        desc="Explanation of why this template is the best match, referencing specific fields"
    )


class FieldExtraction(dspy.Signature):
    """
    Extract a specific field value from a document.

    This signature handles extraction of a single field, allowing the pipeline
    to parallelize extraction across multiple fields and optimize each
    extraction independently.
    """

    document_text: str = dspy.InputField(
        desc="Full document text content"
    )
    field_name: str = dspy.InputField(
        desc="Name of the field to extract"
    )
    field_description: str = dspy.InputField(
        desc="Description of what this field represents and where it's typically found"
    )
    field_type: str = dspy.InputField(
        desc="Expected data type: string, date, currency, number, address, email, phone, or boolean"
    )
    field_example: str = dspy.InputField(
        desc="Example of a valid value for this field to guide extraction"
    )

    extracted_value: str = dspy.OutputField(
        desc="The extracted value for this field, formatted according to field_type"
    )
    confidence: str = dspy.OutputField(
        desc="Extraction confidence as a decimal between 0.0 and 1.0"
    )
    location: str = dspy.OutputField(
        desc="Approximate location in document where value was found (e.g., 'page 1, paragraph 3' or 'header section')"
    )


class DataValidation(dspy.Signature):
    """
    Validate extracted data for consistency, completeness, and accuracy.

    Performs cross-field validation and applies business rules to determine
    if the extracted data is ready for database insertion or needs review.
    """

    extracted_fields: str = dspy.InputField(
        desc="JSON object of extracted field names and their values with confidence scores"
    )
    validation_rules: str = dspy.InputField(
        desc="JSON list of validation rules including required fields, format constraints, and cross-field dependencies"
    )
    document_type: str = dspy.InputField(
        desc="Type of document being validated"
    )

    validation_status: str = dspy.OutputField(
        desc="Overall validation result: 'valid', 'needs_review', or 'invalid'"
    )
    overall_confidence: str = dspy.OutputField(
        desc="Overall confidence in the extracted data as a decimal between 0.0 and 1.0"
    )
    errors: str = dspy.OutputField(
        desc="JSON list of validation errors with severity (critical, warning, info) and field names"
    )
    suggestions: str = dspy.OutputField(
        desc="JSON list of suggestions for improving data quality or what needs manual review"
    )


class DocumentSummarization(dspy.Signature):
    """
    Create a concise summary of a document for quick review.

    Useful for generating preview text and helping users quickly understand
    document contents without reading the full text.
    """

    document_text: str = dspy.InputField(
        desc="Full document text content"
    )
    document_type: str = dspy.InputField(
        desc="Type of document being summarized"
    )
    max_length: str = dspy.InputField(
        desc="Maximum length of summary in words"
    )

    summary: str = dspy.OutputField(
        desc="Concise summary highlighting key points, dates, parties, and amounts"
    )
    key_entities: str = dspy.OutputField(
        desc="JSON list of key entities mentioned: people, organizations, addresses, dates, amounts"
    )


class ExtractWorkOrderFromDocument(dspy.Signature):
    """Extract structured work order details from document content.

    Analyzes document text to identify work order candidates and extract
    relevant details including title, description, costs, dates, and
    contractor information.
    """

    document_text: str = dspy.InputField(
        desc="Full text content from the document (max 8000 characters for performance)"
    )
    document_type: str = dspy.InputField(
        desc="Type of document: quote, maintenance_report, tenant_request, invoice, inspection_report, email, or unknown"
    )

    is_work_order_candidate: bool = dspy.OutputField(
        desc="Whether this document describes actionable maintenance or repair work"
    )
    title: str = dspy.OutputField(
        desc="Concise work order title extracted from document (empty string if not a candidate)"
    )
    description: str = dspy.OutputField(
        desc="Detailed scope of work extracted from document (empty string if not a candidate)"
    )
    category: str = dspy.OutputField(
        desc="Work category: plumbing, electrical, hvac, structural, painting, flooring, roofing, landscaping, cleaning, appliances, security, accessibility, general_maintenance, or emergency"
    )
    priority: str = dspy.OutputField(
        desc="Priority level: low, medium, high, or critical"
    )
    estimated_cost: float = dspy.OutputField(
        desc="Estimated or quoted cost extracted from document (0.0 if not mentioned)"
    )
    contractor_name: str = dspy.OutputField(
        desc="Contractor or vendor name if mentioned in document (empty string if not mentioned)"
    )
    scheduled_date: str = dspy.OutputField(
        desc="Proposed or scheduled date in ISO format YYYY-MM-DD (empty string if not mentioned)"
    )
    extracted_items: List[str] = dspy.OutputField(
        desc="List of specific work items, materials, or tasks mentioned in document"
    )
    confidence: float = dspy.OutputField(
        desc="Confidence score 0.0-1.0 indicating extraction quality and certainty"
    )
