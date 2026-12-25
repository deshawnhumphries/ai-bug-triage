import { NextResponse } from "next/server";

import { updateTicketStatus } from "@/features/tickets/services/ticket.service";
import { handleApiError } from "@/lib/errors/error-response";
import { ticketStatusSchema } from "@/lib/validations/ticket";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function PATCH(
  request: Request,
  { params }: RouteContext,
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const validation = ticketStatusSchema.safeParse(body.status);

    if (!validation.success) {
      return NextResponse.json(
        {
          status: "error",
          message: "Invalid ticket status.",
          errors: validation.error.flatten(),
        },
        { status: 400 },
      );
    }

    const ticket = await updateTicketStatus(
      id,
      validation.data,
    );

    return NextResponse.json({
      status: "success",
      data: ticket,
    });
  } catch (error) {
    return handleApiError(error);
  }
}