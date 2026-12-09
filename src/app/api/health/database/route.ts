import { NextResponse } from "next/server";
import { prisma } from "@/lib/database/prisma";
import { handleApiError } from "@/lib/errors/error-response";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;

    return NextResponse.json({
      status: "connected",
      database: "Neon PostgreSQL",
      message: "Database connection successful",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
