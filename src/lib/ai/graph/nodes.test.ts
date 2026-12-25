import { beforeEach, describe, expect, it, vi } from "vitest";

import type { AIProvider } from "@/lib/ai/providers/ai-provider";
import type { BugTriageState } from "@/lib/ai/graph/state";
import { analyzeBugNode } from "@/lib/ai/graph/nodes";
import type { AIAnalysisOutput } from "@/lib/validations/ai-analysis";
import type { BugReportInput } from "@/lib/validations/bug-report";

const { getAIProviderMock } = vi.hoisted(() => ({
  getAIProviderMock: vi.fn(),
}));

vi.mock("@/lib/ai/providers", () => ({
  getAIProvider: getAIProviderMock,
}));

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

const state: BugTriageState = {
  bugReport,
  analysis: null,
  error: null,
};

describe("analyzeBugNode", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns validated analysis when the provider succeeds", async () => {
    const provider: AIProvider = {
      name: "demo",
      model: "rule-based-demo",
      analyzeBugReport: vi.fn().mockResolvedValue(validAnalysis),
    };

    getAIProviderMock.mockReturnValue(provider);

    const result = await analyzeBugNode(state);

    expect(provider.analyzeBugReport).toHaveBeenCalledWith(bugReport);
    expect(result.analysis).toEqual(validAnalysis);
    expect(result.error).toBeNull();
  });

  it("returns an error when the provider fails", async () => {
    const provider: AIProvider = {
      name: "demo",
      model: "rule-based-demo",
      analyzeBugReport: vi
        .fn()
        .mockRejectedValue(new Error("Provider unavailable")),
    };

    getAIProviderMock.mockReturnValue(provider);

    const result = await analyzeBugNode(state);

    expect(result.analysis).toBeNull();
    expect(result.error).toBe("Provider unavailable");
  });

  it("returns an error when the provider returns invalid analysis", async () => {
    const provider: AIProvider = {
      name: "demo",
      model: "rule-based-demo",
      analyzeBugReport: vi.fn().mockResolvedValue({
        ...validAnalysis,
        severity: "URGENT",
      }),
    };

    getAIProviderMock.mockReturnValue(provider);

    const result = await analyzeBugNode(state);

    expect(result.analysis).toBeNull();
    expect(result.error).toBeTruthy();
  });

  it("handles unexpected non-Error failures", async () => {
    const provider: AIProvider = {
      name: "demo",
      model: "rule-based-demo",
      analyzeBugReport: vi.fn().mockRejectedValue("Unexpected failure"),
    };

    getAIProviderMock.mockReturnValue(provider);

    const result = await analyzeBugNode(state);

    expect(result.analysis).toBeNull();
    expect(result.error).toBe(
      "An unexpected error occurred during bug analysis.",
    );
  });
});
