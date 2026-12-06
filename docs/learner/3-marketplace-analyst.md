# The marketplace analyst

Steps 4 to 14 of the [README](../../README.md). You decide what a good answer is, then test for it.

## How it works

<!-- canvas -->
![Follow one month question from trace to gate.](../images/canvas/follow-one-month-question-from-trace-to-gate.svg)

![Meet the marketplace analyst as our first app.](../images/canvas/meet-the-marketplace-analyst-as-our-first-app.svg)

![See how a quick look misses a fault.](../images/canvas/see-how-a-quick-look-misses-a-fault.svg)

![Set the three labels before anyone marks.](../images/canvas/set-the-three-labels-before-anyone-marks.svg)

![Name each failure from real runs.](../images/canvas/name-each-failure-from-real-runs.svg)

![Turn marks into a test set.](../images/canvas/turn-marks-into-a-test-set.svg)

![Check with code before a judge.](../images/canvas/check-with-code-before-a-judge.svg)

![Trust a judge after it agrees.](../images/canvas/trust-a-judge-after-it-agrees.svg)

![Keep the judge apart from the gate.](../images/canvas/keep-the-judge-apart-from-the-gate.svg)

![Stop a bad change with a gate.](../images/canvas/stop-a-bad-change-with-a-gate.svg)

![Fix one fault then run the test again.](../images/canvas/fix-one-fault-then-run-the-test-again.svg)

![Watch live answers after a release.](../images/canvas/watch-live-answers-after-a-release.svg)

![Pick the live answers the judge reads.](../images/canvas/pick-the-live-answers-the-judge-reads.svg)

![Look at the release test that runs today.](../images/canvas/look-at-the-release-test-that-runs-today.svg)
<!-- /canvas -->

## Look
`bun run review` asks the cheaper setup 18 questions and puts each answer in a queue.

![The review queue in Langfuse with its answers waiting to be read.](../images/langfuse-queue.png)

## Name and define
Press `Process queue` and read one answer at a time.

![One answer in the queue, a month chart with wrong dates, beside the pass or fail, must pass and way it failed fields.](../images/langfuse-mark.png)

- Pass or fail. No scale from 1 to 5.
- One line on why, in your own words.
- For a fail, a short name: the **failure mode**. Reuse a name when the fault is the same.

We found four fails in 18 answers.

| Way it failed | What we saw |
|---|---|
| unreadable label | A month shown as `2017-12-31 22:00:00` |
| changed meaning | Canceled orders were left out of "top categories", and nobody asked for that |
| confusing answer | A score "per review ID", and a dump of columns after a follow-up question |

Code checks caught two of these. A person caught the other two.

### The three labels, and who sets them
Your team sets the three labels once, before anyone marks. The PM and the tech lead agree on them together. Then every person marks the same way. In this repo, `bun run setup` makes the labels in Langfuse. The code is in [langfuse.ts](../../13-marketplace-analyst/agent/evals/langfuse.ts).

| Label | Values | The question it answers |
|---|---|---|
| `analyst-mark` | pass or fail, with one line on why | What did a person decide about this answer? |
| `analyst-blocks` | true or false | Must this case pass before we ship? |
| `analyst-failure-mode` | a short name, such as `unreadable label` | In which way did it fail? |

For example, say most fails share the name `unreadable label`. Then one new prompt rule can fix them all. So fix the largest group first.

## The test set
`bun run dataset` saves your marked answers, plus three safety cases that must always pass.

![The test set in Langfuse with the input, expected output and must pass flag of each case.](../images/langfuse-dataset.png)

## The AI judge
The judge is a Langfuse evaluator named `analyst-judge`. It reads each answer that ran a query, and saves a true or false score with one line on why. Its three rules are in [judge.md](../../13-marketplace-analyst/agent/evals/judge.md).

![The Evaluators page in Langfuse with analyst-judge marked healthy.](../images/langfuse-evaluator.png)

- One yes or no for all three rules. No scale.
- `bun run judge` compares its verdicts with your marks.
- It must catch every answer you failed, and agree on at least 9 in 10.
- Ours agreed on 17 of 18 and missed no fail. On 18 new answers it agreed on all 18.

## The gate
`bun run gate` runs the test set as a Langfuse experiment. Code checks and the judge score each answer. The gate then looks only at the cases that must pass.

![Two experiment runs side by side in Langfuse, each case with its code check and judge verdict.](../images/langfuse-compare.png)

- Our cheaper setup passed 17 of 21. Two failed cases must pass, so the answer was **no**.
- Today's setup passed 20 of 21, and the failed case did not have to pass, so the answer was **yes**.

The cheaper setup cost about 20 times less. The gate shows what that saving breaks.

### The judge and the gate do different jobs
The judge reads one answer. The gate decides about the whole release. The judge is one input to the gate.

| | The judge | The gate |
|---|---|---|
| Its job | Say pass or fail for one answer | Say yes or no for the whole app |
| What it reads | The question, the query and the answer | The code checks, the judge verdicts and the must-pass flags |
| When to trust it | When it agrees with your marks on at least 9 in 10 and misses no fail | Always. One failed must-pass case means no |
| Where it runs | On your test set and on live answers | Before a release, in your terminal or in CI |

An average can hide a blocker. For example, 20 of 21 passing sounds good. But if the one fail is a must-pass case, the answer is still **no**.

## Fix it and run it again
Read the cases that blocked. One showed a month as a date. The short prompt had lost the rule about month labels.

Add two lines to the end of [sql-agent.short.md](../../13-marketplace-analyst/agent/prompts/sql-agent.short.md):

```text
- Label a month as YYYY-MM.
- Do not filter out rows the question did not ask to leave out.
```

Run the gate on the cheaper setup again. Ours said **yes** twice, with 18 and then 20 of 21, at the same low cost. Compare the two runs under Experiments.

We wrote the lines after reading these cases. So they prove the two faults are fixed, not that every new question is safe. Add a case each time a real run fails.

## Monitor live answers
A gate checks only the questions you saved. People ask others. So the judge also reads every live question that ran a query.

We started the app on the cheaper setup, as if it had shipped, and asked for the 2018 orders by month. Under Scores in Langfuse, that answer was **False**. Each month showed as a date and time.

![The Scores page in Langfuse filtered to analyst-judge, one row per answer with true or false and why.](../images/langfuse-scores.png)

### How the live judge picks answers
The live judge is a rule that runs in the background. It never slows down the person who asked. It has three settings. You see them in Langfuse under Evaluators.

- **Which answers it reads.** Ours reads a run named `analyst-question`, and only when the app ran a query. A greeting or a refusal is skipped, because code already checks those. The filter is `FILTER` in [judge.ts](../../13-marketplace-analyst/agent/evals/judge.ts).
- **How many it reads.** Ours reads every one, which is `sampling: 1`. On a busy app, lower it to save cost. For example, `0.1` reads one answer in ten.
- **What goes into the rules.** The judge fills `judge.md` from the trace. The question comes from the input. The query comes from the trace metadata. The answer comes from the output. This is `MAPPING` in the same file.

Under Scores, then Analytics, pick `analyst-judge`. You see pass and fail over time.

![The Analytics tab with the count of true and false verdicts over time.](../images/langfuse-trend.png)

## Add the failure to the test set
Open the failed trace, press `Add to`, then Dataset, then `analyst-gold`. Clear Expected output first. The form fills it with the wrong answer.

![The Add item to datasets form, with the question as input and an empty expected output.](../images/langfuse-add.png)

![The items of analyst-gold, the question added from the app at the top.](../images/langfuse-added.png)

Run the gate again. The cheaper setup failed this case with the others, 16 of 22. Today's setup passed 22 of 22. Your test set now holds a question that came from real use.

## Deploy and compare
Restart the app on the setup that passed and ask again. Each trace carries its setup as a tag, so you can tell the two apart. Our new answer showed months as `2018-01`, and the judge said **True**.

![The new trace, tagged with today's model and prompts, with a true verdict from the judge.](../images/langfuse-deploy.png)

Then you are back at the start: watch, add what fails, run the gate.

Next: [The expense agent](4-expense-agent.md)
