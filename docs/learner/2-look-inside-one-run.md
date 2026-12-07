# Write and read a trace

A **trace** is the record of one run: each step, in order, with its time, tokens and cost.

## Write a trace
The analyst needs three small pieces of code.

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

This is cut down to read. The real lines are in [tracing.ts](../../packages/tracing/tracing.ts), [ask.ts](../../13-marketplace-analyst/agent/ask.ts) and [agent.ts](../../13-marketplace-analyst/agent/agent.ts). The last one also tags each trace with the model and prompts, so two setups can be told apart.

The expense agent needs none of this. ADK records each run on its own.

## How it works

<!-- canvas -->
![Save every run as a trace.](../images/canvas/save-every-run-as-a-trace.svg)

> **Shows:** the tracing code. It records and names each step. It also shows the list of runs, with the slow ones first.

<!-- /canvas -->

![One trace of the analyst in Langfuse. The tree on the left lists each step. The right side shows a month chart answer with the wrong January date.](../images/langfuse-trace.png)

> **Shows:** one trace of the monthly orders question. You can see the question, the query and the answer.

Read it in this order.

1. **Top line.** This run took 9.14 seconds and cost about a tenth of a cent.
2. **The tree.** `guardrails` lets the question in. `sql-agent` reads the tables and writes the query. `analysis` writes the answer.
3. **The answer.** The question asks for January to August 2018. The first line says `2017-12-31 22:00:00`. The count is right, but a reader sees December 2017.

No error was raised. No test of "did it answer?" would catch this. A person reading the trace does.

## Watch many runs
Open Tracing in Langfuse. Filter the name to `analyst-question`. Each row is one question, with its answer and how long it took.

![The Tracing list in Langfuse, one row for each question with its answer and time.](../images/langfuse-traces.png)

> **Shows:** the Tracing list. Each row is one run of the app.

Press the `Latency (s)` heading to put the slow ones first. Open a row to see its tokens, cost and the judge's verdict.

## The same idea in ADK
`adk web` shows the same record beside the chat.

![The ADK web trace view of one expense run, with each node and its time.](../images/adk-trace.png)

> **Shows:** the ADK trace of one expense run, with each step and how long it took.

Next: [The marketplace analyst](3-marketplace-analyst.md)
