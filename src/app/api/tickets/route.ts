import { NextResponse } from "next/server";

import { getTickets } from "@/features/tickets/services/ticket.service";
import { handleApiError } from "@/lib/errors/error-response";

export async function GET() {
  try {
    const tickets = await getTickets();

    return NextResponse.json({
      status: "success",
      data: tickets,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
