# The problem

The team wants to move to a cheaper model. Is that safe?

## How it works

<!-- canvas -->
![Meet the test you will build.](../images/canvas/meet-the-test-you-will-build.svg)

![See the five problems every test must solve.](../images/canvas/see-the-five-problems-every-test-must-solve.svg)

![See how a team checks a change today.](../images/canvas/see-how-a-team-checks-a-change-today.svg)

![Look inside the release test.](../images/canvas/look-inside-the-release-test.svg)

![Make the test safe to trust.](../images/canvas/make-the-test-safe-to-trust.svg)
<!-- /canvas -->

## What usually happens
Someone asks the new model five questions. The answers read well. The team says "looks fine" and ships it.

## Why that fails
- Five answers miss the questions that break.
- A wrong answer often reads as well as a right one.
- A score such as "helpful: 4.2 out of 5" does not say what broke.
- An AI judge that nobody checked can pass the same fault every time.

## The five steps
| Step | Question |
|---|---|
| Look | What did the app really answer? |
| Name | In which ways does it fail? |
| Define | What must a good answer do, yes or no? |
| Measure | How many cases pass on each setup? |
| Gate | Did a case that must pass fail? |

## The test of this workshop
At the end, one command answers the question with yes or no. A no names the case that failed.

Next: [Look inside one run](2-look-inside-one-run.md)
