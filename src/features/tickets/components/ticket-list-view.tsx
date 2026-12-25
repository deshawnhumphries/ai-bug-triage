"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Inbox } from "lucide-react";

import { Input } from "@/components/ui/input";
import { SeverityBadge } from "@/components/ui/severity-badge";
import { TicketStatusBadge } from "@/components/ui/ticket-status-badge";
import { EmptyState } from "@/components/ui/empty-state";

import type {
  Severity,
  BugCategory,
} from "@/lib/validations/ai-analysis";

import type {
  TicketStatus,
} from "@/lib/validations/ticket";

type TicketListItem = {
  id: string;
  title: string;
  description: string;
  severity: Severity;
  category: BugCategory;
  status: TicketStatus;
  createdAt: Date;
  updatedAt: Date;
};

type TicketListViewProps = {
  tickets: TicketListItem[];
};

const categoryLabels: Record<BugCategory, string> = {
  UI_UX: "UI / UX",
  FUNCTIONAL: "Functional",
  PERFORMANCE: "Performance",
  SECURITY: "Security",
  API_INTEGRATION: "API / Integration",
  DATABASE: "Database",
  AUTHENTICATION_AUTHORIZATION: "Authentication / Authorization",
  INFRASTRUCTURE_DEPLOYMENT: "Infrastructure / Deployment",
  COMPATIBILITY: "Compatibility",
  OTHER: "Other",
};

const statusOptions: TicketStatus[] = [
  "NEW",
  "TRIAGED",
  "IN_PROGRESS",
  "RESOLVED",
  "CLOSED",
];

const severityOptions: Severity[] = [
  "CRITICAL",
  "HIGH",
  "MEDIUM",
  "LOW",
];

export function TicketListView({
  tickets,
}: TicketListViewProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [severityFilter, setSeverityFilter] = useState("ALL");

  const filteredTickets = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return tickets.filter((ticket) => {
      const matchesSearch =
        !normalizedSearch ||
        ticket.title.toLowerCase().includes(normalizedSearch) ||
        ticket.description.toLowerCase().includes(normalizedSearch);

      const matchesStatus =
        statusFilter === "ALL" ||
        ticket.status === statusFilter;

      const matchesSeverity =
        severityFilter === "ALL" ||
        ticket.severity === severityFilter;

      return matchesSearch && matchesStatus && matchesSeverity;
    });
  }, [tickets, search, statusFilter, severityFilter]);

  const dateFormatter = new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
  });

  return (
    <div className="space-y-6">
      <div className="grid gap-3 md:grid-cols-3">
        <div className="md:col-span-1">
          <Input
            placeholder="Search tickets..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search tickets"
          />
        </div>

        <select
          className="h-10 rounded-md border border-input bg-background px-3 text-sm"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          aria-label="Filter by status"
        >
          <option value="ALL">All statuses</option>
          {statusOptions.map((status) => (
            <option key={status} value={status}>
              {status.replaceAll("_", " ")}
            </option>
          ))}
        </select>

        <select
          className="h-10 rounded-md border border-input bg-background px-3 text-sm"
          value={severityFilter}
          onChange={(event) => setSeverityFilter(event.target.value)}
          aria-label="Filter by severity"
        >
          <option value="ALL">All severities</option>
          {severityOptions.map((severity) => (
            <option key={severity} value={severity}>
              {severity}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {filteredTickets.length} of {tickets.length} tickets
        </p>
      </div>

      {filteredTickets.length === 0 ? (
        <EmptyState
            icon={Inbox}
            title="No tickets found"
            description={
                tickets.length === 0
                ? "Approved bug reports will appear here."
                : "Try adjusting your search or filters."
            }
        />
      ) : (
        <div className="space-y-3">
          {filteredTickets.map((ticket) => (
            <Link
              key={ticket.id}
              href={`/tickets/${ticket.id}`}
              className="block rounded-xl border border-border bg-white p-5 transition-colors hover:border-primary/50 hover:bg-muted/20"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 space-y-2">
                  <h2 className="font-semibold">
                    {ticket.title}
                  </h2>

                  <p className="line-clamp-2 text-sm text-muted-foreground">
                    {ticket.description}
                  </p>

                  <p className="text-xs text-muted-foreground">
                    {categoryLabels[ticket.category]}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap gap-2">
                  <SeverityBadge severity={ticket.severity} />
                  <TicketStatusBadge status={ticket.status} />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 border-t border-border pt-3 text-xs text-muted-foreground">
                <span>
                  Created: {dateFormatter.format(new Date(ticket.createdAt))}
                </span>
                <span>
                  Updated: {dateFormatter.format(new Date(ticket.updatedAt))}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
