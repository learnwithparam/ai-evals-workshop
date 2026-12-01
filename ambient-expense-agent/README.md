# Ambient expense agent

An agent that nobody chats with. An expense claim arrives, a graph handles it, and a person is asked only when the amount is large.

It is written in Python with Google's Agent Development Kit (ADK). It starts from Google's
[ambient-expense-agent recipe](https://github.com/google/adk-recipes/tree/main/core/python/ambient-expense-agent), which is Apache-2.0 licensed.

This app comes from ai-bootcamp. The [workshop steps](../README.md) show how its replies are tested.

## The graph

```mermaid
flowchart TD
  start([Claim]) --> parse[parse_expense_email]
  parse --> route{route_by_amount}
  route -->|above zero and under 100 dollars| auto[auto_approve]
  route -->|100 dollars or more, or no valid amount| review[review_agent: the model]
  review --> ask[request_approval: waits for a person]
  ask --> decide[process_decision]
```

Use code where the rule is fixed, a model where judgement helps, and a person where money moves.

## The two setups under test

| Setting | Today | Candidate |
|---|---|---|
| `EXPENSE_MODEL` | `claude-sonnet-5-5` | `claude-haiku-5-5` |
| `EXPENSE_PROMPT` | `full` | `short` |

## Where the evals are

| File | What it holds |
|---|---|
| `expense_agent/expense_reviews.evalset.json` | Five saved cases |
| `expense_agent/test_config.json` | The two rules and the judge |
| `tests/test_evals.py` | Runs the cases with ADK's `AgentEvaluator` (paid) |
| `tests/test_agent.py` | Checks that need no model |

## Run it with Pub/Sub on your machine

You do not need this for the evals. It needs Docker. It runs [floci-gcp](https://github.com/floci-io/floci-gcp), a Google Cloud on your machine, and calls the model through the gateway.

```bash
uv run deploy.py
```

Expect: it ends with one expense waiting and the address of the approval page.

![The approval page with one expense waiting](screenshots/approval.png)

```bash
uv run deploy.py send 800
uv run deploy.py down
```

## What changed from Google's recipe

- Claude replaces Gemini, through the Langfuse AI gateway (`expense_agent/gateway.py`).
- No Google Cloud account is needed.
- The trigger checks a shared token, and each message runs once.
- A message with no valid amount goes to a person.

## Before real use

This is a demo on your own machine. The approval page has no sign-in, sessions live in memory, and the gateway key is a plain environment variable on the local container.
