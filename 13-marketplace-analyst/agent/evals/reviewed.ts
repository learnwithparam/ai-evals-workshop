import { asked, DATA } from "./cases";
import * as lf from "./langfuse";

// The newest marked trace of each case, from the setup that was reviewed.
export async function reviewed() {
  const marks = await lf.scoresByTrace(lf.MARK);
  const traces = await lf.questions();
  return DATA.flatMap((item) => {
    const trace = traces.find((row) => row.input === asked(item) && marks.has(row.traceId));
    const mark = trace && marks.get(trace.traceId);
    return trace && mark ? [{ item, trace, mark, pass: mark.value === "pass" }] : [];
  });
}
