import { NextResponse } from "next/server";

import { createBugReport } from "@/features/bugs/services/bug-report.service";
import { AppError } from "@/lib/errors/app-error";
import { handleApiError } from "@/lib/errors/error-response";
import { parseJsonBody } from "@/lib/http/parse-json-body";
import { bugReportSchema } from "@/lib/validations/bug-report";

export async function POST(request: Request) {
  try {
    const body = await parseJsonBody(request);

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
