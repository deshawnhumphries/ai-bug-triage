import { NextResponse } from "next/server";

import { analyzeBugReport } from "@/features/ai-triage/services/ai-triage.service";
import { handleApiError } from "@/lib/errors/error-response";

export const maxDuration = 120;

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(
  _request: Request,
  { params }: RouteContext,
) {
  try {
    const { id } = await params;

    const result = await analyzeBugReport(id);

    return NextResponse.json(
      {
        status: "success",
        data: result,
      },
      { status: 200 },
    );
  } catch (error) {
    return handleApiError(error);
  }
}
