import { z } from "zod";
import { askFor } from "../ask";
import { judgeId } from "../model";
import rules from "./judge.md" with { type: "text" };

// The AI judge: three yes-or-no rules, written in judge.md. An answer passes when all three hold.

const schema = z.object({
  oneAnswer: z.boolean(),
  readable: z.boolean(),
  sameMeaning: z.boolean(),
  why: z.string(),
});

export async function judgeAnswer(question: string, sql: string[], answer: string) {
  const prompt = rules
    .replace("{{question}}", () => question)
    .replace("{{sql}}", () => sql.join("\n\n"))
    .replace("{{answer}}", () => answer);
  const { output, cost } = await askFor(schema, prompt, "eval-judge", false, judgeId());
  const pass = output.oneAnswer && output.readable && output.sameMeaning;
  return { pass, why: output.why, cost };
}
