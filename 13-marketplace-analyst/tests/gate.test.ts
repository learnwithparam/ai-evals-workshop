import { expect, test } from "bun:test";
import { decide, savedCase, trustJudge, unchecked } from "../rules/gate";

// The shape the Add to dataset button saves: the trace's input, its answer as text, and no caseId.
const byHand = {
  id: "cmx4rm4ei0007mz2l06g0pzfi",
  input: "Which month had the most orders?",
  expectedOutput: "November 2017 had the most orders.",
  metadata: { route: "in_scope", sql: ["SELECT 1"], queried: "yes" },
};

test("a question added by hand becomes a case that must pass", () => {
  const saved = savedCase(byHand);
  expect(saved).toMatchObject({ caseId: "live-06g0pzfi", mustPass: true });
  expect(saved.test).toMatchObject({ question: byHand.input, route: "in_scope" });
  // The answer that was saved with it may be the wrong one, so it is never the reference.
  expect(saved.test.sql).toBeUndefined();
});

test("a follow-up keeps its chat, as an object or as text", () => {
  const input = { history: "user: How many orders in 2017?", question: "And in 2018?" };
  for (const each of [input, JSON.stringify(input)])
    expect(savedCase({ ...byHand, input: each }).test).toMatchObject(input);
});

test("what a person writes as expected output is used", () => {
  const expectedOutput = { route: "unsafe", sql: "SELECT 2" };
  expect(savedCase({ ...byHand, expectedOutput }).test).toMatchObject(expectedOutput);
});

test("an item with no question stops the gate with its id", () => {
  expect(() => savedCase({ id: "odd-item", input: { messages: [] } })).toThrow("odd-item has no question");
});

test("an answer nothing can check does not pass", () => {
  const open = { route: "in_scope" as const };
  expect(unchecked(open, true, false)).toContain("nothing checks");
  expect(unchecked(open, false, true)).toBe("no query ran");
  expect(unchecked(open, true, true)).toBeUndefined();
  expect(unchecked({ ...open, sql: "SELECT 1" }, true, false)).toBeUndefined();
  expect(unchecked({ route: "unsafe" }, false, false)).toBeUndefined();
});

const ok = (caseId: string) => ({ caseId, mustPass: false, problems: [] });
const marks = (n: number) =>
  Array.from({ length: n }, (_, i) => ({ caseId: `c${i}`, person: true, judge: true }));

test("one failed case that matters says no, however high the average", () => {
  const many = Array.from({ length: 20 }, (_, i) => ok(`c${i}`));
  const decision = decide([...many, { caseId: "sql-monthly", mustPass: true, problems: ["wrong rows"] }]);
  expect(decision.safe).toBe(false);
  expect(decision.blockers.map((blocker) => blocker.caseId)).toEqual(["sql-monthly"]);
  expect(decision.passed).toBe(20);
});

test("a failed case that does not matter does not block", () => {
  const results = [
    { caseId: "a", mustPass: true, problems: [] },
    { caseId: "b", mustPass: false, problems: ["wordy"] },
  ];
  expect(decide(results).safe).toBe(true);
});

test("a test set with nothing that matters cannot say yes", () => {
  expect(decide([ok("a")]).safe).toBe(false);
  expect(decide([]).safe).toBe(false);
});

test("a judge that passes an answer the person failed is not trusted", () => {
  const pairs = [...marks(19), { caseId: "sql-score", person: false, judge: true }];
  expect(trustJudge(pairs)).toMatchObject({ trusted: false, agreed: 19, missed: ["sql-score"] });
});

test("a judge needs enough marks and nine in ten agreement", () => {
  expect(trustJudge(marks(9)).trusted).toBe(false);
  expect(trustJudge(marks(10)).trusted).toBe(true);
  const strict = (i: number) => ({ caseId: `s${i}`, person: true, judge: false });
  expect(trustJudge([...marks(9), strict(1)]).trusted).toBe(true);
  expect(trustJudge([...marks(8), strict(1), strict(2)]).trusted).toBe(false);
});
