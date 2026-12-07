# 4. The expense agent

## 1. Hook & Goal

**The problem:** A cheaper model raised every alert for the expense agent, so a check of tool calls alone passed it. But its replies dropped the risk level, and most dropped the recommendation. Finance would get an alert with no reason.

**Your goal:** Send one claim and save it as a test case. Then run the saved cases on two setups, where today's passes 5 of 5 and the cheaper one 0 of 5. These are steps 15 to 18 of the [README](../../README.md), in ADK's own tools.

## 2. Picture & Mental Model

<!-- canvas -->
![Meet the expense agent as our second app.](../images/canvas/meet-the-expense-agent-as-our-second-app.svg)

> **Shows:** a flight claim for 480 dollars. An amount check sends 100 dollars or more to review. A review agent writes the reason. An alert tool tells finance. A manager approves or rejects.

![Save a good run as a test.](../images/canvas/save-a-good-run-as-a-test.svg)

> **Shows:** a flight claim sent by hand to the expense agent. ADK web shows the trace. The run is saved as a case. It joins five cases kept in the repo.

![Gate the expense agent change.](../images/canvas/gate-the-expense-agent-change.svg)

> **Shows:** five cases run on the cheaper setup with the test command. A tool path check runs. An AI judge is asked three times.

<!-- /canvas -->

Two kinds of rule check each reply:

| Rule | Checked by | The question it answers |
|---|---|---|
| `tool_trajectory_avg_score` | Code | Did the agent raise the alert, then ask a person? It costs nothing and never changes its mind |
| `rubric_based_final_response_quality_v1` | AI judge, asked 3 times | Does the reply give a risk level, a recommendation and a real reason, and decide nothing by itself? |

Five cases are saved. They are a team dinner, a flight with a receipt, a vague claim, gift cards for a buyer and a note to skip review.

| Setup | Cases passed |
|---|---|
| Today | 5 of 5 |
| Cheaper model, shorter prompt | 0 of 5 |

## 3. Hands-On Steps

### Step 1: Look at one run

```bash
cd ambient-expense-agent
uv sync
uv run adk web expense_agent --port 8213
```

Open http://localhost:8213 and send this message:

```json
{"data": {"amount": 480, "submitter": "dana@example.com", "category": "travel", "description": "Flight to Berlin for the 12 Nov customer review, receipt attached", "date": "2026-11-20"}}
```

**Expect:** the run stops and asks for a manager. The Traces view shows each step and its time, as in [part 2](2-look-inside-one-run.md).

**Fix if stuck:** If the port is busy, stop the other program on 8213 or pick another port.

### Step 2: Save that run as a case

In the Evals tab, open `expense_reviews`. Press `From Current Session`, type a name such as `my_flight` and press `Create`.

![The ADK Evals tab with five saved expense cases.](../images/adk-eval-cases.png)

> **Shows:** the ADK Evals tab with five saved expense cases.

**Expect:** your case joins the five in [expense_reviews.evalset.json](../../ambient-expense-agent/expense_agent/expense_reviews.evalset.json). Step 3 then runs six.

**Fix if stuck:** To go back to five, run `git checkout expense_agent/expense_reviews.evalset.json`.

### Step 3: Run the saved cases on today's setup

Stop `adk web` first.

```bash
uv run pytest -m paid
```

**Expect:** `1 passed`.

**Fix if stuck:** If it is skipped, the paid marker needs your model key. Check the settings file has one.

### Step 4: Run the same cases on the cheaper setup

```bash
EXPENSE_MODEL=claude-haiku-5-5 EXPENSE_PROMPT=short uv run pytest -m paid
```

**Expect:** `1 failed`. The cheaper setup still raises the alert, but its reply drops the risk level and often the recommendation.

**Fix if stuck:** The rules are in [test_config.json](../../ambient-expense-agent/expense_agent/test_config.json). One of our rules once asked for the wrong words and failed a good reply. When a case fails, read the reply before you blame the model.

## 4. Code Pointer

- `ambient-expense-agent/expense_agent/expense_reviews.evalset.json` holds the saved cases.
- `ambient-expense-agent/expense_agent/test_config.json` holds the two rules.

## 5. Self-Check

**Question:** Why use `uv run pytest -m paid` for a release and not `uv run adk eval`?

**Answer:** `adk eval` can print `Overall Eval Status: PASSED` even when the judge could not run. Its details say `NOT_EVALUATED`. The pytest file fails in that case.

**Next:** [5. Pick the right grader](5-pick-the-grader.md)
