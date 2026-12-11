import { beforeEach, describe, expect, it, vi } from "vitest";

import type { BugTriageState } from "@/lib/ai/graph/state";
import type { AIAnalysisOutput } from "@/lib/validations/ai-analysis";
import type { BugReportInput } from "@/lib/validations/bug-report";

const { invokeMock } = vi.hoisted(() => ({
  invokeMock: vi.fn(),
}));

vi.mock("@/lib/ai/graph", () => ({
  bugTriageGraph: {
    invoke: invokeMock,
  },
}));

import { executeBugTriage } from "@/lib/ai/graph/execute";

const bugReport: BugReportInput = {
  title: "Login button does not work",
  description: "Clicking the login button does nothing.",
};

const validAnalysis: AIAnalysisOutput = {
  severity: "MEDIUM",
  category: "FUNCTIONAL",
  suggestedTitle: "Login button does not respond",
  suggestedDescription: "The login button does not respond when clicked.",
  suggestedSteps: null,
  missingInformation: [],
  severityReasoning: "The reported functionality is impaired.",
  categoryReasoning: "The issue affects application functionality.",
  analysisSummary: "The login button is unresponsive.",
  confidenceScore: null,
};

describe("executeBugTriage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns the completed triage result", async () => {
    const graphResult: BugTriageState = {
      bugReport,
      analysis: validAnalysis,
      error: null,
    };

    invokeMock.mockResolvedValue(graphResult);

    const result = await executeBugTriage(bugReport);

    expect(invokeMock).toHaveBeenCalledWith({ bugReport });
    expect(result).toEqual(graphResult);
  });

  it("returns the graph error when analysis fails", async () => {
    const graphResult: BugTriageState = {
      bugReport,
      analysis: null,
      error: "Provider unavailable",
    };

    invokeMock.mockResolvedValue(graphResult);

    const result = await executeBugTriage(bugReport);

    expect(result.bugReport).toEqual(bugReport);
    expect(result.analysis).toBeNull();
    expect(result.error).toBe("Provider unavailable");
  });
});
