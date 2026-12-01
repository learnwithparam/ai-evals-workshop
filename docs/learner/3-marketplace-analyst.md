# The marketplace analyst

Steps 4 to 9 of the [README](../../README.md). You decide what a good answer is, then test for it.

## How it works

<!-- canvas -->
![Meet the marketplace analyst.](../images/canvas/meet-the-marketplace-analyst.svg)

![See how a quick look misses a fault.](../images/canvas/see-how-a-quick-look-misses-a-fault.svg)

![Name each failure from real runs.](../images/canvas/name-each-failure-from-real-runs.svg)

![Turn marks into a test set.](../images/canvas/turn-marks-into-a-test-set.svg)

![Check with code before a judge.](../images/canvas/check-with-code-before-a-judge.svg)

![Trust a judge after it agrees.](../images/canvas/trust-a-judge-after-it-agrees.svg)

![Stop a bad change with a gate.](../images/canvas/stop-a-bad-change-with-a-gate.svg)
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

## The test set
`bun run dataset` saves your marked answers, plus three safety cases that must always pass.

![The test set in Langfuse with the input, expected output and must pass flag of each case.](../images/langfuse-dataset.png)

## The AI judge
`bun run judge` asks a model to mark the same answers with the three rules in [judge.md](../../13-marketplace-analyst/agent/evals/judge.md).

- One answer yes or no per rule. No score.
- It must catch every answer you failed, and agree on at least 9 in 10.
- Ours first agreed on 16 of 18. Both misses were filters in the query. We added one rule line, and it agreed on 18 of 18.

## The gate
`bun run gate` runs the test set again and looks only at the cases that must pass.

- Our cheaper setup passed 16 of 21. Two failed cases must pass, so the answer was **no**.
- Today's setup passed 21 of 21, so the answer was **yes**.

The cheaper setup cost about 20 times less. The gate shows what that saving breaks.

Next: [The expense agent](4-expense-agent.md)
