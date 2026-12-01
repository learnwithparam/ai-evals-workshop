# AI evals workshop

## Objective
The team wants to move to a cheaper model. Is that safe?

Today someone reads five answers, says "looks fine" and ships it. By the end, a test made from real runs says yes or no, and names the case that failed.

## Who it is for
- Product managers who decide what a good answer is.
- Engineers who keep answers good when the model or the prompt changes.
- Not for you if you want a score such as "helpful: 4.2 out of 5". A score like that names no failure.

## The two apps

| App | What it does | Where its traces and tests live | Who leads |
|---|---|---|---|
| [Marketplace analyst](13-marketplace-analyst/README.md) | Answers questions about a shop's orders by writing SQL | Langfuse | PM |
| [Expense agent](ambient-expense-agent/README.md) | Reviews expense claims of $100 or more, then waits for a person | Google ADK's own tools | Engineer |

Both apps do the same five steps: **look, name, define, measure, gate**.

## Before you start
- [Docker](https://docs.docker.com/get-docker/), running.
- [Bun](https://bun.sh) 1.3 or newer.
- [uv](https://docs.astral.sh/uv/) for the Python app.
- A provider key (Anthropic or OpenRouter). You add it to the Langfuse AI gateway, not to a file here.

Every model call costs money. The prices of the runs below are what they cost us.

## Run it

1. Clone the repo and install the packages.

```bash
git clone https://github.com/learnwithparam/ai-evals-workshop.git
cd ai-evals-workshop
bun install
```

Expect: the install ends with no error.

2. Set up Langfuse, the gateway and the database.

```bash
bun run setup
```

Expect: the first time, it stops and tells you how to make the gateway key. Make the key, add it to `.env` and run it again. It ends with `Done.`

If a Langfuse already runs on your machine with the gateway on port 3031, setup uses it. Put that project's keys in `.env`.

3. Run every check that needs no model.

```bash
bun run check
```

Expect: `All checks passed.`

## Learner pages
Read these beside the steps. Each one shows what you should see and why it matters.

1. [The problem](docs/learner/1-the-problem.md)
2. [Look inside one run](docs/learner/2-look-inside-one-run.md)
3. [The PM part](docs/learner/3-marketplace-analyst.md)
4. [The engineer part](docs/learner/4-expense-agent.md)
5. [What to take home](docs/learner/5-take-home.md)

## The PM part: marketplace analyst

The candidate is a cheaper model with two shorter prompts. These two settings pick it:

```bash
export ANALYST_MODEL=claude-haiku-5-5 ANALYST_PROMPTS=short
```

4. **Look.** Ask the candidate 18 questions and put the answers in a review queue.

```bash
bun run review
```

Expect: `18 answers are in the queue "analyst-review".` Ours cost about US$0.08.

5. **Name** and **define.** In Langfuse, open Human annotation, then `analyst-review`. Read each answer.
   - `analyst-mark`: pass or fail. Then press the speech bubble beside it and write one line on why.
   - `analyst-blocks`: true if this case must pass before any release.
   - `analyst-failure-mode`: for a fail, a short name for the way it failed.

Mark at least 10 answers, or the AI judge in step 7 cannot be trusted.

No time to mark? `bun run marks` adds the marks for the faults we found, and they replace your own. Your answers differ a little from ours, so read them anyway.

6. Turn the marks into a test set.

```bash
bun run dataset
```

Expect: `18 marked answers and 3 safety cases are in "analyst-gold".` Then the count of each way it failed.

7. Ask an AI judge, and see if it agrees with you.

```bash
bun run judge
```

Expect: `The judge agrees on N of 18.` It counts in the gate only if it catches every answer you failed and agrees on at least 9 in 10. Its rules are in [judge.md](13-marketplace-analyst/agent/evals/judge.md).

8. **Measure** and **gate** the candidate.

```bash
bun run gate
```

Expect: `NO, do not ship.` and the cases that block it. Ours blocked the monthly orders chart and the top categories.

9. Gate today's setup the same way.

```bash
unset ANALYST_MODEL ANALYST_PROMPTS
bun run gate
```

Expect: `YES, safe to ship.`

## The engineer part: expense agent

All of this uses ADK's own tools.

```bash
cd ambient-expense-agent
uv sync
```

10. Look at one run.

```bash
uv run adk web expense_agent --port 8213
```

Open http://localhost:8213 and send this message:

```json
{"data": {"amount": 480, "submitter": "dana@example.com", "category": "travel", "description": "Flight to Berlin for the 12 Nov customer review, receipt attached", "date": "2026-11-20"}}
```

Expect: the run stops and asks for a manager. The Traces view shows each step and its time.

11. Save that run as a test case. Open the Evals tab, press `Create Evaluation Set`, then `From Current Session`. Five cases are already saved in [expense_reviews.evalset.json](ambient-expense-agent/expense_agent/expense_reviews.evalset.json).

![The Evals tab with five saved cases.](docs/images/adk-eval-cases.png)

12. Run the saved cases on today's setup. Stop `adk web` first.

```bash
uv run pytest -m paid
```

Expect: `1 passed`.

13. Run the same cases on the candidate.

```bash
EXPENSE_MODEL=claude-haiku-5-5 EXPENSE_PROMPT=short uv run pytest -m paid
```

Expect: `1 failed`. The cheaper setup still raises the alert, but its reply drops the risk level and often the recommendation.

The rules are in [test_config.json](ambient-expense-agent/expense_agent/test_config.json):

| Rule | Checked by | Question |
|---|---|---|
| `tool_trajectory_avg_score` | Code | Did it call the alert tool, then ask a person? |
| `rubric_based_final_response_quality_v1` | AI judge, asked 3 times | Does the reply give a risk level, a recommendation and a real reason, and decide nothing by itself? |

**One trap.** `uv run adk eval` prints `Overall Eval Status: PASSED` even when the judge could not run. Its details say `NOT_EVALUATED`. The pytest file fails in that case, so use it for a release.

## What we measured
On 1 December 2026, with Anthropic models through the gateway. A model varies from run to run, so your numbers will differ.

| | Today's setup | Cheaper setup |
|---|---|---|
| Analyst: 26 cases passed on the first run | 25 | 23 |
| Analyst: cost per question | US$0.0099 | US$0.0005 |
| Analyst: gate on 21 cases | YES, 21 of 21 | NO, 16 of 21 |
| Expense agent: 5 cases passed | 5 | 0 |

Two red tests were wrong tests, not wrong apps: one reference query in the analyst, and one judge rule in the expense agent. Read a failed case before you blame the model.

## One gateway
Every model call goes through the Langfuse AI gateway. `MODEL_PROVIDER=anthropic` or `openrouter` in `.env` picks the connection. The two places that build the call are [model.ts](packages/model/model.ts) and [gateway.py](ambient-expense-agent/expense_agent/gateway.py). The numbers above are from Anthropic only.

## The picture

<!-- canvas -->
![Gate the cheaper model.](docs/images/canvas/gate-the-cheaper-model.svg)
<!-- /canvas -->

A test that runs before each change. A case that must pass and fails means no.

## Check
```bash
bun run check
```
Types, lint and tests for both apps. It calls no model. The paid expense test also has a [GitHub workflow](.github/workflows/expense-evals.yml) that runs only when someone starts it, and needs a gateway GitHub can reach.

## Limits
- The AI judge for the analyst is a rules file in this repo. Its verdicts are saved in Langfuse as scores. It is not a Langfuse built-in evaluator.
- We tuned `judge.md` on the same 18 marks that score it. Before you trust yours, check it on answers it has not seen.
- The five expense cases are a start. Add a case each time a real claim goes wrong.
