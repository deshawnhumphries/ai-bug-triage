import "server-only";

import { prisma } from "@/lib/database/prisma";
import { AppError } from "@/lib/errors/app-error";
import { executeBugTriage } from "@/lib/ai/graph/execute";
import { getAIProvider } from "@/lib/ai/providers";
import { aiAnalysisSchema } from "@/lib/validations/ai-analysis";

const STALE_EXECUTION_TIMEOUT_MS = 150_000;

export async function analyzeBugReport(bugReportId: string) {
  // 1. Identify the provider.
  const provider = getAIProvider();

  // 2. Atomically claim the bug report for analysis.
  const { bugReport, execution } = await prisma.$transaction(async (tx) => {
    // Lock the bug report row to serialize concurrent requests.
    const lockedBugReports = await tx.$queryRaw<{ id: string }[]>`
        SELECT "id"
        FROM "BugReport"
        WHERE "id" = ${bugReportId}
        FOR UPDATE
      `;

    if (lockedBugReports.length === 0) {
      throw new AppError("Bug report not found.", 404, "BUG_REPORT_NOT_FOUND");
    }

    const report = await tx.bugReport.findUniqueOrThrow({
      where: { id: bugReportId },
    });

    // Check for an existing running execution.
    const runningExecution = await tx.aIExecution.findFirst({
      where: {
        bugReportId,
        status: "RUNNING",
      },
      select: {
        id: true,
        startedAt: true,
      },
    });

    if (runningExecution) {
      const elapsedMs = Date.now() - runningExecution.startedAt.getTime();

      if (elapsedMs <= STALE_EXECUTION_TIMEOUT_MS) {
        throw new AppError(
          "Analysis is already running for this bug report.",
          409,
          "ANALYSIS_ALREADY_RUNNING",
        );
      }

      // Recover an execution that exceeded the stale threshold.
      await tx.aIExecution.update({
        where: { id: runningExecution.id },
        data: {
          status: "FAILED",
          completedAt: new Date(),
          durationMs: elapsedMs,
          errorCode: "EXECUTION_TIMEOUT",
          errorMessage:
            "Execution exceeded the maximum allowed processing time.",
        },
      });
    }

    // Calculate the next attempt number while holding the lock.
    const previousExecution = await tx.aIExecution.findFirst({
      where: { bugReportId },
      orderBy: { attemptNumber: "desc" },
      select: { attemptNumber: true },
    });

    const attemptNumber = (previousExecution?.attemptNumber ?? 0) + 1;

    // Create the execution record before releasing the lock.
    const newExecution = await tx.aIExecution.create({
      data: {
        bugReportId,
        provider: provider.name,
        model: provider.model,
        attemptNumber,
        status: "RUNNING",
      },
    });

    return {
      bugReport: report,
      execution: newExecution,
    };
  });

  const startedAt = Date.now();

  // 5. Execute and validate the AI analysis.
  let analysis;

  try {
    const result = await executeBugTriage({
      title: bugReport.title,
      description: bugReport.description,
      expectedBehavior: bugReport.expectedBehavior ?? undefined,
      actualBehavior: bugReport.actualBehavior ?? undefined,
      stepsToReproduce: bugReport.stepsToReproduce ?? undefined,
      environment: bugReport.environment ?? undefined,
      errorMessage: bugReport.errorMessage ?? undefined,
      attachmentUrl: bugReport.attachmentUrl ?? undefined,
    });

    if (result.error || !result.analysis) {
      throw new Error(result.error ?? "AI analysis returned no results.");
    }

    analysis = aiAnalysisSchema.parse(result.analysis);
  } catch (error) {
    const failure = await prisma.aIExecution.updateMany({
      where: {
        id: execution.id,
        status: "RUNNING",
      },
      data: {
        status: "FAILED",
        completedAt: new Date(),
        durationMs: Date.now() - startedAt,
        errorCode: "AI_ANALYSIS_FAILED",
        errorMessage:
          error instanceof Error ? error.message : "Unknown AI analysis error.",
      },
    });

    if (failure.count === 0) {
      throw new AppError(
        "This analysis execution is no longer active.",
        409,
        "EXECUTION_NO_LONGER_ACTIVE",
      );
    }

    throw new AppError(
      "AI analysis failed. You can try again.",
      502,
      "AI_ANALYSIS_FAILED",
    );
  }

  // 6. Save the analysis and complete the execution atomically.
  try {
    return await prisma.$transaction(async (tx) => {
      const completion = await tx.aIExecution.updateMany({
        where: {
          id: execution.id,
          status: "RUNNING",
        },
        data: {
          status: "SUCCEEDED",
          completedAt: new Date(),
          durationMs: Date.now() - startedAt,
        },
      });

      if (completion.count === 0) {
        throw new AppError(
          "This analysis execution is no longer active.",
          409,
          "EXECUTION_NO_LONGER_ACTIVE",
        );
      }

      const savedAnalysis = await tx.aIAnalysis.create({
        data: {
          bugReportId,
          executionId: execution.id,
          ...analysis,
        },
      });

      const completedExecution = await tx.aIExecution.findUniqueOrThrow({
        where: { id: execution.id },
      });

      return {
        execution: completedExecution,
        analysis: savedAnalysis,
      };
    });
  } catch (error) {
    // Preserve application errors such as expired executions.
    if (error instanceof AppError) {
      throw error;
    }

    // Only mark the execution failed if it is still running.
    await prisma.aIExecution.updateMany({
      where: {
        id: execution.id,
        status: "RUNNING",
      },
      data: {
        status: "FAILED",
        completedAt: new Date(),
        durationMs: Date.now() - startedAt,
        errorCode: "AI_ANALYSIS_PERSISTENCE_FAILED",
        errorMessage: "Failed to persist AI analysis results.",
      },
    });

    throw new AppError(
      "Analysis completed, but its results could not be saved.",
      500,
      "AI_ANALYSIS_PERSISTENCE_FAILED",
    );
  }
}
