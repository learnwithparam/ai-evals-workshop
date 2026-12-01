import { flushTracing } from "@bootcamp/tracing";
import { LangfuseClient } from "@langfuse/client";
import type { NewResult } from "../../db/eval-queries";
import { type Checked, decide, savedCase, trustJudge, unchecked } from "../../rules/gate";
import { setupName } from "../model";
import { CASES, type Case } from "./cases";
import { ensureJudge, verdictOn, verdicts } from "./judge";
import * as lf from "./langfuse";
import { reviewed } from "./reviewed";
import { AT_ONCE, saveResults, schemaDocs } from "./run";
import { runCase } from "./run-case";

// The gate is a Langfuse experiment: the test set runs through the analyst, code checks each answer,
// the Langfuse judge reads it, and the run's last score says whether it is safe to ship.

type About = { caseId: string; mustPass: boolean };
// judge holds what the judge has against the answer. It stays set until the judge passes it.
type Ran = { result: NewResult; traceId: string; cost: number; toJudge: boolean; judge?: string };

// The judge counts only when it agrees with the person's marks on the same traces.
async function judgeTrusted(version: string) {
  const found = await verdicts(version);
  const pairs = (await reviewed()).flatMap(({ item, trace, pass }) => {
    const verdict = found.get(trace.traceId);
    return verdict ? [{ caseId: item.id, person: pass, judge: verdict.pass }] : [];
  });
  return trustJudge(pairs).trusted;
}

// Copies the judge's verdict onto the experiment's row, so the run shows it beside the code check.
async function judgeRow(each: Ran, version: string) {
  await flushTracing();
  const verdict = await verdictOn(each.traceId, version);
  if (verdict) each.judge = verdict.pass ? undefined : `judge: ${verdict.why}`;
  return { name: "judge_verdict", value: verdict?.pass ? 1 : 0, comment: verdict?.why ?? "no verdict" };
}

const problemsOf = (each?: Ran) =>
  each ? [...each.result.detail.problems, ...(each.judge ? [each.judge] : [])] : ["did not run"];

export async function gate() {
  const langfuse = new LangfuseClient();
  const dataset = await langfuse.dataset.get(lf.DATASET);
  if (!dataset.items.length) throw new Error(`"${lf.DATASET}" is empty. Run: bun run dataset`);
  // A prepared case brings its own checks. Any other item is read as it was saved. The id and the
  // must-pass mark go on the item in memory, where the experiment's evaluators can read them.
  const tests = dataset.items.map((item) => {
    const saved = savedCase(item);
    item.metadata = { ...(item.metadata as object), caseId: saved.caseId, mustPass: saved.mustPass };
    const test = (CASES.find((each) => each.id === saved.caseId) ?? saved.test) as Case;
    return { ...saved, test };
  });
  const version = await ensureJudge();
  const useJudge = await judgeTrusted(version);
  console.log(
    `Setup: ${setupName()}. ${tests.length} cases. AI judge: ${useJudge ? "used" : "not trusted yet"}.`,
  );

  const known = await schemaDocs();
  const ran = new Map<string, Ran>();
  let decision: ReturnType<typeof decide> | undefined;
  // The judge reads an answered question that ran a query.
  const judged = (test: Case, sql: string[]) => useJudge && test.route === "in_scope" && sql.length > 0;
  const experiment = await dataset.runExperiment({
    name: "analyst-gate",
    runName: `${setupName()}, ${new Date().toISOString().slice(0, 19)}`,
    maxConcurrency: AT_ONCE,
    metadata: { setup: setupName() },
    task: async (item) => {
      const { caseId } = item.metadata as About;
      const { test } = tests.find((each) => each.caseId === caseId) as (typeof tests)[number];
      const { result, judgeCost, asked } = await runCase(test, known);
      const missing = unchecked(test, asked.sql.length > 0, useJudge);
      if (missing) result.detail.problems.push(missing);
      result.passed = !result.detail.problems.length;
      const cost = judgeCost + (result.scores.costUsd ?? 0);
      const toJudge = judged(test, asked.sql);
      const judge = toJudge ? "judge: no verdict" : undefined;
      ran.set(test.id, { result, traceId: asked.traceId, cost, toJudge, judge });
      return asked.answer;
    },
    evaluators: [
      async ({ metadata }) => {
        const problems = ran.get((metadata as About).caseId)?.result.detail.problems ?? ["did not run"];
        return { name: "code_checks", value: problems.length ? 0 : 1, comment: problems.join("; ") };
      },
      async ({ metadata }) => {
        const each = ran.get((metadata as About).caseId);
        return each?.toJudge ? judgeRow(each, version) : [];
      },
    ],
    runEvaluators: [
      async () => {
        const checked = tests.map(({ caseId, mustPass }): Checked => {
          return { caseId, mustPass, problems: problemsOf(ran.get(caseId)) };
        });
        for (const each of checked)
          console.log(
            `  ${each.problems.length ? "FAIL" : "pass"} ${each.caseId} ${each.problems.join("; ")}`,
          );
        decision = decide(checked);
        const comment = decision.blockers.map((blocker) => blocker.caseId).join(", ") || "nothing blocks";
        return { name: "safe-to-ship", value: decision.safe ? 1 : 0, comment };
      },
    ],
  });
  await langfuse.flush();
  // An experiment keeps going when a part of it fails. A gate with no decision must not say yes.
  if (!decision) throw new Error("The gate could not decide. Read the errors above.");

  const results = [...ran.values()];
  const cost = results.reduce((sum, each) => sum + each.cost, 0);
  await saveResults(
    results.map((each) => each.result),
    cost,
  );
  console.log(`\n${decision.passed} of ${decision.of} passed. US$${cost.toFixed(4)} plus the judge.`);
  for (const blocker of decision.blockers)
    console.log(`  BLOCKS ${blocker.caseId}: ${blocker.problems.join("; ")}`);
  if (experiment.datasetRunUrl) console.log(`The run: ${experiment.datasetRunUrl}`);
  console.log(decision.safe ? "YES, safe to ship." : "NO, do not ship.");
  process.exitCode = decision.safe ? 0 : 1;
}
