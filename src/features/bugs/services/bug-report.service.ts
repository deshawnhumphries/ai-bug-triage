import "server-only";

import { prisma } from "@/lib/database/prisma";
import type { BugReportInput } from "@/lib/validations/bug-report";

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
