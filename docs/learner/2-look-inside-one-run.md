# 2. Write and read a trace

## 1. Hook & Goal

**The problem:** A seller asked for orders in each month of 2018. The first row must show January 2018. It showed December 2017. So the whole chart was one month too early. The seller still trusts it.

The server sent a normal reply, so no record showed an error. You can only see the problem when you compare the answer with the question. The steps inside the run then show where it went wrong.

**Your goal:** Open one run in Langfuse, read its steps in order and find the wrong month. A **trace** is the record of one run. It lists each step in order. It also shows the time, the tokens and the cost of the run.

### New words

- **Run.** A run is one time the app answers a question.
- **Trace.** A trace is the record of one run.
- **Token.** A token is a small piece of text that the model reads or writes. The cost of a run grows with its tokens.
- **Query.** A query is a question that the app asks the data.
- **Latency.** Latency is how long a run takes.
- **Langfuse.** Langfuse is a tool that shows traces on a web page.
- **ADK.** ADK is a set of tools. The second app in this workshop uses ADK. That app tracks the money people spend.
- **Guardrails.** `guardrails` is the first step of a run. It checks that the question is safe.

## 2. Picture & Mental Model

<!-- canvas -->
![Save every run as a trace.](../images/canvas/save-every-run-as-a-trace.svg)

> **Shows:** This is the code that records traces. It records each step and gives it a label. It also shows the list of runs, with the slow ones first.
<!-- /canvas -->

![One trace of the analyst in Langfuse. The tree on the left lists each step. The right side shows a month chart answer with the wrong January date.](../images/langfuse-trace.png)

> **Shows:** This is one trace of the question about orders each month. You can see the question, the query and the answer.

| Step in the trace | What it shows | Why you check it |
|---|---|---|
| `guardrails` | Whether the question was let in | Confirms a safe question was not blocked |
| `sql-agent` | The tables it read and the query it wrote | Shows if the model wrote a bad query |
| `analysis` | The answer text | Shows what the seller saw |

## 3. Hands-On Steps

### Step 1: Read the tracing code

The app needs three small pieces of code. Here is a short version:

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

**Fix if stuck:** The real lines are in [tracing.ts](../../packages/tracing/tracing.ts), [ask.ts](../../13-marketplace-analyst/agent/ask.ts) and [agent.ts](../../13-marketplace-analyst/agent/agent.ts). The second app needs none of this, because ADK records each run on its own.

### Step 2: Read one trace

Open the trace in the picture above, or any `analyst-question` run in Langfuse, and read it in this order:

1. **Top line.** This run took 9.14 seconds and cost about a tenth of a cent.
2. **The tree.** `guardrails` checks the question and accepts it. `sql-agent` reads the tables and writes the query. `analysis` writes the answer.
3. **The answer.** The question asks for January to August 2018. The first line says `2017-12-31 22:00:00`.

**Expect:** you find the month shown as a date, with the count right. No error was raised, so only a person reading the trace sees it.

**Fix if stuck:** If you see no trace, open the page named Tracing in Langfuse. Show only the runs named `analyst-question` in the environment `ai-evals`.

### Step 3: Watch many runs

Open the page named Tracing in Langfuse and show only the runs named `analyst-question` in the environment `ai-evals`. An environment is a label that keeps the runs of one app apart from the rest. Press the `Latency (s)` heading. It shows how long each run took, and the slow runs come first.

![The Tracing list in Langfuse, one row for each question with its answer and time.](../images/langfuse-traces.png)

> **Shows:** This is the list of runs in Langfuse. Each row is one run of the app.

**Expect:** one row for each question, with its answer and how long it took. Open a row to see its tokens, cost and the judge's verdict.

**Fix if stuck:** If the list is empty, run `docker ps` and check that the Langfuse services are running.

### Step 4: See the same idea in ADK

Run `adk web` for the second app. It shows the same data next to the chat.

![The ADK web trace view of one expense run, with each node and its time.](../images/adk-trace.png)

> **Shows:** This shows one run of the second app, with each step and how long it took.

**Expect:** each node of the expense run, with its time.

**Fix if stuck:** The command to start it is on [the page for the expense agent](4-expense-agent.md).

## 4. Code Pointer

- `packages/tracing/tracing.ts` starts the records. It gives a label to each time the code calls the model.
- `13-marketplace-analyst/agent/agent.ts` puts each question inside one trace and tags it with the model and prompts.

## 5. Self-Check

**Question:** Why did the usual checks that look at the server miss the wrong month?

**Answer:** The query ran with no error. The server sent a normal reply. Only the trace shows the wrong month in the answer.

**Next:** [3. Ask the app about orders](3-marketplace-analyst.md)
