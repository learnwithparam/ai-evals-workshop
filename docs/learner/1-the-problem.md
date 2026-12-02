# The problem

## A wrong answer that reads well
A seller asks our analyst app for the number of orders in each month, January to August 2018. The app writes a query, runs it and answers. The answer reads well. But the first month shows as December 2017.

No error was raised. No alert went off. In a demo, nobody would notice.

## How it got through
The team wanted a cheaper model. Someone asked it five questions and read five answers. They all looked fine, so the team shipped it.

Most teams check an AI change this way. People call it a vibe check. It misses three things.
- Five questions rarely include the one that breaks.
- A wrong answer often reads as well as a right one.
- Nobody wrote down what a good answer must do, so nobody can say this one fails.

## What it costs you
- **If you are a PM:** you wrote "answers questions accurately". Is a month shown as the wrong date accurate? The team argues about it. The seller who saw it leaves and files no ticket.
- **If you are an engineer:** each model or prompt change is a guess. A score of 4.2 out of 5 went down, but it does not say what broke.

## What an eval is
An **eval** is a test for an AI feature. It has three parts.
- **Cases:** real questions your app was asked, with the answers it gave.
- **A check on each case:** pass or fail. Code checks what code can tell, such as the numbers. An **AI judge**, a model that reads the answer against your rules, checks the rest. It counts only once it agrees with a person.
- **Must-pass cases:** the ones that stop a release when they fail.

For a PM, the eval is the spec, written as cases. For an engineer, it is the test suite. How many fails you accept is a choice you make together.

## Today's change
The team still wants the cheaper model. It costs about 20 times less. We find out if it is safe. The same steps work for any change: a new prompt, a new tool or new data.

## How it works

<!-- canvas -->
![Meet the test you will build.](../images/canvas/meet-the-test-you-will-build.svg)

![See the five problems every test must solve.](../images/canvas/see-the-five-problems-every-test-must-solve.svg)

![See how a team checks a change today.](../images/canvas/see-how-a-team-checks-a-change-today.svg)

![Look inside the release test.](../images/canvas/look-inside-the-release-test.svg)

![Make the test safe to trust.](../images/canvas/make-the-test-safe-to-trust.svg)
<!-- /canvas -->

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
