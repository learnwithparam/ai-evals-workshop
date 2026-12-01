import { generateKeyPairSync, randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { model, required } from "@bootcamp/model";
import { $ } from "bun";
import { CONNECTION, hasConnection } from "../13-marketplace-analyst/agent/evals/judge";

// bun run setup: everything a fresh clone needs, in order. Safe to run again.

const step = (name: string) => console.log(`\n== ${name}`);
const secret = () => randomBytes(32).toString("hex");

// Writes .env on the first run and fills the one secret it can make itself.
function writeEnvFile() {
  if (existsSync(".env")) return;
  const example = readFileSync(".env.example", "utf8");
  writeFileSync(".env", example.replace(/^BETTER_AUTH_SECRET=$/m, `BETTER_AUTH_SECRET=${secret()}`), {
    mode: 0o600,
  });
  for (const [, name, value] of readFileSync(".env", "utf8").matchAll(/^([A-Z_]+)=(.*)$/gm)) {
    process.env[name as string] ||= value;
  }
}

// The gateway container routes only once it and Langfuse share two keys. Compose reads them from
// langfuse/.env. Keys already there stay.
function writeGatewayKeys() {
  const file = "langfuse/.env";
  const text = existsSync(file) ? readFileSync(file, "utf8") : "";
  if (text.includes("LANGFUSE_AI_GATEWAY_SERVICE_KEY=")) return;
  const { privateKey } = generateKeyPairSync("ec", { namedCurve: "prime256v1" });
  const pem = privateKey.export({ type: "sec1", format: "pem" }).toString().trim().replace(/\n/g, "\\n");
  const lines = `LANGFUSE_AI_GATEWAY_SERVICE_KEY=${secret()}\nLANGFUSE_AI_GATEWAY_JWT_PRIVATE_KEY='${pem}'\n`;
  writeFileSync(file, `${text}${lines}`, { mode: 0o600 });
}

const answers = (url: string) =>
  fetch(url, { signal: AbortSignal.timeout(2_000) }).then(
    (response) => response.ok,
    () => false,
  );

// A Langfuse already running on this machine is used as it is, so its connection and keys are made once.
async function langfuse() {
  const health = `${required("LANGFUSE_BASE_URL")}/api/public/health`;
  const ready = `${required("LANGFUSE_GATEWAY_URL")}/ready`;
  if ((await answers(health)) && (await answers(ready)))
    return console.log("Using the Langfuse already running.");
  writeGatewayKeys();
  await $`docker compose -f langfuse/docker-compose.yml -f langfuse/workshop.override.yml up -d`;
  for (let attempt = 0; attempt < 90; attempt++) {
    if ((await answers(health)) && (await answers(ready))) return console.log("Langfuse started.");
    await Bun.sleep(2_000);
  }
  throw new Error("Langfuse did not start. Run `docker compose -f langfuse/docker-compose.yml logs`.");
}

async function checkProjectKeys() {
  const login = btoa(`${required("LANGFUSE_PUBLIC_KEY")}:${required("LANGFUSE_SECRET_KEY")}`);
  const response = await fetch(`${required("LANGFUSE_BASE_URL")}/api/public/projects`, {
    headers: { Authorization: `Basic ${login}` },
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Langfuse refused the project keys in .env (${response.status}).`);
}

// One tiny paid call proves the connection, the gateway key and the provider together.
async function checkGateway() {
  if (!process.env.GATEWAY_KEY) {
    console.error(`
Make the gateway key once, in Langfuse (${required("LANGFUSE_BASE_URL")}, learner@workshop.local / workshop-password):
  1. AI Gateway, Connections: add your provider key, and name the connection anthropic (or openrouter).
  2. AI Gateway, Keys: create a key, and put it in .env as GATEWAY_KEY.
Then run \`bun run setup\` again.`);
    process.exit(1);
  }
  const { generateText } = await import("ai");
  const reply = await generateText({
    model: model("claude-haiku-5-5"),
    maxOutputTokens: 128,
    prompt: "Reply with the word ready.",
  });
  console.log(`The gateway answered: ${reply.text.trim()}`);
}

// Langfuse runs the AI judge itself, so it needs a model connection of its own.
async function checkJudge() {
  if (await hasConnection()) return console.log(`Langfuse has the "${CONNECTION}" connection.`);
  const kind =
    process.env.MODEL_PROVIDER === "openrouter"
      ? "adapter openai, base URL https://openrouter.ai/api/v1, custom model anthropic/claude-sonnet-5.5"
      : "adapter anthropic, custom model claude-sonnet-5-5";
  console.error(`
Make the judge's connection once, in Langfuse (${required("LANGFUSE_BASE_URL")}):
  Settings, LLM Connections, add one. Provider name ${CONNECTION}, ${kind}, and your provider key.
Then run \`bun run setup\` again.`);
  process.exit(1);
}

step("Writing .env");
writeEnvFile();
step("Langfuse");
await langfuse();
await checkProjectKeys();
step("The gateway");
await checkGateway();
step("The judge");
await checkJudge();
step("The analyst's database");
await $`docker compose up -d --wait`;
await $`bunx auth@1.7.23 migrate --config packages/auth/auth.ts -y`;
await $`bunx drizzle-kit migrate`.cwd("13-marketplace-analyst");
step("The marketplace's records (a download of about 45 MB on the first run)");
await $`bun run --cwd 13-marketplace-analyst setup`;
console.log("\nDone. Run `bun run dev` and open http://localhost:3112");
