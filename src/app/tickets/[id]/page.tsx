import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Skeleton } from "@/components/ui/skeleton";

import { AppHeader } from "@/components/layout/app-header";
import { AppShell } from "@/components/layout/app-shell";
import { SeverityBadge } from "@/components/ui/severity-badge";
import { TicketStatusBadge } from "@/components/ui/ticket-status-badge";
import { getTicketById } from "@/features/tickets/services/ticket.service";
import { TicketManagementControls } from "@/features/tickets/components/ticket-management-controls";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

function DetailField({
  label,
  value,
}: {
  label: string;
  value: string | null;
}) {
  return (
    <div className="space-y-1">
      <p className="text-sm font-medium text-muted-foreground">
        {label}
      </p>
      <p className="whitespace-pre-wrap text-sm">
        {value || "Not provided"}
      </p>
    </div>
  );
}

async function TicketDetailsContent({
  params,
}: PageProps) {
  await connection();

  const { id } = await params;

  let ticket;

  try {
    ticket = await getTicketById(id);
  } catch {
    notFound();
  }

  const dateFormatter = new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <div className="space-y-8">
    <AppHeader
        title={ticket.title}
        description="Ticket details and AI triage history."
        actionLabel="All tickets"
        actionHref="/tickets"
    />

    <section className="space-y-4 rounded-xl border border-border bg-white p-6">
        <div className="flex flex-wrap items-center gap-3">
        <SeverityBadge severity={ticket.severity} />
        <TicketStatusBadge status={ticket.status} />
        <span className="text-sm text-muted-foreground">
            {ticket.category.replaceAll("_", " ")}
        </span>
        </div>

      <TicketManagementControls
        ticketId={ticket.id}
        initialStatus={ticket.status}
        ticket={{
          title: ticket.title,
          description: ticket.description,
          expectedBehavior: ticket.expectedBehavior ?? "",
          actualBehavior: ticket.actualBehavior ?? "",
          stepsToReproduce: ticket.stepsToReproduce ?? "",
          environment: ticket.environment ?? "",
          errorMessage: ticket.errorMessage ?? "",
          severity: ticket.severity,
          category: ticket.category,
        }}
      />

        <div className="grid gap-4 sm:grid-cols-2">
        <DetailField
            label="Created"
            value={dateFormatter.format(ticket.createdAt)}
        />
        <DetailField
            label="Last updated"
            value={dateFormatter.format(ticket.updatedAt)}
        />
        <DetailField
            label="Approved"
            value={dateFormatter.format(ticket.approvedAt)}
        />
        </div>

        <div className="border-t border-border pt-4">
        <DetailField
            label="Description"
            value={ticket.description}
        />
        </div>

        <div className="grid gap-6 border-t border-border pt-4 sm:grid-cols-2">
        <DetailField
            label="Expected behavior"
            value={ticket.expectedBehavior}
        />
        <DetailField
            label="Actual behavior"
            value={ticket.actualBehavior}
        />
        <DetailField
            label="Steps to reproduce"
            value={ticket.stepsToReproduce}
        />
        <DetailField
            label="Environment"
            value={ticket.environment}
        />
        <DetailField
            label="Error message"
            value={ticket.errorMessage}
        />
        </div>
    </section>

    <section className="space-y-4 rounded-xl border border-border bg-white p-6">
        <div>
        <h2 className="text-lg font-semibold">
            Original Bug Report
        </h2>
        <p className="text-sm text-muted-foreground">
            Information submitted before AI analysis and approval.
        </p>
        </div>

        <h3 className="font-medium">
        {ticket.bugReport.title}
        </h3>

        <DetailField
        label="Original description"
        value={ticket.bugReport.description}
        />

        <div className="grid gap-6 border-t border-border pt-4 sm:grid-cols-2">
        <DetailField
            label="Expected behavior"
            value={ticket.bugReport.expectedBehavior}
        />
        <DetailField
            label="Actual behavior"
            value={ticket.bugReport.actualBehavior}
        />
        <DetailField
            label="Steps to reproduce"
            value={ticket.bugReport.stepsToReproduce}
        />
        <DetailField
            label="Environment"
            value={ticket.bugReport.environment}
        />
        <DetailField
            label="Error message"
            value={ticket.bugReport.errorMessage}
        />
        </div>
    </section>

    <section className="space-y-4 rounded-xl border border-border bg-white p-6">
        <div>
        <h2 className="text-lg font-semibold">
            AI Triage Analysis
        </h2>
        <p className="text-sm text-muted-foreground">
            AI-generated recommendations and explanations.
        </p>
        </div>

        <DetailField
        label="Analysis summary"
        value={ticket.analysis.analysisSummary}
        />

        <div className="grid gap-6 border-t border-border pt-4 sm:grid-cols-2">
        <DetailField
            label="Severity reasoning"
            value={ticket.analysis.severityReasoning}
        />
        <DetailField
            label="Category reasoning"
            value={ticket.analysis.categoryReasoning}
        />
        </div>

        <div className="border-t border-border pt-4">
        <h3 className="mb-2 font-medium">
            Missing information identified
        </h3>

        {ticket.analysis.missingInformation.length > 0 ? (
            <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
            {ticket.analysis.missingInformation.map((item, index) => (
                <li key={index}>{item}</li>
            ))}
            </ul>
        ) : (
            <p className="text-sm text-muted-foreground">
            No missing information identified.
            </p>
        )}
        </div>

        <div className="border-t border-border pt-4">
        <h3 className="mb-3 font-medium">
            AI Execution Details
        </h3>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <DetailField
            label="Provider"
            value={ticket.analysis.execution.provider}
            />
            <DetailField
            label="Model"
            value={ticket.analysis.execution.model}
            />
            <DetailField
            label="Execution status"
            value={ticket.analysis.execution.status}
            />
            <DetailField
            label="Duration"
            value={
                ticket.analysis.execution.durationMs !== null
                ? `${ticket.analysis.execution.durationMs} ms`
                : null
            }
            />
            <DetailField
            label="Input tokens"
            value={
                ticket.analysis.execution.inputTokens?.toString() ?? null
            }
            />
            <DetailField
            label="Output tokens"
            value={
                ticket.analysis.execution.outputTokens?.toString() ?? null
            }
            />
        </div>
        </div>
    </section>
    </div>
  );
}

function TicketDetailsLoading() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-12 rounded-xl" />
      <Skeleton className="h-64 rounded-xl" />
      <Skeleton className="h-48 rounded-xl" />
      <Skeleton className="h-64 rounded-xl" />
    </div>
  );
}

export default function TicketDetailsPage({
  params,
}: PageProps) {
  return (
    <AppShell>
      <Suspense fallback={<TicketDetailsLoading />}>
        <TicketDetailsContent params={params} />
      </Suspense>
    </AppShell>
  );
}