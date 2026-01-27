"""DSPy signatures for maintenance scheduling optimization"""

import dspy


class OptimizeMaintenanceSchedule(dspy.Signature):
    """Analyze maintenance history to optimize scheduling and frequency.

    Uses historical completion data and property context to recommend
    optimal timing for next maintenance work order and suggest frequency
    adjustments based on patterns.
    """

    schedule_title: str = dspy.InputField(
        desc="Name of the maintenance task (e.g., 'Quarterly HVAC Filter Change')"
    )
    recurrence_pattern: str = dspy.InputField(
        desc="Current schedule pattern in natural language (e.g., 'every 3 months', 'every 2 weeks')"
    )
    completion_history: str = dspy.InputField(
        desc="JSON string of past completions with scheduled vs actual dates and status"
    )
    property_age: int = dspy.InputField(
        desc="Property age in years (0 if unknown)"
    )
    last_inspection_findings: str = dspy.InputField(
        desc="Recent inspection findings related to this maintenance area (empty string if none)"
    )

    recommended_next_date: str = dspy.OutputField(
        desc="ISO date (YYYY-MM-DD) for next maintenance work order"
    )
    should_adjust_frequency: bool = dspy.OutputField(
        desc="Whether the recurrence frequency should be changed based on historical patterns"
    )
    suggested_frequency: str = dspy.OutputField(
        desc="New frequency recommendation if adjustment is needed (e.g., 'every 2 months')"
    )
    priority_adjustment: str = dspy.OutputField(
        desc="Suggested priority change: 'same', 'increase', or 'decrease'"
    )
    reasoning: str = dspy.OutputField(
        desc="Detailed explanation for recommendations based on historical data and property context"
    )
