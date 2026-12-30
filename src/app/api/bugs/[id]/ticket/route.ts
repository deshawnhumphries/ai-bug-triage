import { NextResponse } from "next/server";

import { approveTicket } from "@/features/tickets/services/ticket.service";
import { handleApiError } from "@/lib/errors/error-response";
import { parseJsonBody } from "@/lib/http/parse-json-body";
import { ticketSchema } from "@/lib/validations/ticket";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(request: Request, { params }: RouteContext) {
  try {
    const { id } = await params;
    const body = await parseJsonBody(request);
    const input = ticketSchema.parse(body);

    const ticket = await approveTicket(id, input);

    return NextResponse.json(
      {
        status: "success",
        data: ticket,
      },
      { status: 201 },
    );
  } catch (error) {
    return handleApiError(error);
  }
}
