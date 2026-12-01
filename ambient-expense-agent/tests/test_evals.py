"""The saved test cases, run through ADK's own evaluator. Each run calls the model and costs money.

    uv run pytest -m paid

A rule the judge could not score counts as a failure here. `adk eval` on its own prints PASSED for
such a run, so the release question is answered by this test.
"""

from pathlib import Path

import pytest
from google.adk.evaluation.agent_evaluator import AgentEvaluator

CASES = Path(__file__).parents[1] / "expense_agent" / "expense_reviews.evalset.json"


@pytest.mark.paid
@pytest.mark.asyncio
async def test_expense_reviews():
    # The rules are in test_config.json, next to the cases.
    await AgentEvaluator.evaluate("expense_agent", str(CASES), num_runs=1)
