# 6. Plan your next steps

## 1. Hook & Goal

**The problem:** You forget a workshop by Monday. Your own app still has no test. The next change to the model will go out after a quick check.

**Your goal:** Leave with a plan for your app. Also leave with an assignment that builds a gate for an agent of your own.

### New words

- **Run.** A run is one time your app answers a question.
- **Trace.** A trace is the record of one run.
- **Case.** A case is one test. It holds a question and the answer the app should give.
- **Test set.** A test set is the list of all your cases.
- **Must-pass case.** A must-pass case has to pass before a release.
- **Code check.** A code check is a few lines of code that test an answer.
- **AI judge.** An AI judge is a model that reads an answer and says pass or fail.
- **Gate.** The gate is one command that says yes or no to a whole release.
- **Teammate.** A teammate is a sample agent in the teammates repo.

## 2. Picture & Mental Model

<!-- canvas -->
![Use the same five steps on your app.](../images/canvas/use-the-same-five-steps-on-your-app.svg)

> **Shows:** These are the same five steps on your own app. 20 real runs become pass or fail marks. Then the marks become cases. Then you add checks and a gate before each change. After a release, live runs add new bugs.

<!-- /canvas -->

Six things you learned help with any app:

| Lesson | Why it matters |
|---|---|
| Read real runs before you score anything | A score does not show what went wrong |
| Find the ways your app fails in your own traces | Fix the largest group first |
| Use a code check wherever code can tell. Use an AI judge for the rest | Code is free and steady |
| Trust a judge only after it agrees with a person | An unchecked judge is a guess |
| Block a release on the cases that matter, not on an average | An average can hide a case that must pass |
| After a release, watch live answers and add each failure to the test set | The test set grows with the app |

## 3. Hands-On Steps

### Step 1: Start on Monday

- Read 20 real runs of your app. Mark each pass or fail with one line on why.
- Group the lines. Fix the largest group first.
- Save those runs as cases, and run them before each change to the model or prompt.
- When a case fails, fix one thing, run the cases again and compare.
- **Product manager:** read the 20 runs with your engineer. For each fail, decide if it must pass before a release.
- **Engineer:** run the cases before any change to the model, prompt or tool. If a must-pass case fails, stop the release.

**Expect:** by Monday night you have 20 marked runs and a list of failure groups.

**Fix if stuck:** If your app has no traces yet, add the three pieces of code that record traces from [part 2](2-look-inside-one-run.md) first.

### Step 2: Pass the checks in the buildcamp

Work through [agentic-ai-buildcamp](https://github.com/learnwithparam/agentic-ai-buildcamp). It builds an agent that helps at a doctor's front desk, in parts. Each part comes with a real test.

- Show every check passing.
- Look hardest at the check for the one thing the agent must never do. This is the setting named `analyst-blocks`. Its test checks it.
- Run `npm run release:gate` at the end. It is the same idea as `bun run gate` here.

**Expect:** `npm run release:gate` says yes.

**Fix if stuck:** If a part fails, open its test and read the first failing line.

### Step 3: Give a teammate its own gate

Pick one teammate from [agentic-ai-teammates](https://github.com/learnwithparam/agentic-ai-teammates). Then build a gate for it.

1. Run 10 to 15 real tasks and open the traces.
2. Name the three most common ways it fails. For example, it picks the wrong tool, stops too early, or breaks a rule that needs a person.
3. Save at least 10 cases and 2 cases that check safety. Use at least one code check, such as the order the agent uses its tools. Add one AI judge, and check it against your own marks.
4. Switch to a cheaper model or a shorter prompt. Save the run where the gate says **no**.
5. Fix the prompt or the tool. Save the run where the gate says **yes**.

**Expect:** you hand in two runs, the **no** and the **yes**.

**Fix if stuck:** The teammates repo has `npm run teammate:eval` and `npm run teammate:attack` to start from.

## 4. Code Pointer

- `13-marketplace-analyst/agent/evals/` holds the checks to copy for your own app.
- `README.md` lists the commands in the order to run them.

## 5. Self-Check

**Question:** Why stop a release because of each test on its own, instead of the average score?

**Answer:** An average can hide a test that has to pass. If one must-pass test fails, the answer is no, even if 20 of 21 tests pass.

**Next:** Read the deeper lesson on watching the app run, in this same repo.
