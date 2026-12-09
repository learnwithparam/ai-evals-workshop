import { $ } from "bun";

// bun run check: the gate. Every step must pass with no errors and no warnings. No step calls a model.
// It needs the analyst's Postgres (bun run setup), because the rules tests use the real database.
// bun scripts/check.ts --offline runs only the steps that need no database, no uv and no network.
// .github/workflows/check.yml runs that, so a page or a lint fault fails the pull request.

const offline = process.argv.includes("--offline");
const OFFLINE = new Set(["Types", "Lint and format", "Plain writing", "First page app"]);

const expense = "ambient-expense-agent";

const steps: [string, () => Promise<unknown>][] = [
  ["Types", () => $`bunx tsc -p .`],
  ["Lint and format", () => $`bunx biome ci --error-on-warnings .`],
  [
    "Tests",
    () => $`bun test --path-ignore-patterns '**/agent.test.ts' --path-ignore-patterns '**/e2e.test.ts'`,
  ],
  // A copy from learnwithparam/teach. Change it there, then copy.
  ["Plain writing", () => $`node scripts/plain-rules.mjs README.md docs/learner/*.md`],
  // A copy from learnwithparam/teach. The first lesson page names the app before the problem.
  ["First page app", () => $`node scripts/app-hook.mjs docs/learner/1-the-problem.md`],
  ["Expense agent lockfile", () => $`uv lock --check`.cwd(expense)],
  ["Expense agent lint", () => $`uv run ruff check .`.cwd(expense)],
  ["Expense agent format", () => $`uv run ruff format --check .`.cwd(expense)],
  // The paid test (uv run pytest -m paid) is left out here by pyproject.toml.
  ["Expense agent tests", () => $`uv run pytest -q`.cwd(expense)],
];

for (const [name, run] of steps) {
  if (offline && !OFFLINE.has(name)) continue;
  console.log(`\n== ${name}`);
  await run();
}
console.log(offline ? "\nAll offline checks passed." : "\nAll checks passed.");
