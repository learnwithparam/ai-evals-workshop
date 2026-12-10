import { gatewayName, providerOf, required } from "@bootcamp/model";
import { flushTracing } from "@bootcamp/tracing";
import { startActiveObservation } from "@langfuse/tracing";
import { queriedMark } from "../../rules/gate";
import { judgeId } from "../model";
import rules from "./judge.md" with { type: "text" };
import * as lf from "./langfuse";

// The AI judge is a Langfuse evaluator. Its three rules are judge.md. Langfuse runs it on every
// question the analyst is asked, and saves a true or false score with one line on why.

// The Langfuse model connection the evaluator calls. `bun run setup` says how to make it.
export const CONNECTION = "workshop-judge";
const RULE = "analyst-questions";
// A stored answer sent again, so changed rules can be tried without asking the analyst again.
const REPLAY = "analyst-replay";

// Which part of the traced question fills each {{variable}} in judge.md.
export const MAPPING = [
  { variable: "question", source: "input" },
  { variable: "sql", source: "metadata", jsonPath: "$.sql" },
  { variable: "answer", source: "output" },
];

// OpenRouter names the same model its own way.
const judgeModel = () =>
  providerOf() === "openrouter" ? gatewayName(judgeId(), "openrouter").split(":")[1] : judgeId();

// Which traced questions Langfuse sends to the judge.
export const FILTER = [
  { type: "stringOptions", column: "name", operator: "any of", value: ["analyst-question", REPLAY] },
  { type: "stringObject", column: "metadata", key: "queried", operator: "=", value: "yes" },
  { type: "stringOptions", column: "environment", operator: "any of", value: lf.environments() },
];

const definition = () => ({
  type: "llm_as_judge",
  prompt: [{ role: "user", content: rules }],
  modelConfig: { provider: CONNECTION, model: judgeModel() },
  variableMapping: MAPPING,
  outputDefinition: {
    dataType: "BOOLEAN",
    scoreValueInstructions: "true when all three rules hold, else false",
    scoreReasoningInstructions:
      "One short sentence. When false, name the rule that failed and what is wrong.",
  },
});

type Evaluator = {
  id: string;
  name: string;
  versionId: string;
  prompt: { content: string }[];
  modelConfig: { provider: string; model: string } | null;
};
type Rule = { id: string; name: string; enabled: boolean };

async function evaluator(): Promise<Evaluator> {
  const { data } = await lf.api<{ data: { id: string; name: string }[] }>("v2/evaluators?limit=100");
  const found = data.find((item) => item.name === lf.JUDGE);
  if (!found) {
    const description = "Three yes-or-no rules for one analyst answer. Edit judge.md, not this.";
    return lf.api("v2/evaluators", { name: lf.JUDGE, description, ...definition() });
  }
  const saved = await lf.api<Evaluator>(`v2/evaluators/${found.id}`);
  const same =
    saved.prompt[0]?.content === rules &&
    saved.modelConfig?.provider === CONNECTION &&
    saved.modelConfig.model === judgeModel();
  return same ? saved : lf.api(`v2/evaluators/${found.id}`, definition(), "PATCH");
}

// Makes the evaluator and the rule that runs it, or brings them up to date. Safe to run again.
// Returns the version of the rules, so older verdicts are not mistaken for current ones.
export async function ensureJudge(): Promise<string> {
  const { id, versionId } = await evaluator();
  const wanted = {
    name: RULE,
    enabled: true,
    sampling: 1,
    filter: FILTER,
    evaluatorAssignments: [{ evaluatorId: id }],
  };
  const { data } = await lf.api<{ data: Rule[] }>("v2/evaluation-rules?limit=100");
  const rule = data.find((item) => item.name === RULE);
  await lf.api(
    rule ? `v2/evaluation-rules/${rule.id}` : "v2/evaluation-rules",
    wanted,
    rule ? "PATCH" : "POST",
  );
  return versionId;
}

export type Verdict = { pass: boolean; why: string };

// What the current rules said about each trace, whether they read the trace itself or a replay of it.
export async function verdicts(version: string): Promise<Map<string, Verdict>> {
  const found = new Map<string, Verdict>();
  for (const score of await lf.scores(`name=${lf.JUDGE}&source=EVAL`)) {
    const traceId = score.subject.traceId ?? score.subject.id;
    if (score.metadata?.evaluator_version_id === version)
      found.set(traceId, { pass: score.value === true, why: score.comment ?? "" });
  }
  for (const replay of await lf.observations(REPLAY)) {
    const verdict = found.get(replay.traceId);
    const original = replay.metadata.replayOf;
    if (verdict && original && !found.has(original)) found.set(original, verdict);
  }
  return found;
}

// Langfuse judges in the background. This waits until each trace has a verdict, or gives up.
export async function waitForVerdicts(traceIds: string[], version: string, seconds = 180) {
  let found = await verdicts(version);
  for (let waited = 0; waited < seconds && traceIds.some((id) => !found.has(id)); waited += 5) {
    await Bun.sleep(5000);
    found = await verdicts(version);
  }
  return found;
}

// A judge call now and then returns nothing, so a trace still unread is sent once more.
export async function verdictOn(traceId: string, version: string): Promise<Verdict | undefined> {
  const first = (await waitForVerdicts([traceId], version, 60)).get(traceId);
  if (first) return first;
  await replay((await lf.questions()).filter((trace) => trace.traceId === traceId));
  await flushTracing();
  return (await waitForVerdicts([traceId], version)).get(traceId);
}

export async function replay(traces: lf.Trace[]) {
  for (const trace of traces)
    await startActiveObservation(REPLAY, async (span) => {
      const sql = trace.metadata.sql ?? [];
      const metadata = { sql, ...queriedMark(sql), replayOf: trace.traceId };
      span.update({ input: trace.input, output: trace.output, metadata });
    });
}

// Setup calls this: without the connection, Langfuse cannot run the judge.
export async function hasConnection(): Promise<boolean> {
  required("LANGFUSE_BASE_URL");
  const { data } = await lf.api<{ data: { provider: string }[] }>("llm-connections?limit=100");
  return data.some((item) => item.provider === CONNECTION);
}
