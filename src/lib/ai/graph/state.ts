import type { BugReportInput } from "@/lib/validations/bug-report";
import type { AIAnalysisOutput } from "@/lib/validations/ai-analysis";

export interface BugTriageState {
  bugReport: BugReportInput;
  analysis: AIAnalysisOutput | null;
  error: string | null;
}
