import { AsyncLocalStorage } from "node:async_hooks";
import { model } from "@bootcamp/model";
import { wrapLanguageModel } from "ai";

// Which model answers. ANALYST_MODEL is what a model change edits, so an eval can run the same
// questions on a candidate. The judge has its own setting and does not move with it.
export const analystId = () => process.env.ANALYST_MODEL || "claude-sonnet-5-5";
export const judgeId = () => process.env.JUDGE_MODEL || "claude-sonnet-5-5";

// ANALYST_PROMPTS=short is the other half of the candidate: the two longest prompts, trimmed.
export const shortPrompts = () => process.env.ANALYST_PROMPTS === "short";

// How a run names itself in a trace, so two setups can be told apart.
export const setupName = () => `${analystId()}, ${shortPrompts() ? "short" : "full"} prompts`;

// While `recording` runs, every prompt sent to the model is kept, so the evals can search what was
// really sent for values from the rows. Nothing is kept at any other time.
const recorder = new AsyncLocalStorage<string[]>();

export async function recording<T>(run: () => Promise<T>): Promise<{ value: T; prompts: string[] }> {
  const prompts: string[] = [];
  const value = await recorder.run(prompts, run);
  return { value, prompts };
}

type Wrappable = Parameters<typeof wrapLanguageModel>[0]["model"];

// Writing SQL and judging claims need thought. Picking an intent or a sentence does not.
export function analystModel({ thinks, id = analystId() }: { thinks: boolean; id?: string }) {
  return wrapLanguageModel({
    model: model(id) as Wrappable,
    middleware: {
      specificationVersion: "v3",
      transformParams: async ({ params }) => {
        recorder.getStore()?.push(JSON.stringify(params.prompt));
        const anthropic = { ...params.providerOptions?.anthropic, effort: thinks ? "medium" : "low" };
        return { ...params, providerOptions: { ...params.providerOptions, anthropic } };
      },
    },
  });
}
