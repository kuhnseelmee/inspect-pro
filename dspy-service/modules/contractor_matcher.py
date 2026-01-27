"""Module for matching contractors to work orders based on specialization and performance"""

import dspy
from signatures.contractor_signatures import MatchContractorToWorkOrder


class ContractorMatcher(dspy.Module):
    """Match contractors to work orders based on specialization and historical performance.

    Uses chain-of-thought reasoning to analyze work order requirements against
    contractor capabilities and recommend the best matches.
    """

    def __init__(self):
        super().__init__()
        self.predictor = dspy.ChainOfThought(MatchContractorToWorkOrder)

    def forward(self, work_order_category: str, work_order_description: str,
                work_order_priority: str, estimated_cost: float,
                available_contractors: str, historical_performance: str):
        """Match contractors to work order.

        Args:
            work_order_category: Work category (plumbing, electrical, etc.)
            work_order_description: Detailed scope of work
            work_order_priority: Priority level
            estimated_cost: Estimated cost of work
            available_contractors: JSON string of available contractors
            historical_performance: JSON string of past performance data

        Returns:
            dspy.Prediction with ranked contractor recommendations
        """
        result = self.predictor(
            work_order_category=work_order_category,
            work_order_description=work_order_description,
            work_order_priority=work_order_priority,
            estimated_cost=estimated_cost,
            available_contractors=available_contractors,
            historical_performance=historical_performance
        )

        return dspy.Prediction(
            recommended_contractors=result.recommended_contractors,
            match_reasoning=result.match_reasoning,
            confidence_scores=result.confidence_scores
        )
