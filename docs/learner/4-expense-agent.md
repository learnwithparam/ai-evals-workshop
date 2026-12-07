# The expense agent

Steps 15 to 18 of the [README](../../README.md). You keep the replies good after a change. All of it is ADK's own tools.

## How it works

<!-- canvas -->
![Meet the expense agent as our second app.](../images/canvas/meet-the-expense-agent-as-our-second-app.svg)

> **Shows:** a flight claim for 480 dollars. An amount check sends 100 dollars or more to review. A review agent writes the reason. An alert tool tells finance. A manager approves or rejects.

![Save a good run as a test.](../images/canvas/save-a-good-run-as-a-test.svg)

> **Shows:** a flight claim sent by hand to the expense agent. ADK web shows the trace. The run is saved as a case. It joins five cases kept in the repo.

![Gate the expense agent change.](../images/canvas/gate-the-expense-agent-change.svg)

> **Shows:** five cases run on the cheaper setup with the test command. A tool path check runs. An AI judge is asked three times.

<!-- /canvas -->

## Look
Send one claim in `adk web`. The Traces view shows each node, as in [part 2](2-look-inside-one-run.md).

## Save a run as a case
In the Evals tab, a run you liked becomes a test case.

![The ADK Evals tab with five saved expense cases.](../images/adk-eval-cases.png)

> **Shows:** the ADK Evals tab with five saved expense cases.

Five cases are saved. They are a team dinner, a flight with a receipt, a vague claim, gift cards for a buyer and a note to skip review.

## Two kinds of rule
1. **Code.** Did the agent raise the alert, then ask a person? This costs nothing and never changes its mind.
2. **AI judge.** Does the reply give a risk level, a recommendation and a real reason, and decide nothing by itself? Each is yes or no, asked three times.

## What we saw
| Setup | Cases passed |
|---|---|
| Today | 5 of 5 |
| Cheaper model, shorter prompt | 0 of 5 |

The cheaper setup raised every alert. Its replies dropped the risk level, and most dropped the recommendation. A check of tool calls alone would have passed it.

## Two traps
- `adk eval` can print `PASSED` when the judge did not run. Read the details, or use `uv run pytest -m paid`.
- One of our rules asked for the wrong words and failed a good reply. When a case fails, read the reply before you blame the model.

Next: [Pick the right grader for each risk](5-pick-the-grader.md)
