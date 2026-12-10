import { environment } from "@bootcamp/tracing";

// The few Langfuse public API calls the review loop needs.

export const QUEUE = "analyst-review";
export const DATASET = "analyst-gold";
export const MARK = "analyst-mark";
export const BLOCKS = "analyst-blocks";
export const MODE = "analyst-failure-mode";
export const JUDGE = "analyst-judge";

export async function api<T>(path: string, body?: unknown, method = body ? "POST" : "GET"): Promise<T> {
  const login = btoa(`${process.env.LANGFUSE_PUBLIC_KEY}:${process.env.LANGFUSE_SECRET_KEY}`);
  const response = await fetch(`${process.env.LANGFUSE_BASE_URL}/api/public/${path}`, {
    method,
    headers: { authorization: `Basic ${login}`, "content-type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) throw new Error(`Langfuse ${path}: ${response.status} ${await response.text()}`);
  return (await response.json()) as T;
}

type Page<T> = { data: T[]; meta: { cursor?: string } };

async function every<T>(path: string): Promise<T[]> {
  const rows: T[] = [];
  let cursor: string | undefined;
  do {
    const next = cursor ? `&cursor=${encodeURIComponent(cursor)}` : "";
    const page = await api<Page<T>>(`${path}&limit=100${next}`);
    rows.push(...page.data);
    cursor = page.meta.cursor;
  } while (cursor);
  return rows;
}

// Other apps share this Langfuse project and use the same trace names. These are this course's own:
// the app and its scripts, and the runs the SDK makes for an experiment.
export const environments = () => [environment(), "sdk-experiment"];

export const ours = <T extends { environment: string }>(rows: T[]) =>
  rows.filter((row) => environments().includes(row.environment));

export type Trace = {
  traceId: string;
  environment: string;
  startTime: string;
  input: string;
  output: string;
  tags: string[];
  metadata: { sql?: string[]; route?: string; replayOf?: string };
};

// Every observation with this name, newest first.
export async function observations(name: string): Promise<Trace[]> {
  const rows = await every<Trace>(`v2/observations?name=${name}&fields=core,basic,io,metadata,trace_context`);
  return ours(rows).sort((a, b) => b.startTime.localeCompare(a.startTime));
}

// Every question the analyst was asked.
export const questions = () => observations("analyst-question");

export type Score = {
  value: unknown;
  comment: string | null;
  timestamp: string;
  subject: { kind: string; id: string; traceId?: string };
  metadata?: { evaluator_version_id?: string };
};

// Oldest first, so the last one read is the newest.
export async function scores(query: string) {
  const rows = await every<Score>(`v3/scores?${query}&fields=details,subject`);
  return rows.sort((a, b) => a.timestamp.localeCompare(b.timestamp));
}

// One score per trace: the newest one wins.
export async function scoresByTrace(name: string) {
  const rows = await scores(`name=${name}`);
  return new Map(rows.filter((row) => row.subject.kind === "trace").map((row) => [row.subject.id, row]));
}

export type Config = { id: string; name: string };

async function scoreConfig(name: string, dataType: string, categories?: unknown) {
  const { data } = await api<{ data: Config[] }>("score-configs?limit=100");
  const found = data.find((config) => config.name === name);
  return found ?? api<Config>("score-configs", { name, dataType, categories });
}

// Makes the score names, the review queue and the test set. Safe to run again.
export async function ensureReview() {
  const mark = await scoreConfig(MARK, "CATEGORICAL", [
    { label: "pass", value: 1 },
    { label: "fail", value: 0 },
  ]);
  const blocks = await scoreConfig(BLOCKS, "BOOLEAN");
  const mode = await scoreConfig(MODE, "TEXT");
  const { data } = await api<{ data: Config[] }>("annotation-queues?limit=100");
  const queue =
    data.find((item) => item.name === QUEUE) ??
    (await api<Config>("annotation-queues", {
      name: QUEUE,
      description: "Read each answer. Mark it pass or fail and write one line on why.",
      scoreConfigIds: [mark.id, blocks.id, mode.id],
    }));
  await api("v2/datasets", { name: DATASET, description: "Analyst cases built from marked traces" });
  return { mark, blocks, mode, queue };
}
