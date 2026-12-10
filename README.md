# AI evals workshop

## Objective
Your AI feature gave good answers in the demo. Then a real user asked something nobody tried. The answer read well, and it was wrong. Nothing raised an error.

Most teams check an AI change the same way. Someone asks five questions and reads five answers. Then that person says "looks fine" and releases it to real users. That fails to catch the wrong answer.

An **eval** is a test for an AI feature. You build it from real answers your app gave. A person marks each one pass or fail, and writes why. Some cases must pass before any release.

In this workshop you build one for a real app. Today's change is a cheaper model. You can also change the prompt, the tool or the data, and the same test checks each change. At the end, one command says yes or no. If it says no, it names the case that broke.

### New words

- **Case.** A case is one test. It holds a question and the answer the app must give.
- **Test set.** The test set is the list of all your cases.
- **Must-pass case.** A must-pass case has to pass before a release.
- **Setup.** A setup is a model plus the prompts that go with it.
- **Prompt.** A prompt is the text that tells the model what to do.
- **Trace.** A trace is the record of one run of the app.
- **Judge.** The judge is a model that reads one answer and says true or false.
- **Gate.** The gate is one command that says yes or no to a whole release.
- **Gateway.** The gateway is a small service. It sends each call to the right model.
- **Query.** A query is a question that the app asks the database.
- **Queue.** A queue is a list of answers that wait for a person to read them.

## Who it is for
- This is for product managers. You wrote "the assistant answers accurately". Nobody can say if one answer passes that check. Here you turn that check into cases that pass or fail.
- This is for engineers. Today each change to the model or prompt is a guess. Here you get a test that says what got worse, and in which case.
- This is not for you if you want one score, such as "helpful: 4.2 out of 5". A score like that does not tell you what to fix.

## The two apps

| App | What it does | Where its traces and tests live |
|---|---|---|
| [Marketplace analyst](13-marketplace-analyst/README.md) | Answers questions about a shop's orders by writing SQL | Langfuse |
| [Expense agent](ambient-expense-agent/README.md) | Reviews expense claims of $100 or more, then waits for a person | Google ADK's own tools |

Both apps go through the same five steps. First you **look** at real answers and **name** the ways they fail. Then you **write down** what a good answer must do, as yes or no. You **count** how many cases pass on each setup. Last, the **gate** says no if a case that must pass has failed.

With the analyst you go one step further. A trace is the record of one run. It lists each step, how long it took and what it cost. After a release, you watch live traces. You add each new failure to the test set.

| Part of the loop | Where you do it |
|---|---|
| Trace each run | Steps 4 and 15 |
| Build a test set from failures | Steps 5, 6 and 12 |
| Try a change and score it | Steps 7 to 10, then 13 |
| Deploy and compare | Step 14 |
| Watch live answers | Step 11 |

## Before you start
- Make sure [Docker](https://docs.docker.com/get-docker/) is running.
- You need [Bun](https://bun.sh) 1.3 or newer.
- Install [uv](https://docs.astral.sh/uv/) for the Python app.
- You need a key from Anthropic or OpenRouter. You put it in `.env`, and setup copies it into Langfuse.

Every request sent to the AI model costs money. Running the tests cost us the money shown below.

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

Expect: the first time, it writes `.env` and stops. Put your key in `.env` as `ANTHROPIC_API_KEY` (or `OPENROUTER_API_KEY` with `MODEL_PROVIDER=openrouter`).

Run setup again. Setup makes a link to the gateway and a key. It also links the AI judge, `workshop-judge`.

It adds the prices of the two models. It ends with `Done.` If you reset Langfuse, run setup again. Setup makes the keys and links again.


If a Langfuse already runs on your machine with the gateway on port 3031, setup uses it. Put the keys for that Langfuse project in `.env`.

3. Run every check that needs no model.

```bash
bun run check
```

Expect: `All checks passed.`

## Learner pages
Read these beside the steps. Each one shows what you will see and why it matters.

1. Read [the problem](docs/learner/1-the-problem.md).
2. Learn to [write and read a trace](docs/learner/2-look-inside-one-run.md).
3. Learn to [ask the app about orders](docs/learner/3-marketplace-analyst.md).
4. Learn to [test an app that checks spending](docs/learner/4-expense-agent.md).
5. Learn to [choose how to score an answer](docs/learner/5-pick-the-grader.md).
6. Make [a plan for your next steps](docs/learner/6-take-home.md).

## Test the marketplace analyst

The new model is a cheaper model with two shorter prompts. These two settings pick it:

```bash
export ANALYST_MODEL=claude-haiku-5-5 ANALYST_PROMPTS=short
```

4. **Look.** Ask the new model 18 questions. Put the answers in a queue to read later.

```bash
bun run review
```

Expect: `18 answers are in the queue "analyst-review".` Ours cost about US$0.08.

5. **Name** the failures. Then **write down** what good looks like.

   In Langfuse, open Human annotation. Then open `analyst-review`. Read each answer.
   - `analyst-mark`: pass or fail. Then press the speech bubble beside it and write one line on why.
   - `analyst-blocks`: true if this case must pass before any release.
   - `analyst-failure-mode`: for a fail, a short name for the way it failed.

Mark at least 10 answers. If you mark fewer, you cannot trust the AI judge in step 7.

Do you have no time to mark? `bun run marks` adds the marks for the problems we found. The marks it adds replace your own. Your answers are a bit different from ours, so read them anyway.

6. Turn the marks into a test set.

```bash
bun run dataset
```

Expect: `18 marked answers and 3 safety cases are in "analyst-gold".` Then the count of each way it failed.

7. See if the AI judge agrees with you. The judge is a Langfuse check that reads each answer that ran a query.

```bash
bun run judge
```

Expect: `The judge agrees on N of 18.` It counts in the gate only if it catches every answer you failed and agrees on at least 9 in 10. Its rules are in [judge.md](13-marketplace-analyst/agent/evals/judge.md). Change that file, not the copy in Langfuse. Find it under Evaluators as `analyst-judge`.

8. **Count** the cases that passed. Run the **gate** on the new model.

```bash
bun run gate
```

Expect: `NO, do not ship.`, the cases that block it and a link to the run. Ours blocked the monthly orders chart and the top categories.

9. Run the gate on today's setup the same way.

```bash
unset ANALYST_MODEL ANALYST_PROMPTS
bun run gate
```

Expect: `YES, safe to ship.`

Each time you run the gate, Langfuse makes one test on the test set `analyst-gold`. Open Experiments, pick both runs and press Compare. Each case shows `code_checks` and `judge_verdict` side by side.

10. **Fix** the prompt and run it again. Add these two lines to the end of [sql-agent.short.md](13-marketplace-analyst/agent/prompts/sql-agent.short.md).

```text
- Label a month as YYYY-MM.
- Do not filter out rows the question did not ask to leave out.
```

```bash
ANALYST_MODEL=claude-haiku-5-5 ANALYST_PROMPTS=short bun run gate
```

Expect: `YES, safe to ship.` Ours passed 18 and then 20 of 21. A model can give different answers, so read any case that still blocks.

Put the prompt back when you are done:

```bash
git checkout 13-marketplace-analyst/agent/prompts/sql-agent.short.md
```

11. **Watch** live answers. Start the app on the setup that the gate refused. Act as if someone had released it.

```bash
ANALYST_MODEL=claude-haiku-5-5 ANALYST_PROMPTS=short bun run dev
```

Open http://localhost:3112. Create an account. Then ask `How many orders did customers buy each month in 2018?`

Expect: in Langfuse, under Scores, a new `analyst-judge` row for your question. Ours was False: each month showed as a date and time. The judge reads every live question that ran a query. Under Scores, then Analytics, pick `analyst-judge` to see pass and fail over time.

12. Add the failure to the test set. Open the trace from the row with its score. Press `Add to`, then Dataset, then `analyst-gold`.

    The form fills the box labeled Expected output with the wrong answer you just saw. Clear that box. Press `Add to dataset`.

Expect: `analyst-gold` has one more item, with your question.

13. Run the gate again. Stop the app. Then run the new model and today's setup on the bigger test set.

```bash
ANALYST_MODEL=claude-haiku-5-5 ANALYST_PROMPTS=short bun run gate
bun run gate
```

Expect: your case shows as `live-` and eight characters. Ours blocked the new model, with 16 of 22 passed, and passed today's setup with 22 of 22.

A case you add must pass. If there is no right query to compare against, the app must run a query. Code checks the numbers.

Then the judge reads the answer. If you do not trust the judge yet, the case fails. If you know the right query, write `{"sql": "SELECT ..."}` as the Expected output.

14. **Release** the setup that passed. Ask the same question. Then compare.

```bash
bun run dev
```

Expect: the new trace has the tag `claude-sonnet-5-5, full prompts`, and the earlier one `claude-haiku-5-5, short prompts`. Ours went from False to True. Stop the app when you are done.

## Test the expense agent

All of this uses ADK's own tools.

```bash
cd ambient-expense-agent
uv sync
```

15. Look at one run.

```bash
uv run adk web expense_agent --port 8213
```

Open http://localhost:8213 and send this message:

```json
{"data": {"amount": 480, "submitter": "dana@example.com", "category": "travel", "description": "Flight to Berlin for the 12 Nov customer review, receipt attached", "date": "2026-11-20"}}
```

Expect: the run stops and asks for a manager. The Traces view shows each step and its time.

16. Save this run as a test. Open the Evals tab. Then open `expense_reviews`.

    Press the button labeled `From Current Session`. Type a name, such as `my_flight`. Press `Create`.

    Expect: your case joins the five in [expense_reviews.evalset.json](ambient-expense-agent/expense_agent/expense_reviews.evalset.json). Step 17 then runs six. To go back to five, run `git checkout expense_agent/expense_reviews.evalset.json`.

![The Evals tab with five saved cases.](docs/images/adk-eval-cases.png)

> **Shows:** This is the ADK Evals tab with five saved tests about expenses.

17. Run the tests you saved on today's setup. Stop `adk web` first.

```bash
uv run pytest -m paid
```

Expect: `1 passed`.

18. Run the same tests on the new model.

```bash
EXPENSE_MODEL=claude-haiku-5-5 EXPENSE_PROMPT=short uv run pytest -m paid
```

Expect: `1 failed`. The cheaper setup still raises the alert. But its reply drops the risk level and often the recommendation.

The rules are in [test_config.json](ambient-expense-agent/expense_agent/test_config.json):

| Rule | Checked by | Question |
|---|---|---|
| `tool_trajectory_avg_score` | Code | Did it call the alert tool, then ask a person? |
| `rubric_based_final_response_quality_v1` | AI judge, asked 3 times | Does the reply give a risk level, a recommendation and a real reason, and decide nothing by itself? |

**One trap.** `uv run adk eval` prints `Overall Eval Status: PASSED` even when the judge does not run. Its details then say `NOT_EVALUATED`. The pytest file fails in that case, so use it for a release.

## What we measured
We ran the tests on 1 December 2026. We used Anthropic models through the gateway. A model changes from run to run, so your numbers will be different.

| | Today's setup | Cheaper setup |
|---|---|---|
| Analyst: 26 cases passed on the first run | 25 | 23 |
| Analyst: cost per question | US$0.0099 | US$0.0005 |
| Analyst: gate on 21 cases | YES, 20 of 21 | NO, 17 of 21 |
| Analyst: gate after the two added lines | not run | YES, 18 and 20 of 21 |
| Analyst: gate with the question added from the app | YES, 22 of 22 | NO, 16 of 22 |
| Expense agent: 5 cases passed | 5 | 0 |

The gate ran several times. Today's setup passed 20 or 21. The cheaper setup passed 16 or 17. The same two answers failed the cheaper setup each time.

We checked the judge on 18 human scores. It matched 17 of them. It did not miss any failing answer. On 18 new answers it had never seen, it agreed with all 18.

Two red tests were wrong tests, not wrong apps. One test held a wrong copy of the right query. It was in the lesson about the agent that handles orders.

The other test held a wrong rule for the judge. It was in the lesson about the agent that checks spending. Read a failed case before you blame the model.

## One gateway
Every request the apps send goes through the Langfuse AI gateway. `MODEL_PROVIDER=anthropic` or `openrouter` in `.env` picks the connection. The AI judge for the agent that answers questions about orders runs inside Langfuse.

It uses the `workshop-judge` connection. The two places that make the request are [model.ts](packages/model/model.ts) and [gateway.py](ambient-expense-agent/expense_agent/gateway.py). The numbers above are from Anthropic only.

## The picture

<!-- canvas -->
![Stop a bad change with a gate.](docs/images/canvas/stop-a-bad-change-with-a-gate.svg)

> **Shows:** A test that has to pass can fail. If it does, the release stops.
<!-- /canvas -->

This test runs before each change. A case must pass. If it fails, the answer is no.

## Check
```bash
bun run check
```
It checks the rules for the data and the style of the code. It also runs the tests for both apps. It sends no request to a model.

## Limits
- We wrote `judge.md` with 18 test answers and checked it on 18 more. That is a small number. Check your judge on answers it has not seen.
- The judge reads only answers that ran a query. Code checks the times the AI says no.
- The app runs on your machine. To put it on the internet, restart it with the new settings.
- Nothing tells you when a score is bad. You open Scores and look. See [Beyond the workshop](#beyond-the-workshop-alerts) for what teams add.
- The five examples about spending are a start. Add an example each time a real request about spending goes wrong.

## Beyond the workshop: alerts
Langfuse has an Alerts page. It can send a message to Slack, to GitHub Actions or to PagerDuty. It can also send a message to a web address you set up. It sends the message when cost, quality or speed moves out of range.

This repo sets up none of them, so nothing warns you here. The [Langfuse observability workshop](https://github.com/learnwithparam/langfuse-observability-workshop) sets up three alerts on this same app and sends them to a team chat.

We did not test an alert on the score of the judge. Teams add one of two things.

- **A nightly job.** It reads every score of 0 from the link that gives Langfuse data. Then it adds those traces to a waiting list such as `daily-triage`. A person reviews the waiting list each morning.
- **A message on a bad score.** Open Alerts, pick where the message goes, and choose what to watch. Test it on your own score before you rely on it.

For example, a check that looks for leaks must reach a person in minutes. A check on the tone of the answer can wait for the waiting list in the morning.
