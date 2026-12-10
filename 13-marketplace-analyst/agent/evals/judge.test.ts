import { expect, test } from "bun:test";
import { environment } from "@bootcamp/tracing";
import { queriedMark } from "../../rules/gate";
import { FILTER, MAPPING } from "./judge";
import rules from "./judge.md" with { type: "text" };
import { ours } from "./langfuse";

// A variable with no mapping reaches the judge as bare braces, and it judges nothing.
test("every variable in the judge's rules is filled from the trace", () => {
  const used = [...rules.matchAll(/\{\{(\w+)\}\}/g)].map((match) => match[1]).sort();
  expect(used).toEqual(MAPPING.map((each) => each.variable).sort());
});

// The app marks each trace and the Langfuse rule reads the mark. A mismatch judges nothing,
// and judging a refusal made Langfuse mark the evaluator DEGRADED.
test("the judge is sent the questions that ran a query, and no refusal", () => {
  const wanted = FILTER.find((each) => "key" in each);
  const sent = (sql: string[]) => queriedMark(sql)[wanted?.key as "queried"] === wanted?.value;
  expect(sent(["SELECT 1"])).toBe(true);
  expect(sent([])).toBe(false);
});

// The observability workshop writes the same trace names into the same Langfuse project.
test("the judge and the review read this course's traces and no other app's", () => {
  const rows = [environment(), "sdk-experiment", "observability"].map((name) => ({ environment: name }));
  const kept = ours(rows).map((row) => row.environment);
  expect(kept).toEqual([environment(), "sdk-experiment"]);
  expect(FILTER.find((each) => each.column === "environment")?.value).toEqual(kept);
});
