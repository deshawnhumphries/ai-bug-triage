import { beforeEach, describe, expect, it, vi } from "vitest";

import type { BugReportInput } from "@/lib/validations/bug-report";

const { getAIProviderMock } = vi.hoisted(() => ({
  getAIProviderMock: vi.fn(),
}));

vi.mock("@/lib/ai/providers", () => ({
  getAIProvider: getAIProviderMock,
}));

import { bugTriageGraph } from "@/lib/ai/graph";

const bugReport: BugReportInput = {
  title: "Login button does not work",
  description: "Clicking the login button does nothing.",
};

const validAnalysis = {
  severity: "MEDIUM" as const,
  category: "FUNCTIONAL" as const,
  suggestedTitle: "Login button does not respond",
  suggestedDescription: "The login button does not respond when clicked.",
  suggestedSteps: null,
  missingInformation: [],
  severityReasoning: "The reported functionality is impaired.",
  categoryReasoning: "The issue affects application functionality.",
  analysisSummary: "The login button is unresponsive.",
  confidenceScore: null,
};

describe("bugTriageGraph", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("executes the analysis node and returns the completed state", async () => {
    getAIProviderMock.mockReturnValue({
      analyzeBugReport: vi.fn().mockResolvedValue(validAnalysis),
    });

    const result = await bugTriageGraph.invoke({ bugReport });

    expect(result.bugReport).toEqual(bugReport);
    expect(result.analysis).toEqual(validAnalysis);
    expect(result.error).toBeNull();
  });

  it("returns an error state when the provider fails", async () => {
    getAIProviderMock.mockReturnValue({
      analyzeBugReport: vi
        .fn()
        .mockRejectedValue(new Error("Provider unavailable")),
    });

    const result = await bugTriageGraph.invoke({ bugReport });

    expect(result.bugReport).toEqual(bugReport);
    expect(result.analysis).toBeNull();
    expect(result.error).toBe("Provider unavailable");
  });
});
