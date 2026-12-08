# 4. Test an app that checks spending

## 1. Hook & Goal

**The problem:** A cheaper model raised every alert for the expense agent. So the expense agent passed a check of what the tools did. But the replies of the agent left out how risky the claim was. Most of them also left out the advice. The money team would get an alert with no reason.

**Your goal:** Send one claim and save it as a case. Then run the saved cases on two setups. Today's setup passes 5 of 5.

The cheaper setup passes 0 of 5. These are steps 15 to 18 of the [README](../../README.md). They use the tools that come with ADK.

### New words

- **Expense agent.** The expense agent is an app. It reads a claim for money that a person spent, and it decides if a manager must look at it.
- **Claim.** A claim is a request to get money back for something you bought.
- **Alert.** An alert is a message that tells the team that handles money about a claim.
- **ADK.** ADK is a set of tools for building and testing agents.
- **Case.** A case is one test. It holds a claim and what the agent should do with it.
- **Setup.** A setup is a model plus the prompt that goes with it.
- **Judge.** The judge is a model that reads a reply and says if it follows your rules.
- **Trace.** A trace is the record of one run of the agent.

## 2. Picture & Mental Model

<!-- canvas -->
![Meet the expense agent as our second app.](../images/canvas/meet-the-expense-agent-as-our-second-app.svg)

> **Shows:** A person sends a flight claim for 480 dollars. A step that checks the amount sends any claim of 100 dollars or more to review. An agent that checks the claim writes the reason. A tool that sends an alert tells the money team. A manager says yes or no to the claim.

![Save a good run as a test.](../images/canvas/save-a-good-run-as-a-test.svg)

> **Shows:** You send a flight claim by hand to the expense agent. ADK web shows the trace. You save the run as a case. The new case joins the five cases that the repo keeps.

![Gate the expense agent change.](../images/canvas/gate-the-expense-agent-change.svg)

> **Shows:** The test command runs five cases on the cheaper setup. The test checks the steps the tool takes. The AI judge reads each reply three times.

<!-- /canvas -->

Each reply gets two checks based on rules.

| Rule | Checked by | The question it answers |
|---|---|---|
| `tool_trajectory_avg_score` | Code | Did the agent raise the alert, then ask a person? It costs nothing and never changes its mind |
| `rubric_based_final_response_quality_v1` | AI judge, asked 3 times | Does the reply give a risk level, a recommendation and a real reason, and decide nothing by itself? |

The repo saves five cases. One case is a team dinner. Another case is a flight with a receipt.

Another case is an unclear claim. Another case is gift cards that a person buys. The last case is a note that says to skip review.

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

> **Shows:** This is the ADK Evals tab with five saved cases.

**Expect:** your case joins the five in [expense_reviews.evalset.json](../../ambient-expense-agent/expense_agent/expense_reviews.evalset.json). Step 3 then runs six.

**Fix if stuck:** To go back to five, run `git checkout expense_agent/expense_reviews.evalset.json`.

### Step 3: Run the saved cases on today's setup

Stop `adk web` first.

```bash
uv run pytest -m paid
```

**Expect:** `1 passed`.

**Fix if stuck:** If you skip the test, the step that costs money needs a key for the model. Check that the file with your settings has a key for the model.

### Step 4: Run the same cases on the cheaper setup

```bash
EXPENSE_MODEL=claude-haiku-5-5 EXPENSE_PROMPT=short uv run pytest -m paid
```

**Expect:** `1 failed`. The cheaper setup still raises the alert. But its reply drops the risk level and often the recommendation.

**Fix if stuck:** The rules are in [test_config.json](../../ambient-expense-agent/expense_agent/test_config.json). One of our rules once asked for the wrong words. The judge marked a good reply as a fail. When a case fails, read the reply before you blame the model.

## 4. Code Pointer

- `ambient-expense-agent/expense_agent/expense_reviews.evalset.json` holds the saved cases.
- `ambient-expense-agent/expense_agent/test_config.json` holds the two rules.

## 5. Self-Check

**Question:** Why use `uv run pytest -m paid` for a release and not `uv run adk eval`?

**Answer:** `adk eval` can print `Overall Eval Status: PASSED` even when the judge could not run. Its details then say `NOT_EVALUATED`. The pytest file fails in that case.

**Next:** [5. Choose how to score an answer](5-pick-the-grader.md)
