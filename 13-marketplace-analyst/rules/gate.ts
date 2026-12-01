// The release decision, with no model and no network in it.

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

// Every question is traced with this mark. The judge's rules are about a query and its answer,
// so a refusal, which ran no query, is never sent to the judge.
export const queriedMark = (sql: string[]) => ({ queried: sql.length ? "yes" : "no" });
