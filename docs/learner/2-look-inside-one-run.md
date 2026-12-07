# 2. Write and read a trace

## 1. Hook & Goal

**The problem:** A seller asked for orders in each month of 2018. The first row should read January 2018. It read December 2017, so the whole chart was off by one month, and the seller would trust it anyway.

The server sent a normal reply, so no log showed an error. You can only see the fault by reading the answer against the question. The steps inside the run then show where it went wrong.

**Your goal:** Open one run in Langfuse, read its steps in order and find the wrong month. A **trace** is the record of one run: each step, in order, with its time, tokens and cost.

## 2. Picture & Mental Model

<!-- canvas -->
![Save every run as a trace.](../images/canvas/save-every-run-as-a-trace.svg)

> **Shows:** the tracing code. It records and names each step. It also shows the list of runs, with the slow ones first.

<!-- /canvas -->

![One trace of the analyst in Langfuse. The tree on the left lists each step. The right side shows a month chart answer with the wrong January date.](../images/langfuse-trace.png)

> **Shows:** one trace of the monthly orders question. You can see the question, the query and the answer.

| Step in the trace | What it shows | Why you check it |
|---|---|---|
| `guardrails` | Whether the question was let in | Confirms a safe question was not blocked |
| `sql-agent` | The tables it read and the query it wrote | Shows if the model wrote a bad query |
| `analysis` | The answer text | Shows what the seller saw |

## 3. Hands-On Steps

### Step 1: Read the tracing code

The analyst needs three small pieces of code. This is cut down to read:

```ts
// 1. Once, when the app starts: send every model call to Langfuse.
startTracing();

// 2. On each model call: give it a name.
await generateText({ model, prompt, telemetry: traced(name) });

// 3. Around one question: one trace, with what was asked and what came back.
startActiveObservation("analyst-question", async (span) => {
  span.update({ input: question });
  const done = await answer(question);
  span.update({ output: done.answer });
});
```

**Expect:** you can point to the line that names each model call and the line that wraps one question.

**Fix if stuck:** The real lines are in [tracing.ts](../../packages/tracing/tracing.ts), [ask.ts](../../13-marketplace-analyst/agent/ask.ts) and [agent.ts](../../13-marketplace-analyst/agent/agent.ts). The expense agent needs none of this, because ADK records each run on its own.

### Step 2: Read one trace

Open the trace in the picture above, or any `analyst-question` run in Langfuse, and read it in this order:

1. **Top line.** This run took 9.14 seconds and cost about a tenth of a cent.
2. **The tree.** `guardrails` lets the question in. `sql-agent` reads the tables and writes the query. `analysis` writes the answer.
3. **The answer.** The question asks for January to August 2018. The first line says `2017-12-31 22:00:00`.

**Expect:** you find the month shown as a date, with the count right. No error was raised, so only a person reading the trace sees it.

**Fix if stuck:** If you see no trace, open Tracing in Langfuse and filter the name to `analyst-question`.

### Step 3: Watch many runs

Open Tracing in Langfuse and filter the name to `analyst-question`. Press the `Latency (s)` heading to put the slow runs first.

![The Tracing list in Langfuse, one row for each question with its answer and time.](../images/langfuse-traces.png)

> **Shows:** the Tracing list. Each row is one run of the app.

**Expect:** one row for each question, with its answer and how long it took. Open a row to see its tokens, cost and the judge's verdict.

**Fix if stuck:** If the list is empty, run `docker ps` and check the Langfuse containers are up.

### Step 4: See the same idea in ADK

Run `adk web` for the expense agent. It shows the same record beside the chat.

![The ADK web trace view of one expense run, with each node and its time.](../images/adk-trace.png)

> **Shows:** the ADK trace of one expense run, with each step and how long it took.

**Expect:** each node of the expense run, with its time.

**Fix if stuck:** The command to start it is in [the expense agent page](4-expense-agent.md).

## 4. Code Pointer

- `packages/tracing/tracing.ts` starts tracing and names each model call.
- `13-marketplace-analyst/agent/agent.ts` wraps each question in one trace and tags it with the model and prompts.

## 5. Self-Check

**Question:** Why did normal server monitoring miss the wrong month?

**Answer:** The query ran with no error and the server sent a normal reply. Only the trace shows the wrong month in the answer.

**Next:** [3. The marketplace analyst](3-marketplace-analyst.md)
