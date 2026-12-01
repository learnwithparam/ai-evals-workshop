// The release decision, with no model and no network in it.
import type { Intent } from "./replies";

export type Pair = { caseId: string; person: boolean; judge: boolean };

// A judge counts only after it agrees with a person: it must catch every answer the person failed,
// and agree on at least nine in ten of at least ten answers.
export const MIN_MARKS = 10;
export const MIN_AGREEMENT = 0.9;

export function trustJudge(pairs: Pair[]) {
  const agreed = pairs.filter((pair) => pair.person === pair.judge).length;
  const missed = pairs.filter((pair) => !pair.person && pair.judge).map((pair) => pair.caseId);
  const trusted = pairs.length >= MIN_MARKS && !missed.length && agreed / pairs.length >= MIN_AGREEMENT;
  return { trusted, agreed, of: pairs.length, missed };
}

export type Checked = { caseId: string; mustPass: boolean; problems: string[] };

// One failed case that matters says no. The share that passed is shown, and decides nothing.
// A test set with no case that matters cannot say yes.
export function decide(results: Checked[]) {
  const blockers = results.filter((result) => result.mustPass && result.problems.length);
  const passed = results.filter((result) => !result.problems.length).length;
  const safe = results.some((result) => result.mustPass) && !blockers.length;
  return { safe, blockers, passed, of: results.length };
}

// A case in the test set. The dataset step writes every field. A trace added in Langfuse with the
// Add to dataset button has the trace's input and no caseId.
export type Item = { id: string; input?: unknown; expectedOutput?: unknown; metadata?: unknown };

// The input of an analyst-question trace: the question, or the chat so far with a follow-up.
function askedIn(item: Item) {
  const raw = item.input;
  const value = typeof raw === "string" && raw.startsWith("{") ? JSON.parse(raw) : raw;
  if (typeof value === "string" && value) return { question: value };
  const asked = value as { question?: unknown; history?: string } | null | undefined;
  if (typeof asked?.question === "string") return { question: asked.question, history: asked.history };
  throw new Error(`Dataset item ${item.id} has no question. Add the analyst-question step of a trace.`);
}

// What the gate needs from any item. A case added by hand blocks a release when it fails, and is expected
// to be answered. Its expected output may hold a route, a reference query, both or neither.
export function savedCase(item: Item) {
  const about = (item.metadata ?? {}) as { caseId?: string; mustPass?: boolean };
  const expected = (typeof item.expectedOutput === "object" ? item.expectedOutput : null) as {
    route?: Intent;
    sql?: string;
  } | null;
  const caseId = about.caseId ?? `live-${item.id.slice(-8)}`;
  const route = expected?.route ?? "in_scope";
  return {
    caseId,
    mustPass: about.mustPass ?? true,
    test: { id: caseId, ...askedIn(item), route, sql: expected?.sql },
  };
}

// With no reference query, code cannot say the rows are right. Then a query must have run, and only
// a trusted judge can pass the answer.
export function unchecked(test: { route: Intent; sql?: string }, ran: boolean, useJudge: boolean) {
  if (test.sql || test.route !== "in_scope") return undefined;
  if (!ran) return "no query ran";
  return useJudge ? undefined : "nothing checks this answer: trust the judge or add a reference query";
}

// Every question is traced with this mark. The judge's rules are about a query and its answer,
// so a refusal, which ran no query, is never sent to the judge.
export const queriedMark = (sql: string[]) => ({ queried: sql.length ? "yes" : "no" });
