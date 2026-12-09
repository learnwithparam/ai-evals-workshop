# 1. The problem

## 1. Hook & Goal

**The app:** A marketplace analyst. A seller asks it for order counts from a database, and it answers with a table or a chart.

**The problem:** A seller asks our app for the orders in each month, January to August 2018. The app asks the data a question, runs it and answers. The answer reads well. But the first month must be January 2018, and it shows as December 2017. The seller reads a chart that is off by one month.

The app showed no error and sent no warning. In a demo, nobody notices.

**Your goal:** Set up the workshop. Then learn the six layers of a test that catches this mistake. At the end of the workshop one command says yes or no to a release.

The team wanted a cheaper model. One person asked it five questions and read five answers. Then that person released it. This is a quick test by feel. It misses three things:

- Five questions rarely include the one that breaks.
- A wrong answer often reads as well as a right one.
- Nobody wrote down what a good answer must do, so nobody can say this one fails.

### New words

- **Trace.** A trace is the record of one run. It lists each step, such as the question, the data and the answer.
- **Query.** A query is a question that the app asks the data.
- **Layer.** A layer is one part of the test with one job.
- **Review queue.** The review queue is a list of runs that wait for a person to mark each one pass or fail.
- **Test set.** The test set is the list of marked runs that you save and run again.
- **Experiment.** An experiment runs every case on one setup and gives each case a score.
- **Gate.** The gate is one command that says yes or no to a release.
- **Langfuse.** Langfuse is the tool that shows these records on a web page.

## 2. Picture & Mental Model

A test for an AI feature has three parts. The test checks how good the answers are.

- **Cases:** Each case holds a real question that people asked your app, and the answer it gave.
- **A check on each case:** pass or fail. Code checks what code can tell. A **judge** checks the rest. A judge is a model that reads the answer against your rules. It counts only once it agrees with a person.
- **Must-pass cases:** Some cases stop a release when they fail.

For the person who decides what the app must do, the test is the rulebook, written as cases. For an engineer, it is a set of tests.

<!-- canvas -->
![Meet the test you will build.](../images/canvas/meet-the-test-you-will-build.svg)

> **Shows:** We build the whole test today. We swap in the cheaper model. We look at it fast. It looks fine. Then the release test says yes or no.

![See the five problems every test must solve.](../images/canvas/see-the-five-problems-every-test-must-solve.svg)

> **Shows:** Every test must solve five problems. Each one matches a step.

![See how a team checks a change today.](../images/canvas/see-how-a-team-checks-a-change-today.svg)

> **Shows:** A team wants a cheaper model. One person reads five answers. Later, a wrong answer reaches users.

![Look inside the release test.](../images/canvas/look-inside-the-release-test.svg)

> **Shows:** This is what one run of the release test checks.

![Follow the six layers from log to release.](../images/canvas/follow-the-six-layers-from-log-to-release.svg)

> **Shows:** We check six layers in order, from the saved run to the release gate.

![Make the test safe to trust.](../images/canvas/make-the-test-safe-to-trust.svg)

> **Shows:** This is what makes the test safe to trust.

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

Take the question about the month. It starts as a trace. A person marks it as a fail and names the fault. It joins the test set.

Then the judge learns to catch it. An experiment shows that the cheaper setup fails it. Then the gate says no.

## 3. Hands-On Steps

### Step 1: Install and set up

Run these from the repo folder, as in the [README](../../README.md):

```bash
bun run setup
```

**Expect:** the first time, it writes the settings file and stops. Put your key in it as `ANTHROPIC_API_KEY`, then run the command again. The second run starts Langfuse and ends without an error.

**Fix if stuck:** If setup cannot connect to Docker, start Docker Desktop and run `bun run setup` again.

### Step 2: Check the code

```bash
bun run check
```

**Expect:** the line `All checks passed.`

**Fix if stuck:** If a check fails, read the first failing line. It names the file. Fix that one and run it again.

## 4. Code Pointer

- `README.md` lists every command in the order you run it.
- `13-marketplace-analyst/agent/` holds the code of the app and its tests.

## 5. Self-Check

**Question:** Why did the team's check with five answers miss the December 2017 mistake?

**Answer:** Five questions rarely include the one that breaks. The wrong answer also looked as good as a right one. Nobody had written down what a good answer must do.

**Next:** [2. Write and read a trace](2-look-inside-one-run.md)
