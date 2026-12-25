import "server-only";

import { prisma } from "@/lib/database/prisma";
import type { BugReportInput } from "@/lib/validations/bug-report";
import { AppError } from "@/lib/errors/app-error";

export async function createBugReport(input: BugReportInput) {
  return prisma.bugReport.create({
    data: {
      title: input.title,
      description: input.description,
      expectedBehavior: input.expectedBehavior || null,
      actualBehavior: input.actualBehavior || null,
      stepsToReproduce: input.stepsToReproduce || null,
      environment: input.environment || null,
      errorMessage: input.errorMessage || null,
      attachmentUrl: input.attachmentUrl || null,
    },
    select: {
      id: true,
      title: true,
      description: true,
      createdAt: true,
    },
  });
}

export async function getBugReportById(id: string) {
  const bugReport = await prisma.bugReport.findUnique({
    where: { id },
    include: {
      analyses: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
      executions: {
        orderBy: { attemptNumber: "desc" },
        take: 1,
      },
      ticket: true,
    },
  });

  if (!bugReport) {
    throw new AppError(
      "Bug report not found.",
      404,
      "BUG_REPORT_NOT_FOUND",
    );
  }

  return bugReport;
}
