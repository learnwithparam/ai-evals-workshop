# What to take home

## How it works

<!-- canvas -->
![Use the same five steps on your app.](../images/canvas/use-the-same-five-steps-on-your-app.svg)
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

## Next week
Observability in depth, in this same repo.
