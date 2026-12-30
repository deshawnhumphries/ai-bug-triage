import { NextResponse } from "next/server";
import { parseJsonBody } from "@/lib/http/parse-json-body";

import {
  getTicketById,
  updateTicket,
} from "@/features/tickets/services/ticket.service";

import { ticketUpdateSchema } from "@/lib/validations/ticket";
import { handleApiError } from "@/lib/errors/error-response";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(_request: Request, { params }: RouteContext) {
  try {
    const { id } = await params;
    const ticket = await getTicketById(id);

    return NextResponse.json({
      status: "success",
      data: ticket,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(request: Request, { params }: RouteContext) {
  try {
    const { id } = await params;
    const body = await parseJsonBody(request);

    const validation = ticketUpdateSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          status: "error",
          message: "Invalid ticket data.",
          errors: validation.error.flatten(),
        },
        { status: 400 },
      );
    }

    const ticket = await updateTicket(id, validation.data);

    return NextResponse.json({
      status: "success",
      data: ticket,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
