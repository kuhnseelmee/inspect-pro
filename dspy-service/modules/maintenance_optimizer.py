"""Module for optimizing maintenance schedules using historical data"""

import dspy
from signatures.maintenance_signatures import OptimizeMaintenanceSchedule


class MaintenanceScheduleOptimizer(dspy.Module):
    """Optimize maintenance schedules based on historical data and property context.

    Uses chain-of-thought reasoning to analyze completion history and recommend
    optimal scheduling and frequency adjustments.
    """

    def __init__(self):
        super().__init__()
        self.predictor = dspy.ChainOfThought(OptimizeMaintenanceSchedule)

    def forward(self, schedule_title: str, recurrence_pattern: str,
                completion_history: str, property_age: int,
                last_inspection_findings: str):
        """Optimize maintenance schedule based on historical data.

        Args:
            schedule_title: Name of the maintenance task
            recurrence_pattern: Current schedule pattern
            completion_history: JSON string of past completions
            property_age: Property age in years
            last_inspection_findings: Recent inspection findings

        Returns:
            dspy.Prediction with optimization recommendations
        """
        result = self.predictor(
            schedule_title=schedule_title,
            recurrence_pattern=recurrence_pattern,
            completion_history=completion_history,
            property_age=property_age,
            last_inspection_findings=last_inspection_findings
        )

        return dspy.Prediction(
            recommended_next_date=result.recommended_next_date,
            should_adjust_frequency=result.should_adjust_frequency,
            suggested_frequency=result.suggested_frequency,
            priority_adjustment=result.priority_adjustment,
            reasoning=result.reasoning
        )
