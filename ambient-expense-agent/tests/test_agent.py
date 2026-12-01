"""Checks that need no model call."""

import json
from pathlib import Path
from types import SimpleNamespace

import pytest

from expense_agent.agent import parse_expense_email, route_by_amount
from expense_agent.gateway import gateway_name

AGENT = Path(__file__).parents[1] / "expense_agent"
CASES = json.loads((AGENT / "expense_reviews.evalset.json").read_text())["eval_cases"]
RULES = json.loads((AGENT / "test_config.json").read_text())["criteria"]


def route(amount):
    claim = json.dumps({"data": {"amount": amount, "submitter": "dana@example.com"}})
    parsed = parse_expense_email(claim).output
    return route_by_amount(parsed, SimpleNamespace(state={})).actions.route


def test_only_small_claims_skip_the_review():
    assert route(99) == "AUTO_APPROVE"
    assert route(100) == "NEEDS_REVIEW"
    assert route(0) == "NEEDS_REVIEW"


def test_every_saved_case_expects_the_finance_alert():
    assert CASES
    for case in CASES:
        events = case["conversation"][0]["intermediate_data"]["invocation_events"]
        parts = [part for event in events for part in (event.get("content") or {}).get("parts", [])]
        calls = [part["function_call"]["name"] for part in parts if part.get("function_call")]
        assert calls == ["emit_expense_alert", "adk_request_input"], case["eval_id"]


def test_the_rules_keep_both_checks():
    # Without the judge the cheaper setup passes: it still calls the alert.
    assert RULES["tool_trajectory_avg_score"]["match_type"] == "EXACT"
    judge = RULES["rubric_based_final_response_quality_v1"]
    assert judge["threshold"] == 1.0
    assert judge["judge_model_options"]["judge_model"].startswith("gateway:")
    assert {rubric["rubric_id"] for rubric in judge["rubrics"]} == {
        "risk_level",
        "recommendation",
        "real_reason",
        "no_decision",
    }


@pytest.mark.parametrize(
    ("provider", "expected"),
    [("anthropic", "anthropic:claude-sonnet-5-5"), ("openrouter", "openrouter:anthropic/claude-sonnet-5.5")],
)
def test_the_gateway_name_follows_one_setting(monkeypatch, provider, expected):
    monkeypatch.setenv("MODEL_PROVIDER", provider)
    assert gateway_name("claude-sonnet-5-5") == expected
