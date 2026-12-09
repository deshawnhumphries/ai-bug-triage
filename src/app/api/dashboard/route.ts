import { NextResponse } from "next/server";
import { getDashboardData } from "@/features/dashboard/services/dashboard.service";
import { handleApiError } from "@/lib/errors/error-response";

export async function GET() {
  try {
    const data = await getDashboardData();

    return NextResponse.json(data);
  } catch (error) {
    return handleApiError(error);
  }
}
