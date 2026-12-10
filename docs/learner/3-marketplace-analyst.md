# 3. Ask the app about orders

## 1. Hook & Goal

**The problem:** The cheaper model passed a quick look. Five answers read fine. But one answer showed a month as a date. Two other answers changed what the seller asked for. A score of 4 out of 5 does not show any of these mistakes.

**Your goal:** You mark 18 answers and save them as a test set. You check the judge and run the gate. At the end, one command says **no** to the cheaper setup.

Then you fix it. Then you add a real mistake you saw as a new case. These are steps 4 to 14 of the [README](../../README.md).

### New words

- **Seller.** A seller is a person who sells things in the shop. The app answers the seller's questions about orders.
- **Setup.** A setup is a model plus the prompts that go with it. The cheaper setup uses a cheaper model.
- **Prompt.** A prompt is the text that tells the model what to do.
- **Query.** A query is a question that the app asks the database.
- **Trace.** A trace is the record of one run of the app.
- **Case.** A case is one test. It holds a question and the answer the app must give.
- **Test set.** A test set is the list of all your cases.
- **Must-pass case.** A must-pass case is a case that has to pass before a release.
- **Mark.** A mark is a score you give an answer: pass or fail, with one line on why.
- **Queue.** The queue is the list of answers that wait for you to mark them.
- **Failure mode.** A failure mode is a short name for the way an answer failed.
- **Judge.** The judge is a model that reads one answer and says true or false.
- **Verdict.** A verdict is the true or false result that the judge gives.
- **Gate.** The gate is one command that says yes or no to a whole release.
- **Gateway.** The gateway is a small service. It sends each call to the right model.
- **Sampling.** Sampling is how many answers the judge reads. A value of 1 means it reads every answer.

## 2. Picture & Mental Model

<!-- canvas -->
![Follow one month question from trace to gate.](../images/canvas/follow-one-month-question-from-trace-to-gate.svg)


> **Shows:** One question about a month, from start to end. You save it in Langfuse as a trace and mark it as a fail. You keep it as a case. Checks in the code and the judge test it. Then the gate says no to the cheaper setup.
![Meet the marketplace analyst as our first app.](../images/canvas/meet-the-marketplace-analyst-as-our-first-app.svg)


> **Shows:** These are the steps of the app. A safety check runs. Then the part that works with the database writes a query. The part that writes the answer replies. Code sets the order.
![See how a quick look misses a fault.](../images/canvas/see-how-a-quick-look-misses-a-fault.svg)


> **Shows:** The team switches to the cheaper setup through the gateway. One person reads five answers. The label for the month shows January as December 2017.
![Set the three labels before anyone marks.](../images/canvas/set-the-three-labels-before-anyone-marks.svg)


> **Shows:** This is how the setup command makes the labels. Then a person adds three things. The first is pass or fail.

> The second is a mark that says the case must pass. The third is a name for the failure. One prompt rule fixes the biggest group of failures.
![Name each failure from real runs.](../images/canvas/name-each-failure-from-real-runs.svg)


> **Shows:** These are 18 saved answers from the cheaper setup. A score of 4 out of 5 for how helpful the answer is does not show what went wrong. So you read each answer instead. Three kinds of failure appear.

> Some answers show a date that people cannot read. Some answers change the meaning of the question. Some replies confuse the reader.
![Turn marks into a test set.](../images/canvas/turn-marks-into-a-test-set.svg)


> **Shows:** You save 18 marked answers and three safety questions into one test set in Langfuse. Then a person turns on the switch that marks a case as must-pass.
![Check with code before a judge.](../images/canvas/check-with-code-before-a-judge.svg)


> **Shows:** This is why checks in the code come before the judge. A judge for everything is slow and costs money. Checks in the code give the same result every time. There are three of them.

> One checks the part of the web address after the site name. One checks the lines of data against a correct query. One checks the chart.
![Trust a judge after it agrees.](../images/canvas/trust-a-judge-after-it-agrees.svg)


> **Shows:** This is how you check the judge. Your marks on 18 answers go into a checker in Langfuse. The checker has three rules for the judge. The first judge disagrees with you on 2 of 18. One clearer rule makes it agree on 17 of 18.
![Keep the judge apart from the gate.](../images/canvas/keep-the-judge-apart-from-the-gate.svg)


> **Shows:** The gate reads three things. The judge gives one verdict. The checks in the code and the must-pass marks are the other two.
![Stop a bad change with a gate.](../images/canvas/stop-a-bad-change-with-a-gate.svg)


> **Shows:** The 21 cases run on the cheaper setup in a test run in Langfuse. The share of cases that pass looks close to good. But the gate looks at each must-pass case.
![Fix one fault then run the test again.](../images/canvas/fix-one-fault-then-run-the-test-again.svg)


> **Shows:** A person reads the failed run. Two prompt lines put the rule about months back. The same 21 cases run once more. A new real mistake becomes a new case.
![Watch live answers after a release.](../images/canvas/watch-live-answers-after-a-release.svg)


> **Shows:** A seller asks a question. The app answers on the cheaper setup. A wrong answer shows no error. The judge scores it. If the judge fails the answer, that answer adds one more case to the test set.
![Pick the live answers the judge reads.](../images/canvas/pick-the-live-answers-the-judge-reads.svg)


> **Shows:** This is how you choose the answers the judge reads. A step picks the checks that ran a query. You choose how many answers the judge reads. The trace fills in the rules for the judge.
![Look at the release test that runs today.](../images/canvas/look-at-the-release-test-that-runs-today.svg)

> **Shows:** This is the test as it runs today. It has traces, marked answers and a test set of 22 cases. A judge you trust and a gate block the cheaper setup.
<!-- /canvas -->

Three labels carry the whole test. Your team sets them once, before anyone marks. One person decides what the product must do. Another person writes the code.

The two of them agree on the labels together. Then every person marks the same way. `bun run setup` makes them in Langfuse.

| Label | Values | The question it answers |
|---|---|---|
| `analyst-mark` | pass or fail, with one line on why | What did a person decide about this answer? |
| `analyst-blocks` | true or false | Must this case pass before we ship? |
| `analyst-failure-mode` | a short name, such as `unreadable label` | In which way did it fail? |

The judge and the gate do different jobs. The judge reads one answer. The gate decides about the whole release. The judge is one part of what the gate reads.

| | The judge | The gate |
|---|---|---|
| Its job | Say pass or fail for one answer | Say yes or no for the whole app |
| What it reads | The question, the query and the answer | The code checks, the judge verdicts and the must-pass flags |
| When to trust it | When it agrees with your marks on at least 9 in 10 and misses no fail | Always. One failed must-pass case means no |
| Where it runs | On your test set and on live answers | Before a release, in your terminal or in CI |

An overall score can hide a case that stops the release. For example, 20 of 21 passing sounds good. But if the one fail is a must-pass case, the answer is still **no**.

## 3. Hands-On Steps

### Step 1: Look at the cheaper setup

```bash
bun run review
```

**Expect:** `18 answers are in the queue "analyst-review".` Ours cost about US$0.08.

**Fix if stuck:** If the queue is empty, run `bun run setup` and then `bun run review` again.

![The review queue in Langfuse with its answers waiting to be read.](../images/langfuse-queue.png)

> **Shows:** This is the queue in the tab where people mark answers. Answers wait there for a person to mark them.

### Step 2: Name each failure

In Langfuse, press `Process queue` and read one answer at a time.

![One answer in the queue, a month chart with wrong dates, beside the pass or fail, must pass and way it failed fields.](../images/langfuse-mark.png)

> **Shows:** This is one answer next to three boxes. One box holds pass or fail. One box holds the must-pass mark. One box holds the way it failed.

- Mark each answer as pass or fail. Do not rate it from 1 to 5.
- Write one line on why, in your own words.
- Give each fail a short name for what went wrong. This name is the **failure mode**. Use a name again when the problem is the same.

**Expect:** about four fails in 18 answers. We found these:

| Way it failed | What we saw |
|---|---|
| unreadable label | A month shown as `2017-12-31 22:00:00` |
| changed meaning | Canceled orders were left out of "top categories", and nobody asked for that |
| confusing answer | A score "per review ID", and a dump of columns after a follow-up question |

The checks in the code caught two of these. A person caught the other two. If most fails share one name, one new prompt rule can fix them. Fix the largest group first.

**Fix if stuck:** Do you have no time to mark? `bun run marks` adds the marks for the problems we found. The marks it adds replace your own. Your answers are a little different from ours, so read them anyway.

### Step 3: Save the test set

```bash
bun run dataset
```

**Expect:** `18 marked answers and 3 safety cases are in "analyst-gold".` Then the count of each way it failed.

**Fix if stuck:** The command reads your marks. If it finds none, mark the answers in the queue or run `bun run marks`.

![The test set in Langfuse with the input, expected output and must pass flag of each case.](../images/langfuse-dataset.png)

> **Shows:** This is the test set in Langfuse. Each case has an input and the output we expect. It also has a must-pass mark.

### Step 4: Check the AI judge

The judge is a check in Langfuse that scores answers. Its name is `analyst-judge`. It reads each answer that ran a query. It saves a true or false score with one line on why. Its three rules are in [judge.md](../../13-marketplace-analyst/agent/evals/judge.md).

```bash
bun run judge
```

**Expect:** `The judge agrees on N of 18.` It counts in the gate only if it catches every answer you failed and agrees on at least 9 in 10. Ours agreed on 17 of 18 and missed no fail. On 18 new answers it agreed on all 18.

**Fix if stuck:** If the judge matches your marks on fewer than 9 of 10 answers, make the rule in `judge.md` clearer. Then run it again.

![The Evaluators page in Langfuse with analyst-judge marked healthy.](../images/langfuse-evaluator.png)

> **Shows:** This is the Evaluators page in Langfuse. Langfuse shows the judge as healthy.

### Step 5: Run the gate on the cheaper setup

```bash
ANALYST_MODEL=claude-haiku-5-5 ANALYST_PROMPTS=short bun run gate
```

**Expect:** `NO, do not ship.`, the cases that block it and a link to the run. Ours passed 17 of 21 and blocked the monthly orders chart and the top categories.

**Fix if stuck:** The numbers change a little with the model. What matters is that a must-pass case fails and the answer is no.

![Two experiment runs side by side in Langfuse, each case with its code check and judge verdict.](../images/langfuse-compare.png)

> **Shows:** These are two runs side by side. Each case has a score from a check in the code and a score from the judge.

### Step 6: Run the gate on today's setup

```bash
bun run gate
```

**Expect:** `YES, safe to ship.` Ours passed 20 of 21, and the failed case did not have to pass. The cheaper setup cost about 20 times less, and the gate shows what that saving breaks.

**Fix if stuck:** If it says no, read the case that stopped it before you say the model is wrong.

### Step 7: Fix it and run it again

Read the cases that blocked. One showed a month as a date. The short prompt had lost the rule about how to write each month. Add two lines to the end of [sql-agent.short.md](../../13-marketplace-analyst/agent/prompts/sql-agent.short.md):

```text
- Label a month as YYYY-MM.
- Do not filter out rows the question did not ask to leave out.
```

Run the gate on the cheaper setup again:

```bash
ANALYST_MODEL=claude-haiku-5-5 ANALYST_PROMPTS=short bun run gate
```

**Expect:** `YES, safe to ship.` Ours passed 18 and then 20 of 21, at the same low cost. Compare the two runs under Experiments.

**Fix if stuck:** A model can give different answers, so read any case that still blocks. We wrote the two lines after we read these cases. They show that we fixed these two faults. They do not show that every new question is safe. Add a case each time a real run fails.

### Step 8: Watch live answers

A gate checks only the questions you saved. People ask other questions. Start the app on the cheaper setup, as if you had released it. Then ask for the 2018 orders by month:

```bash
ANALYST_MODEL=claude-haiku-5-5 ANALYST_PROMPTS=short bun run dev
```

**Expect:** in Langfuse, under Scores, a new `analyst-judge` row for your question. Ours was **False**, because each month showed as a date and time.

**Fix if stuck:** The judge runs in the background, so wait a minute and refresh the Scores page.

![The Scores page in Langfuse filtered to analyst-judge, one row per answer with true or false and why.](../images/langfuse-scores.png)

> **Shows:** This is the list of scores. Each row is one verdict.

The live judge is a rule with three settings. You see these settings in Langfuse on the tab named Evaluators, where the rules live.

- **Which answers it reads.** Ours reads a run named `analyst-question` in the environment `ai-evals`, and only when the app ran a query. So it never marks the runs of another app that shares your Langfuse. The judge skips a hello. It also skips a time when the app will not check the answer. Code already checks those cases. The filter is `FILTER` in [judge.ts](../../13-marketplace-analyst/agent/evals/judge.ts).
- **How many it reads.** Our judge reads every answer. The code names this setting `sampling`. Our code sets `sampling: 1`. On a busy app, lower it to save cost. For example, `0.1` reads one answer in ten.
- **What goes into the rules.** The judge fills `judge.md` from the trace. The question comes from the input. The query comes from the extra details on the trace. The answer comes from the output. The part named `MAPPING` in the same file links each of these to its place.

Under Scores, open the tab named Analytics, which has charts. Pick `analyst-judge` to see pass and fail over time.

![The Analytics tab with the count of true and false verdicts over time.](../images/langfuse-trend.png)

> **Shows:** This is the Analytics tab, which shows numbers. It counts true and false verdicts over time.

### Step 9: Add the failure to the test set

Open the failed trace, press `Add to`, then Dataset, then `analyst-gold`. Clear Expected output first. The form fills the Expected output box with the wrong answer.

![The Add item to datasets form, with the question as input and an empty expected output.](../images/langfuse-add.png)

> **Shows:** This is the form that adds an item to the test set.

**Expect:** `analyst-gold` has one more item, with your question.

**Fix if stuck:** If the new case passes when it must fail, check that you cleared Expected output.

![The items of analyst-gold, the question added from the app at the top.](../images/langfuse-added.png)

> **Shows:** These are the items of `analyst-gold`, with the new question at the top.

Run the gate on both setups again:

```bash
ANALYST_MODEL=claude-haiku-5-5 ANALYST_PROMPTS=short bun run gate
bun run gate
```

**Expect:** your case shows as `live-` and eight characters. Ours blocked the cheaper setup, with 16 of 22 passed, and passed today's setup with 22 of 22.

**Fix if stuck:** A case you add must pass. If there is no query to compare against, the app must run one. Code checks the numbers. The judge reads the answer. If you do not trust the judge yet, the case fails.

### Step 10: Deploy and compare

Stop the app. Restart it on the setup that passed, and ask the same question again:

```bash
bun run dev
```

**Expect:** the new trace has the tag `claude-sonnet-5-5, full prompts`, and the earlier one `claude-haiku-5-5, short prompts`. Ours went from False to True, with months as `2018-01`. Stop the app when you are done.

**Fix if stuck:** Each trace carries its setup as a tag. If you cannot tell two traces apart, open their tags in Tracing.

![The new trace, tagged with today's model and prompts, with a true verdict from the judge.](../images/langfuse-deploy.png)

> **Shows:** This is the new trace. The app adds today's setup as a tag. Its verdict is True.

Then you are back at the start. You watch, you add what fails, and you run the gate.

## 4. Code Pointer

- `13-marketplace-analyst/agent/evals/judge.md` holds the three rules of the judge. `judge.ts` in the same folder holds the rule that picks which items count, and the table that turns each result into its label.
- `13-marketplace-analyst/agent/evals/langfuse.ts` makes the three labels.

## 5. Self-Check

**Question:** The gate passed 20 of 21 cases and still said no. Why did it say no?

**Answer:** The one failed case was a must-pass case. An overall score can hide a case that stops the release. So one failed must-pass case means no.

**Next:** [4. Test an app that checks spending](4-expense-agent.md)
