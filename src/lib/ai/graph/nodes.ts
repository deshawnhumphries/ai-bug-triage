import "server-only";

import type { BugTriageState } from "@/lib/ai/graph/state";
import { getAIProvider } from "@/lib/ai/providers";
import { aiAnalysisSchema } from "@/lib/validations/ai-analysis";

export async function analyzeBugNode(
  state: BugTriageState,
): Promise<Partial<BugTriageState>> {
  try {
    const provider = getAIProvider();

    const analysis = await provider.analyzeBugReport(state.bugReport);

    const validatedAnalysis = aiAnalysisSchema.parse(analysis);

    return {
      analysis: validatedAnalysis,
      error: null,
    };
  } catch (error) {
    console.error("Bug triage analysis failed:", error);

    return {
      analysis: null,
      error:
        error instanceof Error
          ? error.message
          : "An unexpected error occurred during bug analysis.",
    };
  }
}
