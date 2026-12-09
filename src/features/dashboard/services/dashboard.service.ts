import "server-only";

import { prisma } from "@/lib/database/prisma";
import type {
  Severity,
  BugCategory,
} from "@/lib/validations/ai-analysis";
import type { TicketStatus } from "@/lib/validations/ticket";

export async function getDashboardData() {
  const [
    totalTickets,
    openTickets,
    criticalTickets,
    resolvedTickets,
    severityGroups,
    statusGroups,
    categoryGroups,
    recentTickets,
  ] = await Promise.all([
    prisma.ticket.count(),

    prisma.ticket.count({
      where: {
        status: {
          in: ["NEW", "TRIAGED", "IN_PROGRESS"],
        },
      },
    }),

    prisma.ticket.count({
      where: {
        severity: "CRITICAL",
        status: {
          notIn: ["RESOLVED", "CLOSED"],
        },
      },
    }),

    prisma.ticket.count({
      where: {
        status: "RESOLVED",
      },
    }),

    prisma.ticket.groupBy({
      by: ["severity"],
      _count: { _all: true },
    }),

    prisma.ticket.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),

    prisma.ticket.groupBy({
      by: ["category"],
      _count: { _all: true },
    }),

    prisma.ticket.findMany({
      take: 5,
      orderBy: {
        updatedAt: "desc",
      },
      select: {
        id: true,
        title: true,
        severity: true,
        status: true,
        category: true,
        createdAt: true,
        updatedAt: true,
      },
    }),
  ]);

  const severityBreakdown: Record<Severity, number> = {
    CRITICAL: 0,
    HIGH: 0,
    MEDIUM: 0,
    LOW: 0,
  };

  const statusBreakdown: Record<TicketStatus, number> = {
    NEW: 0,
    TRIAGED: 0,
    IN_PROGRESS: 0,
    RESOLVED: 0,
    CLOSED: 0,
  };

  const categoryBreakdown: Record<BugCategory, number> = {
    UI_UX: 0,
    FUNCTIONAL: 0,
    PERFORMANCE: 0,
    SECURITY: 0,
    API_INTEGRATION: 0,
    DATABASE: 0,
    AUTHENTICATION_AUTHORIZATION: 0,
    INFRASTRUCTURE_DEPLOYMENT: 0,
    COMPATIBILITY: 0,
    OTHER: 0,
  };

  for (const group of severityGroups) {
    severityBreakdown[group.severity] = group._count._all;
  }

  for (const group of statusGroups) {
    statusBreakdown[group.status] = group._count._all;
  }

  for (const group of categoryGroups) {
    categoryBreakdown[group.category] = group._count._all;
  }

  return {
    metrics: {
      totalTickets,
      openTickets,
      criticalTickets,
      resolvedTickets,
    },
    severityBreakdown,
    statusBreakdown,
    categoryBreakdown,
    recentTickets,
  };
}
