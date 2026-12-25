import type { BugReportInput } from "@/lib/validations/bug-report";
import type { AIAnalysisOutput } from "@/lib/validations/ai-analysis";

export interface AIProvider {
  readonly name: "demo" | "openai";
  readonly model: string;

  analyzeBugReport(
    bugReport: BugReportInput,
  ): Promise<AIAnalysisOutput>;
}