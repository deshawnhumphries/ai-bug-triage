import { NextRequest, NextResponse } from "next/server";

import { createBugReport } from "@/features/bugs/services/bug-report.service";
import { AppError } from "@/lib/errors/app-error";
import { handleApiError } from "@/lib/errors/error-response";
import { bugReportSchema } from "@/lib/validations/bug-report";

const MAX_REQUEST_SIZE = 64 * 1024;

async function parseJsonBody(
  request: NextRequest,
  maxBytes: number,
): Promise<unknown> {
  const contentLength = request.headers.get("content-length");

  if (contentLength && Number(contentLength) > maxBytes) {
    throw new AppError(
      "Request body exceeds the maximum allowed size.",
      413,
      "PAYLOAD_TOO_LARGE",
    );
  }

  if (!request.body) {
    throw new AppError(
      "Request body must contain valid JSON.",
      400,
      "INVALID_JSON",
    );
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      totalBytes += value.byteLength;

      if (totalBytes > maxBytes) {
        await reader.cancel();

        throw new AppError(
          "Request body exceeds the maximum allowed size.",
          413,
          "PAYLOAD_TOO_LARGE",
        );
      }

      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const body = new Uint8Array(totalBytes);
  let offset = 0;

  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    return JSON.parse(new TextDecoder().decode(body));
  } catch {
    throw new AppError(
      "Request body must contain valid JSON.",
      400,
      "INVALID_JSON",
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await parseJsonBody(request, MAX_REQUEST_SIZE);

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
