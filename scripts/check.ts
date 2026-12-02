import { $ } from "bun";

// bun run check: the gate. Every step must pass with no errors and no warnings. No step calls a model.
// It needs the analyst's Postgres (bun run setup), because the rules tests use the real database.

const expense = "ambient-expense-agent";

const steps: [string, () => Promise<unknown>][] = [
  ["Types", () => $`bunx tsc -p .`],
  ["Lint and format", () => $`bunx biome ci --error-on-warnings .`],
  [
    "Tests",
    () => $`bun test --path-ignore-patterns '**/agent.test.ts' --path-ignore-patterns '**/e2e.test.ts'`,
  ],
  // Both files are copies from learnwithparam/teach. Change them there, then copy.
  ["Learner pages", () => $`bun scripts/learner-clarity.mjs`],
  ["Expense agent lockfile", () => $`uv lock --check`.cwd(expense)],
  ["Expense agent lint", () => $`uv run ruff check .`.cwd(expense)],
  ["Expense agent format", () => $`uv run ruff format --check .`.cwd(expense)],
  // The paid test (uv run pytest -m paid) is left out here by pyproject.toml.
  ["Expense agent tests", () => $`uv run pytest -q`.cwd(expense)],
];

for (const [name, run] of steps) {
  console.log(`\n== ${name}`);
  await run();
}
console.log("\nAll checks passed.");
