# The problem

## A wrong answer that reads well
A seller asks our analyst app for the number of orders in each month, January to August 2018. The app writes a query, runs it and answers. The answer reads well. But the first month shows as December 2017.

No error was raised. No alert went off. In a demo, nobody would notice.

## How it got through
The team wanted a cheaper model. Someone asked it five questions and read five answers. They all looked fine, so the team shipped it.

Most teams check an AI change this way. People call it a vibe check. It misses three things.
- Five questions rarely include the one that breaks.
- A wrong answer often reads as well as a right one.
- Nobody wrote down what a good answer must do, so nobody can say this one fails.

## What it costs you
- **If you are a PM:** you wrote "answers questions accurately". Is a month shown as the wrong date accurate? The team argues about it. The seller who saw it leaves and files no ticket.
- **If you are an engineer:** each model or prompt change is a guess. A score of 4.2 out of 5 went down, but it does not say what broke.

## What an eval is
An **eval** is a test for an AI feature. It has three parts.
- **Cases:** real questions your app was asked, with the answers it gave.
- **A check on each case:** pass or fail. Code checks what code can tell, such as the numbers. An **AI judge**, a model that reads the answer against your rules, checks the rest. It counts only once it agrees with a person.
- **Must-pass cases:** the ones that stop a release when they fail.

For a PM, the eval is the spec, written as cases. For an engineer, it is the test suite. How many fails you accept is a choice you make together.

## Today's change
The team still wants the cheaper model. It costs about 20 times less. We find out if it is safe. The same steps work for any change: a new prompt, a new tool or new data.

## How it works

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

## Six layers, in this order
The test has six **layers**. A layer is one part of the test with one job. Each layer exists because the one before it cannot do that job alone.

```mermaid
flowchart LR
  A[Trace] --> B[Review queue] --> C[Test set] --> D[Judge] --> E[Experiment] --> F[Gate]
```

| Layer | What it is | Why we need it | Where to find it |
|---|---|---|---|
| Trace | The record of one run: the question, the query, the rows, the answer, the time and the cost. | A final answer does not say if the query or the data was wrong. | Langfuse, Tracing |
| Review queue | A list of runs that wait for a person to mark them pass or fail. | A trace shows what happened. It does not say what good looks like. | Langfuse, Human annotation |
| Test set | The marked runs, saved as cases you can run again. | A queue is read once. A test set stays and grows. | Langfuse, Datasets |
| Judge | A model that reads each answer against your rules. | People cannot reread 21 answers after every change. | Langfuse, Evaluators |
| Experiment | One run of every case on one setup, with a score for each. | A fix for one case can break another. Two runs side by side show it. | Langfuse, Datasets, Experiments |
| Gate | One command that says yes or no. | A chart does not stop a release. A command can. | Your terminal |

For example, the month question starts as a trace. A person marks it as a fail and names the fault. It joins the test set.

Then the judge learns to catch it. An experiment shows the cheaper setup fails it. The gate says no.

## The five steps
The steps you follow map onto the six layers.

| Step | Question | Layers it uses |
|---|---|---|
| Look | What did the app really answer? | Trace |
| Name | In which ways does it fail? | Review queue |
| Define | What must a good answer do, yes or no? | Test set |
| Measure | How many cases pass on each setup? | Judge, Experiment |
| Gate | Did a case that must pass fail? | Gate |

## The test of this workshop
At the end, one command answers the question with yes or no. A no names the case that failed.

Next: [Look inside one run](2-look-inside-one-run.md)
