# Marketplace analyst

Ask about an online marketplace. An agent writes the SQL, runs it and answers, without sending a row to a model.

This app comes from ai-bootcamp. The [workshop steps](../README.md) show how its answers are tested.

## Run it

From the repo root, after `bun run setup`:

```bash
bun run dev
```

Open [http://localhost:3112](http://localhost:3112) and create an account.

The `Evals` link in the sidebar shows the last gate run.

![The empty chat with five example questions.](screenshots/welcome.png)

![An answer about the busiest sellers, with the steps taken, the schema tool calls and the list of sellers.](screenshots/answer.png)

The records are the public [Brazilian E-Commerce dataset](https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce)
(CC BY-NC-SA 4.0, published by Olist). If Kaggle asks for an account, add `KAGGLE_USERNAME` and `KAGGLE_KEY` to `.env`.

## How it works

```mermaid
flowchart LR
  q[Question] --> gate{Guardrails}
  gate -->|greeting, off topic, unsafe| fixed[Fixed reply]
  gate -->|a real question| agent[SQL agent]
  agent --> run[Run the query]
  run -->|failed, up to 3 times| repair[Error agent]
  repair --> run
  run --> write[Analysis]
  write --> need{Chart needed?}
  need -->|yes| chart[Chart]
  need -->|no| done[Answer]
  chart --> done
```

- The model sees table descriptions and the shape of a result: column names, types and the row count. Never a row.
- Model-written SQL passes two walls: a parser that allows one `SELECT`, and a database account that can only read.
- The answer is written with slots, and code fills them from the rows.
- Your question text does go to the model.

## The two setups under test

| Setting | Today | Candidate |
|---|---|---|
| `ANALYST_MODEL` | `claude-sonnet-5-5` | `claude-haiku-5-5` |
| `ANALYST_PROMPTS` | `full` | `short` |

## Where the evals are

| File | What it holds |
|---|---|
| `agent/evals/cases.ts` | The questions and the reference query for each |
| `agent/evals/run-case.ts` | One case asked and checked by code |
| `agent/evals/cli.ts` | `review`, `marks`, `dataset`, `judge`, `gate` |
| `agent/evals/judge.md` | The three rules the AI judge reads |
| `rules/gate.ts` | When the judge is trusted, what a case added from a trace needs, and when the gate says yes |
| `rules/bars.ts` | The bar for each code check |
