import "server-only";

import { prisma } from "@/lib/database/prisma";
import { AppError } from "@/lib/errors/app-error";
import type {
  TicketInput,
  TicketStatus,
  TicketUpdateInput,
} from "@/lib/validations/ticket";

export async function approveTicket(
  bugReportId: string,
  input: TicketInput,
) {
  try {
    return await prisma.$transaction(async (tx) => {
      const bugReport = await tx.bugReport.findUnique({
        where: { id: bugReportId },
        include: {
          analyses: {
            orderBy: { createdAt: "desc" },
            take: 1,
          },
          ticket: {
            select: { id: true },
          },
        },
      });

      if (!bugReport) {
        throw new AppError(
          "Bug report not found.",
          404,
          "BUG_REPORT_NOT_FOUND",
        );
      }

      if (bugReport.ticket) {
        throw new AppError(
          "A ticket has already been created for this bug report.",
          409,
          "TICKET_ALREADY_EXISTS",
        );
      }

      const analysis = bugReport.analyses[0];

      if (!analysis) {
        throw new AppError(
          "AI analysis must be completed before approving a ticket.",
          400,
          "AI_ANALYSIS_NOT_FOUND",
        );
      }

      return tx.ticket.create({
        data: {
          title: input.title,
          description: input.description,
          expectedBehavior: input.expectedBehavior || null,
          actualBehavior: input.actualBehavior || null,
          stepsToReproduce: input.stepsToReproduce || null,
          environment: input.environment || null,
          errorMessage: input.errorMessage || null,
          severity: input.severity,
          category: input.category,
          status: "TRIAGED",
          bugReportId,
          analysisId: analysis.id,
        },
      });
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      throw new AppError(
        "A ticket has already been created for this bug report.",
        409,
        "TICKET_ALREADY_EXISTS",
      );
    }

    throw error;
  }
}

export async function getTickets() {
  return prisma.ticket.findMany({
    orderBy: {
      updatedAt: "desc",
    },
    select: {
      id: true,
      title: true,
      description: true,
      severity: true,
      category: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

export async function getTicketById(ticketId: string) {
  const ticket = await prisma.ticket.findUnique({
    where: {
      id: ticketId,
    },
    include: {
      bugReport: true,
      analysis: {
        include: {
          execution: true,
        },
      },
    },
  });

  if (!ticket) {
    throw new AppError(
      "Ticket not found.",
      404,
      "TICKET_NOT_FOUND",
    );
  }

  return ticket;
}

export async function updateTicket(
  ticketId: string,
  input: TicketUpdateInput,
) {
  const existingTicket = await prisma.ticket.findUnique({
    where: {
      id: ticketId,
    },
    select: {
      id: true,
    },
  });

  if (!existingTicket) {
    throw new AppError(
      "Ticket not found.",
      404,
      "TICKET_NOT_FOUND",
    );
  }

  return prisma.ticket.update({
    where: {
      id: ticketId,
    },
    data: {
      title: input.title,
      description: input.description,
      expectedBehavior: input.expectedBehavior || null,
      actualBehavior: input.actualBehavior || null,
      stepsToReproduce: input.stepsToReproduce || null,
      environment: input.environment || null,
      errorMessage: input.errorMessage || null,
      severity: input.severity,
      category: input.category,
    },
  });
}

export async function updateTicketStatus(
  ticketId: string,
  status: TicketStatus,
) {
  const existingTicket = await prisma.ticket.findUnique({
    where: {
      id: ticketId,
    },
    select: {
      id: true,
    },
  });

  if (!existingTicket) {
    throw new AppError(
      "Ticket not found.",
      404,
      "TICKET_NOT_FOUND",
    );
  }

  return prisma.ticket.update({
    where: {
      id: ticketId,
    },
    data: {
      status,
    },
  });
}