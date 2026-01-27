"""Module for analyzing inspection findings and generating work order recommendations"""

import dspy
from signatures.inspection_signatures import AnalyzeInspectionFinding


class InspectionFindingAnalyzer(dspy.Module):
    """Analyze inspection findings to determine work order requirements.

    Uses chain-of-thought reasoning to evaluate findings and generate
    detailed work order recommendations.
    """

    def __init__(self):
        super().__init__()
        self.predictor = dspy.ChainOfThought(AnalyzeInspectionFinding)

    def forward(self, finding_description: str, finding_severity: str,
                area_name: str, property_context: str):
        """Analyze a single inspection finding.

        Args:
            finding_description: Text describing the observed issue
            finding_severity: Severity level (minor/moderate/major/critical)
            area_name: Location where finding was observed
            property_context: Property type and relevant details

        Returns:
            dspy.Prediction with work order recommendation fields
        """
        result = self.predictor(
            finding_description=finding_description,
            finding_severity=finding_severity,
            area_name=area_name,
            property_context=property_context
        )

        return dspy.Prediction(
            requires_work_order=result.requires_work_order,
            urgency_level=result.urgency_level,
            work_order_category=result.work_order_category,
            estimated_cost_range=result.estimated_cost_range,
            suggested_title=result.suggested_title,
            suggested_description=result.suggested_description,
            reasoning=result.reasoning
        )
