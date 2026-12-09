
import { NextResponse } from "next/server";
import { AppError } from "@/lib/errors/app-error";

export function handleApiError(error: unknown) {
  if (error instanceof AppError) {
    return NextResponse.json(
      {
        status: "error",
        code: error.code,
        message: error.message,
      },
      { status: error.statusCode },
    );
  }

  console.error("Unexpected API error:", error);

  return NextResponse.json(
    {
      status: "error",
      code: "INTERNAL_SERVER_ERROR",
      message: "An unexpected error occurred. Please try again.",
    },
    { status: 500 },
  );
}
