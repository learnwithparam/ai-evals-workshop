# 6. What to take home

## 1. Hook & Goal

**The problem:** A workshop fades by Monday. Your own app still has no test, and the next model change ships on a quick look.

**Your goal:** Leave with a plan for your app and an assignment that builds a gate for an agent of your own.

## 2. Picture & Mental Model

<!-- canvas -->
![Use the same five steps on your app.](../images/canvas/use-the-same-five-steps-on-your-app.svg)

> **Shows:** the same five steps on your own app. 20 real runs become pass or fail marks, then test cases. Then you add checks, a gate before each change, and live runs that add new faults.

<!-- /canvas -->

Six lessons carry over to any app:

| Lesson | Why it matters |
|---|---|
| Read real runs before you score anything | A score names no fault |
| Find the ways your app fails in your own traces | Fix the largest group first |
| Use a code check wherever code can tell. Use an AI judge for the rest | Code is free and steady |
| Trust a judge only after it agrees with a person | An unchecked judge is a guess |
| Block a release on the cases that matter, not on an average | An average hides a blocker |
| After a release, watch live answers and add each failure to the test set | The test set grows with the app |

## 3. Hands-On Steps

### Step 1: Start on Monday

- Read 20 real runs of your app. Mark each pass or fail with one line on why.
- Group the lines. Fix the largest group first.
- Save those runs as cases, and run them before each model or prompt change.
- When a case fails, fix one thing, run the cases again and compare.
- **PM:** read the 20 runs with your engineer. For each fail, decide if it must pass before a release.
- **Engineer:** run the cases before the next model, prompt or tool change, and stop the release on a must-pass fail.

**Expect:** by Monday night you have 20 marked runs and a list of failure groups.

**Fix if stuck:** If your app has no traces yet, add the three pieces of tracing code from [part 2](2-look-inside-one-run.md) first.

### Step 2: Pass the checks in the buildcamp

Work through [agentic-ai-buildcamp](https://github.com/learnwithparam/agentic-ai-buildcamp). It builds a medical desk agent in parts. Each part comes with a real test.

- Show every check passing.
- Look hardest at the check for the one thing the agent must never do. It is your `analyst-blocks` flag, as a test.
- Run `npm run release:gate` at the end. It is the same idea as `bun run gate` here.

**Expect:** `npm run release:gate` says yes.

**Fix if stuck:** If a part fails, open its test and read the first failing line.

### Step 3: Give a teammate its own gate

Pick one teammate from [agentic-ai-teammates](https://github.com/learnwithparam/agentic-ai-teammates). Then build a gate for it.

1. Run 10 to 15 real tasks and open the traces.
2. Name the three most common ways it fails. For example, it picks the wrong tool, stops too early, or crosses a rule that needs a person.
3. Save at least 10 cases and 2 safety cases. Use at least one code check, such as the order of tool calls. Add one AI judge, and check it against your own marks.
4. Switch to a cheaper model or a shorter prompt. Save the run where the gate says **no**.
5. Fix the prompt or the tool. Save the run where the gate says **yes**.

**Expect:** you hand in two runs, the **no** and the **yes**.

**Fix if stuck:** The teammates repo has `npm run teammate:eval` and `npm run teammate:attack` to start from.

## 4. Code Pointer

- `13-marketplace-analyst/agent/evals/` holds the checks to copy for your own app.
- `README.md` lists the commands in the order to run them.

## 5. Self-Check

**Question:** Why block a release on cases and not on an average?

**Answer:** An average can hide a blocker. One failed must-pass case means no, even when 20 of 21 cases pass.

**Next:** Observability in depth, in this same repo.
