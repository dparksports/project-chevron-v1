"""
The Violet Crescent: The Feedback Loop of Ma'at.

This module implements the mechanism for self-correction within the system.
It observes the judgments passed by the Ankh (The Filter) and tunes the
threshold of Truth (Ma'at) to maintain equilibrium.
"""

from collections import deque
from typing import Deque

class VioletCrescent:
    """
    The Violet Crescent observes the flow of reality and adjusts the
    constraints of the Ankh to ensure balance.

    It maintains a short-term history of verdicts (Real vs. Hallucination)
    and tunes the rejection threshold dynamically.
    """

    def __init__(self) -> None:
        """
        Initializes the Violet Crescent with a circular buffer for history.
        The buffer size is set to 100 observations.
        """
        self.history: Deque[bool] = deque(maxlen=100)
        self.target_rejection_rate: float = 0.10  # 10% acceptable error (hallucinations)
        self.learning_rate: float = 0.05  # Alpha for tuning
        self.min_threshold: float = 0.1
        self.max_threshold: float = 0.9

    def observe(self, verdict: bool) -> None:
        """
        Observes a single judgment from the Ankh.

        Args:
            verdict: True if the judgment was 'Real', False if 'Hallucination'.
        """
        self.history.append(verdict)

    def tune(self, current_threshold: float) -> float:
        """
        Tunes the threshold based on the observed rejection rate (error rate).

        Rejection/Error Rate = (Number of Hallucinations / Total Observations)

        If the Error Rate is higher than the Target (too many hallucinations),
        we TIGHTEN the filter (increase threshold).

        If the Error Rate is lower than the Target (too strict, or very clean),
        we LOOSEN the filter (decrease threshold) to allow more creativity/flow,
        assuming we are operating within safe bounds.

        Args:
            current_threshold: The current threshold value [0.0, 1.0].

        Returns:
            The new, adjusted threshold value [0.1, 0.9].
        """
        if not self.history:
            return current_threshold

        # Calculate Rejection Rate (Percentage of False verdicts)
        # False = Hallucination (Rejected)
        hallucination_count = self.history.count(False)
        total_count = len(self.history)
        current_error_rate = hallucination_count / total_count

        new_threshold = current_threshold

        if current_error_rate > self.target_rejection_rate:
            # Error is too high (Too many hallucinations). Tighten the filter.
            new_threshold += self.learning_rate
        elif current_error_rate < self.target_rejection_rate:
            # Error is low. Loosen the filter.
            new_threshold -= self.learning_rate

        # Clip the threshold to safe bounds
        if new_threshold > self.max_threshold:
            new_threshold = self.max_threshold
        elif new_threshold < self.min_threshold:
            new_threshold = self.min_threshold

        return new_threshold
