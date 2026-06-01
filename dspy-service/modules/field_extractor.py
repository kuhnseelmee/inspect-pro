"""
DSPy module for extracting single fields from document text.
"""

import dspy

from signatures.document_signatures import FieldExtraction


class FieldExtractor(dspy.Module):
    """Extracts a single field value using DSPy ChainOfThought."""

    def __init__(self):
        super().__init__()
        self.extract = dspy.ChainOfThought(FieldExtraction)

    def forward(
        self,
        document_text: str,
        field_name: str,
        field_description: str,
        field_type: str,
        field_example: str,
    ):
        return self.extract(
            document_text=document_text,
            field_name=field_name,
            field_description=field_description,
            field_type=field_type,
            field_example=field_example,
        )
