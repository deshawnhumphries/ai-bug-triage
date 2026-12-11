import "server-only";

import { bugTriageGraph } from "@/lib/ai/graph";
import type { BugReportInput } from "@/lib/validations/bug-report";
import type { BugTriageState } from "@/lib/ai/graph/state";

export async function executeBugTriage(
  bugReport: BugReportInput,
): Promise<BugTriageState> {
  const result = await bugTriageGraph.invoke({
    bugReport,
  });

  return {
    bugReport: result.bugReport,
    analysis: result.analysis,
    error: result.error,
  };
}
