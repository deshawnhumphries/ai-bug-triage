import "server-only";

import { ChatOpenAI } from "@langchain/openai";
import { env } from "@/lib/env";
import type { AIProvider } from "@/lib/ai/providers/ai-provider";
import { aiAnalysisSchema } from "@/lib/validations/ai-analysis";
import type { BugReportInput } from "@/lib/validations/bug-report";
import type { AIAnalysisOutput } from "@/lib/validations/ai-analysis";

export const openAIProvider: AIProvider = {
  name: "openai",
  model: "gpt-4o-mini",
  async analyzeBugReport(
    bugReport: BugReportInput,
  ): Promise<AIAnalysisOutput> {
    if (!env.OPENAI_API_KEY) {
      throw new Error(
        "OpenAI API key is required to use the OpenAI provider.",
      );
    }

  const model = new ChatOpenAI({
    model: "gpt-4o-mini",
    temperature: 0,
    apiKey: env.OPENAI_API_KEY,
    timeout: 60_000,
    maxRetries: 0,
  });

    const structuredModel = model.withStructuredOutput(aiAnalysisSchema);

    const prompt = `
You are a bug triage assistant for a software development team.

Analyze the following bug report and return a structured triage recommendation.

Rules:
- Use only information supported by the report.
- Never invent reproduction steps, technical facts, or environmental details.
- Distinguish missing information from information that is known.
- Recommend severity based on actual user and business impact.
- CRITICAL: system outage, major security exposure, or widespread business disruption.
- HIGH: major functionality broken with significant user impact.
- MEDIUM: functionality impaired but a workaround exists.
- LOW: minor issue with limited impact.
- Choose the most appropriate bug category.
- Explain the severity and category recommendations.
- Set confidenceScore to null if a reliable estimate cannot be made.
- Do not claim that a recommendation is certain.

Bug report:
Title: ${bugReport.title}
Description: ${bugReport.description}
Expected behavior: ${bugReport.expectedBehavior || "Not provided"}
Actual behavior: ${bugReport.actualBehavior || "Not provided"}
Steps to reproduce: ${bugReport.stepsToReproduce || "Not provided"}
Environment: ${bugReport.environment || "Not provided"}
Error message: ${bugReport.errorMessage || "Not provided"}
`;

    const result = await structuredModel.invoke(prompt);

    return aiAnalysisSchema.parse(result);
  },
};
