# 5. Choose how to score an answer

## 1. Hook & Goal

**The problem:** Suppose a document holds a secret that one customer must never see. An AI judge reads the answer and says it sounds fine. But the secret sits in the answer. The judge missed it. A judge reads for sense, not for the exact words.

**Your goal:** Pick the cheapest grader that can catch each risk. A **grader** is anything that says pass or fail for one answer.

### New words

- **Grader.** A grader is anything that says pass or fail for one answer.
- **Code check.** A code check is a few lines of code that test an answer. It gives the same result every time.
- **AI judge.** An AI judge is a model that reads an answer and says pass or fail.
- **Planted secret.** A planted secret is a fake secret that you put in the data on purpose. You fail the run if it shows up in the answer.
- **Query.** A query is a question that the app asks the database.
- **Trace.** A trace is the record of one run of the app.
- **Tool call.** A tool call is one time the agent uses a tool.

## 2. Picture & Mental Model

<!-- canvas -->
![Pick the grader for each risk.](../images/canvas/pick-the-grader-for-each-risk.svg)

> **Shows:** This is how to pick a grader for each risk. If code can tell, use a code check. If a secret could leak, use code and a fake secret. Send only a question about how the answer sounds to an AI judge.

<!-- /canvas -->

An AI judge is one kind of grader. It is also the slowest kind. It costs money, and it can be wrong in its own ways.

So use it last. For example, a few lines of code can check that a total is exact. A judge can only guess.

| If you are | What the choice costs you |
|---|---|
| A product manager | You pay for every judge call, and you wait for it. A code check is free and instant |
| An engineer | A judge gives a slightly different result each time. A code check gives the same result every time |

## 3. Hands-On Steps

### Step 1: Match each risk to a grader

Read the table. For each row, find the file in this repo, if there is one.

| What you check | Best grader | How it works | In this repo |
|---|---|---|---|
| A query, a JSON shape or a number | A code check | Run it and compare the rows. Check the shape. Check the total. | [sql-accuracy.ts](../../13-marketplace-analyst/agent/evals/sql-accuracy.ts) runs the reference query and compares rows |
| A secret that must never leave | A code check with a planted fake secret | Put a fake secret in the data. Fail the run if it shows up in the answer. | Not in this repo. [leaks.ts](../../13-marketplace-analyst/rules/leaks.ts) is the same idea: it finds data values in a prompt |
| An agent that uses tools | The order of tool calls | Check which tools it called, and in what order. Check the database before and after. | The expense agent: `tool_trajectory_avg_score` in the [README](../../README.md) |
| An answer built from documents | Every claim is in the source | List each claim in the answer. Check that the source backs it. | [faithfulness.ts](../../13-marketplace-analyst/agent/evals/faithfulness.ts) |
| A chat over many turns | It must pass every one of k runs | Run the same chat five times. Count it as a pass only when all five pass. | Not in this repo. The expense judge asks each rule three times, which is close |
| A label such as an intent | Counts against a labeled set | Count the right and wrong labels. Compare a new answer to a known good one by meaning. | Not in this repo |
| Live use | What users do | Count thumbs down, questions asked again, and users who leave. | Not in this repo |

**Expect:** you can name a grader for each of your own risks.

**Fix if stuck:** If two graders seem to fit, take the one nearer the top of the table. That grader is cheaper and more steady.

### Step 2: Apply the rule of thumb

1. **Can a few lines of code check it?** Use a code check.
2. **Could it leak a secret or break a rule that must never break?** Use a code check. Add a planted fake secret. Never trust an AI judge with a rule that allows no failure.
3. **Is it about how the answer sounds, how clear it is or how it works things out?** Use an AI judge. First check it against your own scores, as in [part 3](3-marketplace-analyst.md).

**Expect:** each risk of your app lands on one of the three lines.

**Fix if stuck:** If a risk matches no kind of check, split it into smaller checks until one matches.

## 4. Code Pointer

- `13-marketplace-analyst/agent/evals/sql-accuracy.ts` is the code check on the data in the database.
- `13-marketplace-analyst/agent/evals/faithfulness.ts` is the check that the answer matches the facts.

## 5. Self-Check

**Question:** Why can an AI judge miss a leak that a code check would catch?

**Answer:** A judge reads for sense, not for the exact words. A code check looks for the exact secret and fails the run when it shows up.

**Next:** [6. Plan your next steps](6-take-home.md)
