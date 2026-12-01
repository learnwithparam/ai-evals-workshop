# The problem

The team wants to move to a cheaper model. Is that safe?

## What usually happens
Someone asks the new model five questions. The answers read well. The team says "looks fine" and ships it.

## Why that fails
- Five answers miss the questions that break.
- A wrong answer often reads as well as a right one.
- A score such as "helpful: 4.2 out of 5" does not say what broke.
- An AI judge that nobody checked can pass the same fault every time.

## The five steps
| Step | Question | Who leads |
|---|---|---|
| Look | What did the app really answer? | PM |
| Name | In which ways does it fail? | PM |
| Define | What must a good answer do, yes or no? | PM |
| Measure | How many cases pass on each setup? | Engineer |
| Gate | Did a case that must pass fail? | Engineer |

## The test of this workshop
At the end, one command answers the question with yes or no. A no names the case that failed.

Next: [Look inside one run](2-look-inside-one-run.md)
