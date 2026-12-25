import "server-only";

import { prisma } from "@/lib/database/prisma";
import { AppError } from "@/lib/errors/app-error";
import { executeBugTriage } from "@/lib/ai/graph/execute";
import { getAIProvider } from "@/lib/ai/providers";
import { aiAnalysisSchema } from "@/lib/validations/ai-analysis";

export async function analyzeBugReport(bugReportId: string) {
  // 1. Load the original bug report.
  const bugReport = await prisma.bugReport.findUnique({
    where: { id: bugReportId },
  });

  if (!bugReport) {
    throw new AppError(
      "Bug report not found.",
      404,
      "BUG_REPORT_NOT_FOUND",
    );
  }

  // 2. Prevent duplicate concurrent analysis.
  const runningExecution = await prisma.aIExecution.findFirst({
    where: {
      bugReportId,
      status: "RUNNING",
    },
    select: { id: true },
  });

  if (runningExecution) {
    throw new AppError(
      "Analysis is already running for this bug report.",
      409,
      "ANALYSIS_ALREADY_RUNNING",
    );
  }

  // 3. Identify the provider and next execution attempt.
  const provider = getAIProvider();

  const previousExecution = await prisma.aIExecution.findFirst({
    where: { bugReportId },
    orderBy: { attemptNumber: "desc" },
    select: { attemptNumber: true },
  });

  const attemptNumber = (previousExecution?.attemptNumber ?? 0) + 1;

  // 4. Create the execution record.
  const execution = await prisma.aIExecution.create({
    data: {
      bugReportId,
      provider: provider.name,
      model: provider.model,
      attemptNumber,
      status: "RUNNING",
    },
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
    await prisma.aIExecution.update({
      where: { id: execution.id },
      data: {
        status: "FAILED",
        completedAt: new Date(),
        durationMs: Date.now() - startedAt,
        errorCode: "AI_ANALYSIS_FAILED",
        errorMessage:
          error instanceof Error
            ? error.message
            : "Unknown AI analysis error.",
      },
    });

    throw new AppError(
      "AI analysis failed. You can try again.",
      502,
      "AI_ANALYSIS_FAILED",
    );
  }

  // 6. Save the analysis and complete the execution atomically.
  try {
    return await prisma.$transaction(async (tx) => {
      const savedAnalysis = await tx.aIAnalysis.create({
        data: {
          bugReportId,
          executionId: execution.id,
          ...analysis,
        },
      });

      const completedExecution = await tx.aIExecution.update({
        where: { id: execution.id },
        data: {
          status: "SUCCEEDED",
          completedAt: new Date(),
          durationMs: Date.now() - startedAt,
        },
      });

      return {
        execution: completedExecution,
        analysis: savedAnalysis,
      };
    });
  } catch {
    await prisma.aIExecution.update({
      where: { id: execution.id },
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
