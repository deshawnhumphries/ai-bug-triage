import type { BugReportInput } from "@/lib/validations/bug-report";
import type { AIAnalysisOutput } from "@/lib/validations/ai-analysis";

export interface AIProvider {
  analyzeBugReport(
    bugReport: BugReportInput,
  ): Promise<AIAnalysisOutput>;
}