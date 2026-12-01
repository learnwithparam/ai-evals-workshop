// The arithmetic of the RAGAS metrics (docs.ragas.io), written here so every score can be checked by
// hand. A model gives the verdicts for two of them (agent/evals/); the rest are counted from ids.

const share = (yes: boolean[]) => yes.filter(Boolean).length / yes.length;

// Faithfulness: of the claims in the answer, how many does the context support?
// An answer with no claims has nothing to judge, so it has no score.
export function faithfulness(supported: boolean[]): number | undefined {
  return supported.length ? share(supported) : undefined;
}

// ID-based context precision: of the tables the agent read, how many did the question need?
export function contextPrecision(retrieved: string[], reference: string[]): number {
  return retrieved.length ? share(retrieved.map((id) => reference.includes(id))) : 0;
}

// ID-based context recall: of the tables the question needs, how many did the agent read?
export function contextRecall(retrieved: string[], reference: string[]): number {
  return reference.length ? share(reference.map((id) => retrieved.includes(id))) : 0;
}

export function mean(scores: (number | undefined)[]): number {
  const known = scores.filter((score): score is number => score !== undefined);
  return known.length ? known.reduce((a, b) => a + b, 0) / known.length : 0;
}
