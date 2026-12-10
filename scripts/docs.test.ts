import { expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import root from "../package.json" with { type: "json" };
import { whenPriced } from "./priced";

// A learner follows these pages word for word, so a missing picture or command is a broken step.
const pages = [...new Bun.Glob("**/*.md").scanSync(".")].filter(
  (file) => !/node_modules|\.venv|cache/.test(file),
);

test("every link and picture in the docs exists", () => {
  const broken = [];
  for (const page of pages)
    for (const [, target = ""] of readFileSync(page, "utf8").matchAll(/\]\(([^)\s]+)\)/g))
      if (
        !/^(https?:|#|mailto:)/.test(target) &&
        !existsSync(join(dirname(page), target.split("#")[0] ?? ""))
      )
        broken.push(`${page}: ${target}`);
  expect(broken).toEqual([]);
});

test("every bun run command in the docs is a root script", async () => {
  const unknown = [];
  for (const page of pages)
    for (const [, name = ""] of (await Bun.file(page).text()).matchAll(/bun run ([a-z][a-z:-]*)/g))
      if (!(name in root.scripts)) unknown.push(`${page}: bun run ${name}`);
  expect(unknown).toEqual([]);
});

// A floating tag moves under the course: screens change and the alert and evaluator steps go stale.
test("every Langfuse image is pinned to one exact version", async () => {
  const compose = await Bun.file("langfuse/docker-compose.yml").text();
  const images = [...compose.matchAll(/image: docker\.langfuse\.com\/\S+/g)].map((match) => match[0]);
  const versions = images.map((image) => image.match(/:-(\d+\.\d+\.\d+)\}+$/)?.[1]);
  expect(images.length).toBe(3);
  expect(new Set(versions).size).toBe(1);
  expect(versions[0]).toBeDefined();
});

// A worker that starts before web has built the database loads no model prices, and the gateway
// then refuses every model. Only a first start or an upgrade shows it.
test("the Langfuse worker starts only once web is healthy", async () => {
  const override = await Bun.file("langfuse/workshop.override.yml").text();
  expect(override).toMatch(
    /langfuse-worker:\n(?: {4}.*\n)*? {4}depends_on:\n {6}langfuse-web:\n {8}condition: service_healthy/,
  );
  expect(override).toMatch(/langfuse-web:\n {4}healthcheck:/);
});

test("setup waits while Langfuse loads its prices, and for nothing else", async () => {
  let calls = 0;
  const loading = async () => {
    if (++calls < 3) throw new Error("Model is not allowed for this provider connection");
    return "ready";
  };
  expect(await whenPriced(loading, 5, 0)).toBe("ready");
  expect(calls).toBe(3);

  calls = 0;
  const bad = async () => {
    calls++;
    throw new Error("invalid x-api-key");
  };
  await expect(whenPriced(bad, 5, 0)).rejects.toThrow("invalid x-api-key");
  expect(calls).toBe(1);

  const never = async () => {
    throw new Error("Model is not allowed for this provider connection");
  };
  await expect(whenPriced(never, 2, 0)).rejects.toThrow("Model is not allowed");
});
