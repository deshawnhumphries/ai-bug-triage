import { describe, expect, it } from "vitest";

import { demoProvider } from "@/lib/ai/providers/demo.provider";
import type { BugReportInput } from "@/lib/validations/bug-report";

describe("demoProvider.analyzeBugReport", () => {
  it("classifies security-related reports as critical", async () => {
    const bugReport: BugReportInput = {
      title: "Unauthorized access exposes user data",
      description:
        "Users can access private records without permission.",
    };

    const result = await demoProvider.analyzeBugReport(bugReport);

    expect(result.severity).toBe("CRITICAL");
    expect(result.category).toBe("SECURITY");
  });

  it("classifies performance-related reports as medium", async () => {
    const bugReport: BugReportInput = {
      title: "Dashboard loads very slowly",
      description:
        "The dashboard has high latency and becomes unresponsive.",
    };

    const result = await demoProvider.analyzeBugReport(bugReport);

    expect(result.severity).toBe("MEDIUM");
    expect(result.category).toBe("PERFORMANCE");
  });

  it("identifies missing report information", async () => {
    const bugReport: BugReportInput = {
      title: "Login button does not respond",
      description:
        "Clicking the login button produces no visible response.",
    };

    const result = await demoProvider.analyzeBugReport(bugReport);

    expect(result.missingInformation).toContain(
      "Steps to reproduce are missing.",
    );
    expect(result.missingInformation).toContain(
      "Expected behavior is not specified.",
    );
    expect(result.missingInformation).toContain(
      "Actual behavior is not specified.",
    );
    expect(result.missingInformation).toContain(
      "Environment details are missing.",
    );
  });

  it("does not invent reproduction steps", async () => {
    const bugReport: BugReportInput = {
      title: "Login button does not respond",
      description:
        "Clicking the login button produces no visible response.",
    };

    const result = await demoProvider.analyzeBugReport(bugReport);

    expect(result.suggestedSteps).toBeNull();
  });

  it("does not report a confidence score for simulated results", async () => {
    const bugReport: BugReportInput = {
      title: "Login button does not respond",
      description:
        "Clicking the login button produces no visible response.",
    };

    const result = await demoProvider.analyzeBugReport(bugReport);

    expect(result.confidenceScore).toBeNull();
    expect(result.analysisSummary).toContain("demo mode");
  });


  it("classifies crash-related reports as high severity", async () => {
    const result = await demoProvider.analyzeBugReport({
      title: "Application crashes on startup",
      description: "The application crashes whenever it starts.",
    });

    expect(result.severity).toBe("HIGH");
  });

  it("classifies login failures as high severity", async () => {
    const result = await demoProvider.analyzeBugReport({
      title: "Users cannot sign in",
      description: "Users are unable to sign in to the application.",
    });

    expect(result.severity).toBe("HIGH");
  });

  it("classifies login failures as authentication issues", async () => {
    const result = await demoProvider.analyzeBugReport({
      title: "Login button does not respond",
      description: "Clicking the login button prevents users from signing in.",
    });

    expect(result.category).toBe("AUTHENTICATION_AUTHORIZATION");
  });

  it("classifies critical system outages correctly", async () => {
    const result = await demoProvider.analyzeBugReport({
      title: "System-wide outage",
      description: "The application is experiencing a system-wide outage.",
    });

    expect(result.severity).toBe("CRITICAL");
  });

  it("classifies API-related reports correctly", async () => {
    const result = await demoProvider.analyzeBugReport({
      title: "API endpoint returns an error",
      description: "The API request returns an unexpected response.",
    });

    expect(result.category).toBe("API_INTEGRATION");
  });

  it("classifies database-related reports correctly", async () => {
    const result = await demoProvider.analyzeBugReport({
      title: "Database query fails",
      description: "The SQL query cannot retrieve the requested records.",
    });

    expect(result.category).toBe("DATABASE");
  });

  it("preserves supplied reproduction steps", async () => {
    const result = await demoProvider.analyzeBugReport({
      title: "Login button does not respond",
      description: "Clicking login produces no visible response.",
      stepsToReproduce: "1. Open login page. 2. Click Login.",
    });

    expect(result.suggestedSteps).toBe(
      "1. Open login page. 2. Click Login.",
    );
  });

});
