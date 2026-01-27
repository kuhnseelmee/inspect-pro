"""DSPy signatures for inspection-related AI tasks"""

import dspy


class AnalyzeInspectionFinding(dspy.Signature):
    """Analyze an inspection finding to determine if it requires a work order.

    Given details about an inspection finding, determine whether it needs
    a work order and provide structured recommendations including priority,
    category, cost estimate, and detailed description.
    """

    finding_description: str = dspy.InputField(
        desc="The inspection finding text describing the issue observed"
    )
    finding_severity: str = dspy.InputField(
        desc="Severity level of the finding: minor, moderate, major, or critical"
    )
    area_name: str = dspy.InputField(
        desc="Area or room where the finding was observed (e.g., Kitchen, Bathroom)"
    )
    property_context: str = dspy.InputField(
        desc="Property type and relevant context (e.g., 'Single family home, 15 years old')"
    )

    requires_work_order: bool = dspy.OutputField(
        desc="Whether this finding requires a work order to be created"
    )
    urgency_level: str = dspy.OutputField(
        desc="Priority level for work order: low, medium, high, or critical"
    )
    work_order_category: str = dspy.OutputField(
        desc="Work category: plumbing, electrical, hvac, structural, painting, flooring, roofing, landscaping, cleaning, appliances, security, accessibility, general_maintenance, or emergency"
    )
    estimated_cost_range: str = dspy.OutputField(
        desc="Estimated cost range: '<$500', '$500-$2000', '$2000-$5000', or '>$5000'"
    )
    suggested_title: str = dspy.OutputField(
        desc="Clear, actionable work order title (max 100 characters)"
    )
    suggested_description: str = dspy.OutputField(
        desc="Detailed work order description including scope, specific issues, and recommended actions"
    )
    reasoning: str = dspy.OutputField(
        desc="Explanation for the work order recommendation and priority assignment"
    )
