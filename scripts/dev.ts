import { $ } from "bun";

// bun run dev: the marketplace analyst on http://localhost:3112
// Bun reads the repo's settings when it runs this file, and Next inherits them.
console.log("Starting the marketplace analyst on http://localhost:3112");
await $`./node_modules/.bin/next dev --port 3112`.cwd("13-marketplace-analyst");
