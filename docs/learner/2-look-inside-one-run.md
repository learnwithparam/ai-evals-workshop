# Look inside one run

A **trace** is the record of one run: each step, in order, with its time, tokens and cost.

## How it works

<!-- canvas -->
![Save every run as a trace.](../images/canvas/save-every-run-as-a-trace.svg)
<!-- /canvas -->

![One trace of the analyst in Langfuse. The tree on the left lists each step. The right side shows a month chart answer with the wrong January date.](../images/langfuse-trace.png)

Read it in this order.

1. **Top line.** This run took 9.14 seconds and cost about a tenth of a cent.
2. **The tree.** `guardrails` lets the question in. `sql-agent` reads the tables and writes the query. `analysis` writes the answer.
3. **The answer.** The question asks for January to August 2018. The first line says `2017-12-31 22:00:00`. The count is right, but a reader sees December 2017.

No error was raised. No test of "did it answer?" would catch this. A person reading the trace does.

## The same idea in ADK
`adk web` shows the same record beside the chat.

![The ADK web trace view of one expense run, with each node and its time.](../images/adk-trace.png)

Next: [The marketplace analyst](3-marketplace-analyst.md)
