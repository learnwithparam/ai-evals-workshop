# 3. The marketplace analyst

## 1. Hook & Goal

**The problem:** The cheaper model passed a quick look. Five answers read fine. But one month showed as a date, and two answers changed what the seller asked for. A score of 4 out of 5 names none of these faults.

**Your goal:** Mark 18 answers, save them as a test set, check the judge and run the gate. At the end one command says **no** to the cheaper setup, you fix it, and you add a live failure as a new case. These are steps 4 to 14 of the [README](../../README.md).

## 2. Picture & Mental Model

<!-- canvas -->
![Follow one month question from trace to gate.](../images/canvas/follow-one-month-question-from-trace-to-gate.svg)

> **Shows:** one month question from start to end. It is saved as a Langfuse trace and you mark it as a fail. It is kept as a test case. Code checks and a judge test it. The release gate then says no to the cheaper setup.

![Meet the marketplace analyst as our first app.](../images/canvas/meet-the-marketplace-analyst-as-our-first-app.svg)

> **Shows:** the steps of the app. A safety check runs, then the SQL agent writes a query. The answer writer replies, and code sets the order.

![See how a quick look misses a fault.](../images/canvas/see-how-a-quick-look-misses-a-fault.svg)

> **Shows:** the team switches to the cheaper setup through the gateway. One person reads five answers. A month label shows January as December 2017.

![Set the three labels before anyone marks.](../images/canvas/set-the-three-labels-before-anyone-marks.svg)

> **Shows:** how the labels are made. The setup command makes them. A person then adds a pass or fail, a must pass flag and a failure name. One prompt rule fixes the biggest group of failures.

![Name each failure from real runs.](../images/canvas/name-each-failure-from-real-runs.svg)

> **Shows:** 18 saved answers from the cheaper setup. A helpfulness score of 4 out of 5 names no fault. So you read each answer instead. Three kinds of failure appear: an unreadable month label, a changed meaning and a confusing reply.

![Turn marks into a test set.](../images/canvas/turn-marks-into-a-test-set.svg)

> **Shows:** 18 marked answers and three safety questions. They are saved into one test set in Langfuse. A person sets the must pass flag.

![Check with code before a judge.](../images/canvas/check-with-code-before-a-judge.svg)

> **Shows:** why code comes before a judge. A judge for everything is slow and costs money. Code checks give the same result every time. There is a route check, a row check against a true query and a chart check.

![Trust a judge after it agrees.](../images/canvas/trust-a-judge-after-it-agrees.svg)

> **Shows:** how you check the judge. Your marks on 18 answers and three judge rules go into a Langfuse evaluator. The first judge differs from you on 2 of 18. One clearer rule makes it agree on 17 of 18.

![Keep the judge apart from the gate.](../images/canvas/keep-the-judge-apart-from-the-gate.svg)

> **Shows:** the gate reads three things. The judge verdict is one. Code checks and must pass flags are the other two.

![Stop a bad change with a gate.](../images/canvas/stop-a-bad-change-with-a-gate.svg)

> **Shows:** the 21 test cases run on the cheaper setup in a Langfuse experiment. The pass share looks close to good. But the gate checks each must pass case.

![Fix one fault then run the test again.](../images/canvas/fix-one-fault-then-run-the-test-again.svg)

> **Shows:** a person reads the failed run. Two prompt lines put the month rule back. The same 21 cases run once more. A new real fault becomes a new case.

![Watch live answers after a release.](../images/canvas/watch-live-answers-after-a-release.svg)

> **Shows:** a seller asks a question and the live analyst answers on the cheaper setup. A wrong live answer raises no error. The AI judge scores it. A failed live answer adds one more case to the test set.

![Pick the live answers the judge reads.](../images/canvas/pick-the-live-answers-the-judge-reads.svg)

> **Shows:** which live answers the judge reads. A filter picks the runs that ran a query. A sample size sets how many answers the judge reads. Variables fill the rules from the trace.

![Look at the release test that runs today.](../images/canvas/look-at-the-release-test-that-runs-today.svg)

> **Shows:** the test as it runs today. It has traces, marked answers and a test set of 22 cases. A trusted judge and a gate block the cheaper setup.

<!-- /canvas -->

Three labels carry the whole test. Your team sets them once, before anyone marks. The PM and the tech lead agree on them together, so every person marks the same way. `bun run setup` makes them in Langfuse.

| Label | Values | The question it answers |
|---|---|---|
| `analyst-mark` | pass or fail, with one line on why | What did a person decide about this answer? |
| `analyst-blocks` | true or false | Must this case pass before we ship? |
| `analyst-failure-mode` | a short name, such as `unreadable label` | In which way did it fail? |

The judge and the gate do different jobs. The judge reads one answer. The gate decides about the whole release, and the judge is one input to it.

| | The judge | The gate |
|---|---|---|
| Its job | Say pass or fail for one answer | Say yes or no for the whole app |
| What it reads | The question, the query and the answer | The code checks, the judge verdicts and the must-pass flags |
| When to trust it | When it agrees with your marks on at least 9 in 10 and misses no fail | Always. One failed must-pass case means no |
| Where it runs | On your test set and on live answers | Before a release, in your terminal or in CI |

An average can hide a blocker. For example, 20 of 21 passing sounds good. But if the one fail is a must-pass case, the answer is still **no**.

## 3. Hands-On Steps

### Step 1: Look at the cheaper setup

```bash
bun run review
```

**Expect:** `18 answers are in the queue "analyst-review".` Ours cost about US$0.08.

**Fix if stuck:** If the queue is empty, run `bun run setup` and then `bun run review` again.

![The review queue in Langfuse with its answers waiting to be read.](../images/langfuse-queue.png)

> **Shows:** the queue in Human annotation, with its answers waiting.

### Step 2: Name each failure

In Langfuse, press `Process queue` and read one answer at a time.

![One answer in the queue, a month chart with wrong dates, beside the pass or fail, must pass and way it failed fields.](../images/langfuse-mark.png)

> **Shows:** one answer next to the fields for pass or fail, must pass and the way it failed.

- Pass or fail. No scale from 1 to 5.
- One line on why, in your own words.
- For a fail, a short name: the **failure mode**. Reuse a name when the fault is the same.

**Expect:** about four fails in 18 answers. We found these:

| Way it failed | What we saw |
|---|---|
| unreadable label | A month shown as `2017-12-31 22:00:00` |
| changed meaning | Canceled orders were left out of "top categories", and nobody asked for that |
| confusing answer | A score "per review ID", and a dump of columns after a follow-up question |

Code checks caught two of these. A person caught the other two. If most fails share one name, one new prompt rule can fix them all, so fix the largest group first.

**Fix if stuck:** No time to mark? `bun run marks` adds the marks for the faults we found, and they replace your own. Your answers differ a little from ours, so read them anyway.

### Step 3: Save the test set

```bash
bun run dataset
```

**Expect:** `18 marked answers and 3 safety cases are in "analyst-gold".` Then the count of each way it failed.

**Fix if stuck:** The command reads your marks. If it finds none, mark the queue or run `bun run marks`.

![The test set in Langfuse with the input, expected output and must pass flag of each case.](../images/langfuse-dataset.png)

> **Shows:** the test set in Langfuse. Each case has an input, an expected output and a must pass flag.

### Step 4: Check the AI judge

The judge is a Langfuse evaluator named `analyst-judge`. It reads each answer that ran a query and saves a true or false score with one line on why. Its three rules are in [judge.md](../../13-marketplace-analyst/agent/evals/judge.md).

```bash
bun run judge
```

**Expect:** `The judge agrees on N of 18.` It counts in the gate only if it catches every answer you failed and agrees on at least 9 in 10. Ours agreed on 17 of 18 and missed no fail. On 18 new answers it agreed on all 18.

**Fix if stuck:** If it agrees on fewer than 9 in 10, make the rule in `judge.md` clearer and run it again.

![The Evaluators page in Langfuse with analyst-judge marked healthy.](../images/langfuse-evaluator.png)

> **Shows:** the Evaluators page in Langfuse, with analyst-judge marked healthy.

### Step 5: Run the gate on the cheaper setup

```bash
ANALYST_MODEL=claude-haiku-5-5 ANALYST_PROMPTS=short bun run gate
```

**Expect:** `NO, do not ship.`, the cases that block it and a link to the run. Ours passed 17 of 21 and blocked the monthly orders chart and the top categories.

**Fix if stuck:** The numbers vary a little with the model. What matters is that a must-pass case fails and the answer is no.

![Two experiment runs side by side in Langfuse, each case with its code check and judge verdict.](../images/langfuse-compare.png)

> **Shows:** two runs side by side. Each case has a code check and a judge verdict.

### Step 6: Run the gate on today's setup

```bash
bun run gate
```

**Expect:** `YES, safe to ship.` Ours passed 20 of 21, and the failed case did not have to pass. The cheaper setup cost about 20 times less, and the gate shows what that saving breaks.

**Fix if stuck:** If it says no, read the case that blocked it before you blame the model.

### Step 7: Fix it and run it again

Read the cases that blocked. One showed a month as a date, because the short prompt had lost the rule about month labels. Add two lines to the end of [sql-agent.short.md](../../13-marketplace-analyst/agent/prompts/sql-agent.short.md):

```text
- Label a month as YYYY-MM.
- Do not filter out rows the question did not ask to leave out.
```

Run the gate on the cheaper setup again:

```bash
ANALYST_MODEL=claude-haiku-5-5 ANALYST_PROMPTS=short bun run gate
```

**Expect:** `YES, safe to ship.` Ours passed 18 and then 20 of 21, at the same low cost. Compare the two runs under Experiments.

**Fix if stuck:** A model varies, so read any case that still blocks. We wrote the two lines after reading these cases, so they prove these two faults are fixed, not that every new question is safe. Add a case each time a real run fails.

### Step 8: Watch live answers

A gate checks only the questions you saved. People ask others. Start the app on the cheaper setup, as if it had shipped, and ask for the 2018 orders by month:

```bash
ANALYST_MODEL=claude-haiku-5-5 ANALYST_PROMPTS=short bun run dev
```

**Expect:** in Langfuse, under Scores, a new `analyst-judge` row for your question. Ours was **False**, because each month showed as a date and time.

**Fix if stuck:** The judge runs in the background, so wait a minute and reload the Scores page.

![The Scores page in Langfuse filtered to analyst-judge, one row per answer with true or false and why.](../images/langfuse-scores.png)

> **Shows:** the Scores list. Each row is one verdict.

The live judge is a rule with three settings. You see them in Langfuse under Evaluators.

- **Which answers it reads.** Ours reads a run named `analyst-question`, and only when the app ran a query. A greeting or a refusal is skipped, because code already checks those. The filter is `FILTER` in [judge.ts](../../13-marketplace-analyst/agent/evals/judge.ts).
- **How many it reads.** Ours reads every one, which is `sampling: 1`. On a busy app, lower it to save cost. For example, `0.1` reads one answer in ten.
- **What goes into the rules.** The judge fills `judge.md` from the trace. The question comes from the input. The query comes from the trace metadata. The answer comes from the output. This is `MAPPING` in the same file.

Under Scores, then Analytics, pick `analyst-judge` to see pass and fail over time.

![The Analytics tab with the count of true and false verdicts over time.](../images/langfuse-trend.png)

> **Shows:** the Analytics tab, with true and false verdicts counted over time.

### Step 9: Add the failure to the test set

Open the failed trace, press `Add to`, then Dataset, then `analyst-gold`. Clear Expected output first. The form fills it with the wrong answer.

![The Add item to datasets form, with the question as input and an empty expected output.](../images/langfuse-add.png)

> **Shows:** the Add item to datasets form.

**Expect:** `analyst-gold` has one more item, with your question.

**Fix if stuck:** If the new case passes when it should fail, check you cleared Expected output.

![The items of analyst-gold, the question added from the app at the top.](../images/langfuse-added.png)

> **Shows:** the items of `analyst-gold`, with the new question at the top.

Run the gate on both setups again:

```bash
ANALYST_MODEL=claude-haiku-5-5 ANALYST_PROMPTS=short bun run gate
bun run gate
```

**Expect:** your case shows as `live-` and eight characters. Ours blocked the cheaper setup, with 16 of 22 passed, and passed today's setup with 22 of 22.

**Fix if stuck:** A case you add must pass. With no reference query, a query must run, code checks the numbers and the judge reads the answer. If the judge is not trusted yet, the case fails.

### Step 10: Deploy and compare

Stop the app. Restart it on the setup that passed, and ask the same question again:

```bash
bun run dev
```

**Expect:** the new trace has the tag `claude-sonnet-5-5, full prompts`, and the earlier one `claude-haiku-5-5, short prompts`. Ours went from False to True, with months as `2018-01`. Stop the app when you are done.

**Fix if stuck:** Each trace carries its setup as a tag. If you cannot tell two traces apart, open their tags in Tracing.

![The new trace, tagged with today's model and prompts, with a true verdict from the judge.](../images/langfuse-deploy.png)

> **Shows:** the new trace, tagged with today's setup, with a True verdict.

Then you are back at the start: watch, add what fails, run the gate.

## 4. Code Pointer

- `13-marketplace-analyst/agent/evals/judge.md` holds the three rules of the judge. `judge.ts` in the same folder holds its filter and its mapping.
- `13-marketplace-analyst/agent/evals/langfuse.ts` makes the three labels.

## 5. Self-Check

**Question:** The gate passed 20 of 21 cases and still said no. Why?

**Answer:** The one failed case was a must-pass case. An average can hide a blocker, so one failed must-pass case means no.

**Next:** [4. The expense agent](4-expense-agent.md)
