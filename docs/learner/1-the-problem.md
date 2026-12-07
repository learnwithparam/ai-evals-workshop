# 1. The problem

## 1. Hook & Goal

**The problem:** A seller asks our analyst app for the orders in each month, January to August 2018. The app writes a query, runs it and answers. The answer reads well. But the first month should be January 2018, and it shows as December 2017. The seller reads a chart that is off by one month.

No error was raised and no alert went off. In a demo, nobody would notice.

**Your goal:** Set up the workshop, then learn the six layers of a test that would have caught this. At the end of the workshop one command says yes or no to a release.

The team wanted a cheaper model. Someone asked it five questions, read five answers and shipped it. People call this a vibe check. It misses three things:

- Five questions rarely include the one that breaks.
- A wrong answer often reads as well as a right one.
- Nobody wrote down what a good answer must do, so nobody can say this one fails.

## 2. Picture & Mental Model

An **eval** is a test for an AI feature. It has three parts:

- **Cases:** real questions your app was asked, with the answers it gave.
- **A check on each case:** pass or fail. Code checks what code can tell. An **AI judge**, a model that reads the answer against your rules, checks the rest. It counts only once it agrees with a person.
- **Must-pass cases:** the ones that stop a release when they fail.

For a PM, the eval is the spec, written as cases. For an engineer, it is the test suite.

<!-- canvas -->
![Meet the test you will build.](../images/canvas/meet-the-test-you-will-build.svg)

> **Shows:** the whole test we build today. We swap in the cheaper model. A quick look says it is fine. Then the release test says yes or no.

![See the five problems every test must solve.](../images/canvas/see-the-five-problems-every-test-must-solve.svg)

> **Shows:** five problems every test must solve, each matched to one step.

![See how a team checks a change today.](../images/canvas/see-how-a-team-checks-a-change-today.svg)

> **Shows:** a team that wants a cheaper model. One person reads five answers. Later, a wrong answer reaches users.

![Look inside the release test.](../images/canvas/look-inside-the-release-test.svg)

> **Shows:** what one run of the release test checks.

![Follow the six layers from log to release.](../images/canvas/follow-the-six-layers-from-log-to-release.svg)

> **Shows:** the six layers in order, from the saved run to the release gate.

![Make the test safe to trust.](../images/canvas/make-the-test-safe-to-trust.svg)

> **Shows:** what makes the test safe to trust.

<!-- /canvas -->

The test has six **layers**. A layer is one part of the test with one job. Each layer exists because the one before it cannot do that job alone.

```mermaid
flowchart LR
  A[Trace] --> B[Review queue] --> C[Test set] --> D[Judge] --> E[Experiment] --> F[Gate]
```

| Layer | What it is | Why you need it | Where to find it |
|---|---|---|---|
| Trace | The record of one run: question, query, rows, answer, time and cost | A final answer does not say if the query or the data was wrong | Langfuse, Tracing |
| Review queue | Runs that wait for a person to mark them pass or fail | A trace shows what happened, not what good looks like | Langfuse, Human annotation |
| Test set | The marked runs, saved as cases you can run again | A queue is read once. A test set stays and grows | Langfuse, Datasets |
| Judge | A model that reads each answer against your rules | People cannot reread 21 answers after every change | Langfuse, Evaluators |
| Experiment | One run of every case on one setup, with a score for each | A fix for one case can break another | Langfuse, Datasets, Experiments |
| Gate | One command that says yes or no | A chart does not stop a release. A command can | Your terminal |

For example, the month question starts as a trace. A person marks it as a fail and names the fault. It joins the test set. Then the judge learns to catch it, an experiment shows the cheaper setup fails it, and the gate says no.

## 3. Hands-On Steps

### Step 1: Install and set up

Run these from the repo folder, as in the [README](../../README.md):

```bash
bun run setup
```

**Expect:** the first time, it writes the settings file and stops. Put your key in it as `ANTHROPIC_API_KEY`, then run the command again. The second run starts Langfuse and ends without an error.

**Fix if stuck:** If it cannot reach Docker, start Docker Desktop and run `bun run setup` again.

### Step 2: Check the code

```bash
bun run check
```

**Expect:** the line `All checks passed.`

**Fix if stuck:** If a check fails, read the first failing line. It names the file. Fix that one and run it again.

## 4. Code Pointer

- `README.md` lists every command in the order you run it.
- `13-marketplace-analyst/agent/` holds the analyst app and its tests.

## 5. Self-Check

**Question:** Why did the team's five-answer check let the December 2017 month through?

**Answer:** Five questions rarely include the one that breaks, and the wrong answer read as well as a right one. Nobody had written down what a good answer must do.

**Next:** [2. Write and read a trace](2-look-inside-one-run.md)
