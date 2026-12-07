# What to take home

## How it works

<!-- canvas -->
![Use the same five steps on your app.](../images/canvas/use-the-same-five-steps-on-your-app.svg)

> **Shows:** the same five steps on your own app. 20 real runs become pass or fail marks, then test cases. Then you add checks, a gate before each change, and live runs that add new faults.

<!-- /canvas -->

1. Read real runs before you score anything.
2. Find the ways your app fails in your own traces.
3. Use a code check wherever code can tell. Use an AI judge for the rest.
4. Trust a judge only after it agrees with a person.
5. Block a release on the cases that matter, not on an average.
6. After a release, watch live answers and add each failure to the test set.

## Start on Monday
- Read 20 real runs of your app. Mark each pass or fail with one line on why.
- Group the lines. Fix the largest group first.
- Save those runs as cases, and run them before each model or prompt change.
- When a case fails, fix one thing, run the cases again and compare.
- **PM:** read the 20 runs with your engineer. For each fail, decide if it must pass before a release.
- **Engineer:** run the cases before the next model, prompt or tool change, and stop the release on a must-pass fail.

## Your assignment
You saw how to put a gate around two agents. Now build your own agent, and prove with checks that it does its job and never crosses a line.

### Part 1: pass the checks in the buildcamp
Work through [agentic-ai-buildcamp](https://github.com/learnwithparam/agentic-ai-buildcamp). It builds a medical desk agent in parts. Each part comes with a real test.

- Show every check passing.
- Look hardest at the check for the one thing the agent must never do. It is your `analyst-blocks` flag, as a test.
- Run `npm run release:gate` at the end. It is the same idea as `bun run gate` here.

### Part 2: give a teammate its own gate
Pick one teammate from [agentic-ai-teammates](https://github.com/learnwithparam/agentic-ai-teammates). Then build a gate for it.

1. Run 10 to 15 real tasks and open the traces.
2. Name the three most common ways it fails. For example, it picks the wrong tool, stops too early, or crosses a rule that needs a person.
3. Save at least 10 cases and 2 safety cases. Use at least one code check, such as the order of tool calls. Add one AI judge, and check it against your own marks.
4. Switch to a cheaper model or a shorter prompt. Save the run where the gate says **no**.
5. Fix the prompt or the tool. Save the run where the gate says **yes**.

Hand in the two runs, the **no** and the **yes**. The teammates repo has `npm run teammate:eval` and `npm run teammate:attack` to start from.

## Next week
Observability in depth, in this same repo.
