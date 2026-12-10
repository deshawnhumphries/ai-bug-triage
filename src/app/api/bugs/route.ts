import { NextRequest, NextResponse } from "next/server";

import { createBugReport } from "@/features/bugs/services/bug-report.service";
import { AppError } from "@/lib/errors/app-error";
import { handleApiError } from "@/lib/errors/error-response";
import { bugReportSchema } from "@/lib/validations/bug-report";

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();

    const result = bugReportSchema.safeParse(body);

    if (!result.success) {
      throw new AppError(
        "Please correct the validation errors and try again.",
        400,
        "VALIDATION_ERROR",
      );
    }

    const bugReport = await createBugReport(result.data);

    return NextResponse.json(
      {
        message: "Bug report submitted successfully.",
        data: bugReport,
      },
      { status: 201 },
    );
  } catch (error) {
    return handleApiError(error);
  }
}
