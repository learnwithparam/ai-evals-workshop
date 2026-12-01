import { expect, test } from "bun:test";
import { decide, trustJudge } from "../rules/gate";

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
