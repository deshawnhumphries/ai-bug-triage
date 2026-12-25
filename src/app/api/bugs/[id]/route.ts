import { NextResponse } from "next/server";

import { getBugReportById } from "@/features/bugs/services/bug-report.service";
import { handleApiError } from "@/lib/errors/error-response";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(
  _request: Request,
  { params }: RouteContext,
) {
  try {
    const { id } = await params;

    const bugReport = await getBugReportById(id);

    return NextResponse.json({
      status: "success",
      data: bugReport,
    });
  } catch (error) {
    return handleApiError(error);
  }
}