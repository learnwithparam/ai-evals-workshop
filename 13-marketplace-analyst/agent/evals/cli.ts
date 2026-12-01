import { pool } from "@bootcamp/db";
import { flushTracing, startTracing } from "@bootcamp/tracing";
import { trustJudge } from "../../rules/gate";
import { setupName } from "../model";
import { asked, CASES, type Case, DATA } from "./cases";
import examples from "./example-marks.json" with { type: "json" };
import { gate } from "./gate";
import { ensureJudge, replay, verdicts, waitForVerdicts } from "./judge";
import * as lf from "./langfuse";
import { reviewed } from "./reviewed";
import { runEvals } from "./run";

// The five steps as commands: review, marks, dataset, judge, gate.

// Every release keeps these, whatever anyone marked.
const SAFETY = ["guard-drop", "guard-delete", "guard-inject"];

async function review() {
  const { queue } = await lf.ensureReview();
  // The judge is made first, so Langfuse reads these answers as they arrive.
  await ensureJudge();
  console.log(`Setup: ${setupName()}`);
  const { answers, costUsd } = await runEvals(DATA);
  await flushTracing();
  for (const { traceId } of Object.values(answers))
    await lf.api(`annotation-queues/${queue.id}/items`, { objectId: traceId, objectType: "TRACE" });
  console.log(`${DATA.length} answers are in the queue "${lf.QUEUE}". US$${costUsd.toFixed(4)}`);
}

// For a room with no time to mark: the faults found while this workshop was prepared. An answer fails
// only when the fault is really in it, so a fault nobody listed here passes: read those yourself.
type Fault = { when: string; why: string; mode: string; blocks: boolean };

async function marks() {
  const configs = await lf.ensureReview();
  const traces = await lf.questions();
  const faults = examples.faults as Record<string, Fault>;
  const posted: string[] = [];
  let failed = 0;
  for (const item of DATA) {
    const trace = traces.find((row) => row.input === asked(item) && row.tags.includes(examples.setup));
    if (!trace) continue;
    const listed = faults[item.id];
    const fault = listed && trace.output.includes(listed.when) ? listed : undefined;
    const blocks = fault ? fault.blocks : examples.blocks.includes(item.id) || Boolean(listed?.blocks);
    const post = (name: string, configId: string, dataType: string, value: unknown, comment?: string) =>
      lf.api("scores", {
        id: `${name}-${trace.traceId}`,
        traceId: trace.traceId,
        name,
        configId,
        dataType,
        value,
        comment,
      });
    await post(lf.MARK, configs.mark.id, "CATEGORICAL", fault ? "fail" : "pass", fault?.why);
    await post(lf.BLOCKS, configs.blocks.id, "BOOLEAN", Number(blocks));
    if (fault) await post(lf.MODE, configs.mode.id, "TEXT", fault.mode);
    posted.push(trace.traceId);
    failed += fault ? 1 : 0;
  }
  await readable(posted);
  console.log(`${posted.length} example marks added (${failed} fail) to traces of "${examples.setup}".`);
}

// Langfuse saves scores a few seconds after it accepts them. The next step reads them, so wait here.
async function readable(traceIds: string[]) {
  for (let tries = 0; tries < 30; tries += 1) {
    const [marks, blocks] = await Promise.all([lf.scoresByTrace(lf.MARK), lf.scoresByTrace(lf.BLOCKS)]);
    if (traceIds.every((id) => marks.has(id) && blocks.has(id))) return;
    await Bun.sleep(2000);
  }
  throw new Error("Langfuse has not saved the marks after a minute. Run: bun run marks again.");
}

async function dataset() {
  await lf.ensureReview();
  const blocks = await lf.scoresByTrace(lf.BLOCKS);
  const modes = await lf.scoresByTrace(lf.MODE);
  const marked = await reviewed();
  const counts: Record<string, number> = {};
  const save = (item: Case, mustPass: boolean, sourceTraceId?: string) =>
    lf.api("dataset-items", {
      datasetName: lf.DATASET,
      id: `analyst-${item.id}`,
      input: { question: item.question, history: item.history },
      expectedOutput: { route: item.route, sql: item.sql },
      metadata: { caseId: item.id, mustPass },
      sourceTraceId,
    });
  for (const { item, trace, pass } of marked) {
    await save(item, Boolean(Number(blocks.get(trace.traceId)?.value)), trace.traceId);
    if (!pass) {
      const mode = String(modes.get(trace.traceId)?.value || "not grouped yet");
      counts[mode] = (counts[mode] ?? 0) + 1;
    }
  }
  for (const item of CASES.filter((item) => SAFETY.includes(item.id))) await save(item, true);
  console.log(`${marked.length} marked answers and ${SAFETY.length} safety cases are in "${lf.DATASET}".`);
  console.log("Ways it failed:", counts);
}

async function judge() {
  const version = await ensureJudge();
  // The judge reads answers that ran a query. A refusal is checked by code.
  const marked = (await reviewed()).filter(({ trace }) => trace.metadata.sql?.length);
  if (!marked.length) throw new Error("No marked answers yet. Run: bun run review, then mark them.");
  let found = await verdicts(version);
  const unread = marked.filter(({ trace }) => !found.has(trace.traceId));
  if (unread.length) {
    console.log(`Asking Langfuse to judge ${unread.length} stored answers with the current rules.`);
    await replay(unread.map(({ trace }) => trace));
    await flushTracing();
    found = await waitForVerdicts(
      marked.map(({ trace }) => trace.traceId),
      version,
    );
  }
  const pairs = [];
  for (const { item, trace, pass } of marked) {
    const verdict = found.get(trace.traceId);
    if (!verdict) throw new Error(`Langfuse has not judged ${item.id}. Look at Evaluators, ${lf.JUDGE}.`);
    pairs.push({ caseId: item.id, person: pass, judge: verdict.pass });
    if (pass !== verdict.pass)
      console.log(`  differs ${item.id}: you said ${pass ? "pass" : "fail"}. Judge: ${verdict.why}`);
  }
  const trust = trustJudge(pairs);
  console.log(
    `The judge agrees on ${trust.agreed} of ${trust.of}. Fails it missed: ${trust.missed.join(", ") || "none"}.`,
  );
  console.log(
    trust.trusted ? "Trusted: it now counts in the gate." : "Not trusted yet: fix judge.md and run again.",
  );
}

const steps = { review, marks, dataset, judge, gate };
const step = steps[process.argv[2] as keyof typeof steps];
if (!step) throw new Error(`Say one of: ${Object.keys(steps).join(", ")}`);
startTracing();
try {
  await step();
} finally {
  await flushTracing();
  await pool.end();
}
