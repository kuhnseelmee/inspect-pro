"""DSPy signatures for contractor matching and selection"""

import dspy
from typing import List


class MatchContractorToWorkOrder(dspy.Signature):
    """Match the best contractors to a work order based on specialization and history.

    Analyzes work order requirements against available contractors' specializations,
    ratings, and historical performance to recommend the best matches.
    """

    work_order_category: str = dspy.InputField(
        desc="Work category: plumbing, electrical, hvac, etc."
    )
    work_order_description: str = dspy.InputField(
        desc="Detailed scope of work to be performed"
    )
    work_order_priority: str = dspy.InputField(
        desc="Priority level: low, medium, high, or critical"
    )
    estimated_cost: float = dspy.InputField(
        desc="Estimated cost of work (0 if unknown)"
    )
    available_contractors: str = dspy.InputField(
        desc="JSON string containing list of contractors with id, name, specializations, ratings, and completed job counts"
    )
    historical_performance: str = dspy.InputField(
        desc="JSON string of past work order completions by category and contractor with quality ratings"
    )

    recommended_contractors: List[str] = dspy.OutputField(
        desc="Ordered list of contractor IDs (max 3) ranked by match quality, best first"
    )
    match_reasoning: List[str] = dspy.OutputField(
        desc="Reason for each contractor recommendation corresponding to recommended_contractors list"
    )
    confidence_scores: List[float] = dspy.OutputField(
        desc="Confidence score 0.0-1.0 for each match corresponding to recommended_contractors list"
    )
