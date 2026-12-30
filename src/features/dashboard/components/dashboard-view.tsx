import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Ticket,
} from "lucide-react";

import Link from "next/link";
import { MetricCard } from "@/components/features/metric-card";
import { SeverityBadge } from "@/components/ui/severity-badge";
import { TicketStatusBadge } from "@/components/ui/ticket-status-badge";
import type { getDashboardData } from "@/features/dashboard/services/dashboard.service";

type DashboardData = Awaited<ReturnType<typeof getDashboardData>>;

const severityLabels = {
  CRITICAL: "Critical",
  HIGH: "High",
  MEDIUM: "Medium",
  LOW: "Low",
} as const;

const statusLabels = {
  NEW: "New",
  TRIAGED: "Triaged",
  IN_PROGRESS: "In Progress",
  RESOLVED: "Resolved",
  CLOSED: "Closed",
} as const;

const categoryLabels = {
  UI_UX: "UI/UX",
  FUNCTIONAL: "Functional",
  PERFORMANCE: "Performance",
  SECURITY: "Security",
  API_INTEGRATION: "API/Integration",
  DATABASE: "Database",
  AUTHENTICATION_AUTHORIZATION: "Authentication",
  INFRASTRUCTURE_DEPLOYMENT: "Infrastructure",
  COMPATIBILITY: "Compatibility",
  OTHER: "Other",
} as const;

export function DashboardView({ data }: { data: DashboardData }) {
  const severityColors = {
    CRITICAL: "bg-red-500",
    HIGH: "bg-orange-500",
    MEDIUM: "bg-amber-500",
    LOW: "bg-emerald-500",
  };

  const statusColors = {
    NEW: "bg-blue-500",
    TRIAGED: "bg-violet-500",
    IN_PROGRESS: "bg-amber-500",
    RESOLVED: "bg-emerald-500",
    CLOSED: "bg-slate-400",
  };

  return (
    <div className="space-y-8">

    {/* Welcome and demo actions */}
    <section className="rounded-xl border border-border bg-white p-6">
      <div className="max-w-3xl">
        <p className="text-sm font-semibold text-blue-600">
          AI-POWERED BUG TRIAGE
        </p>

        <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
          Turn bug reports into actionable tickets.
        </h2>

        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          BugTriage AI analyzes bug reports, identifies severity and
          category, recommends next steps, and prepares developer-ready
          tickets for human review.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/bugs/new?sample=true"
            className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try a Sample Bug Report
          </Link>

          <Link
            href="/bugs/new"
            className="inline-flex h-10 items-center justify-center rounded-md border border-input bg-white px-4 text-sm font-medium text-slate-900 transition-colors hover:bg-slate-50"
          >
            Submit Your Own Bug
          </Link>
        </div>

        <p className="mt-4 text-xs text-muted-foreground">
          Demo mode is available without an OpenAI API key. You can
          explore the complete submission, triage, and review workflow.
        </p>
      </div>
    </section>

      {/* How it works */}
      <section className="rounded-xl border border-border bg-white p-5">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            How BugTriage AI works
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            From raw bug report to actionable engineering ticket in four steps.
          </p>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              step: "01",
              title: "Submit",
              description:
                "Capture the bug report, expected behavior, and reproduction details.",
              icon: AlertTriangle,
            },
            {
              step: "02",
              title: "Analyze",
              description:
                "Identify severity, categorize the issue, and generate recommended actions.",
              icon: Activity,
            },
            {
              step: "03",
              title: "Review",
              description:
                "Inspect and edit the AI-generated findings before approving them.",
              icon: CheckCircle2,
            },
            {
              step: "04",
              title: "Create ticket",
              description:
                "Turn approved findings into an actionable engineering ticket.",
              icon: Ticket,
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div key={item.step} className="flex gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <Icon className="h-5 w-5" />
                </div>

                <div>
                  <p className="text-xs font-semibold text-blue-600">
                    STEP {item.step}
                  </p>
                  <h3 className="mt-1 text-sm font-semibold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Summary metrics */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Total tickets"
          value={data.metrics.totalTickets}
          description="All approved tickets"
          icon={Ticket}
        />

        <MetricCard
          title="Open tickets"
          value={data.metrics.openTickets}
          description="New, triaged, or in progress"
          icon={Activity}
        />

        <MetricCard
          title="Critical tickets"
          value={data.metrics.criticalTickets}
          description="Unresolved critical issues"
          icon={AlertTriangle}
        />

        <MetricCard
          title="Resolved tickets"
          value={data.metrics.resolvedTickets}
          description="Successfully resolved"
          icon={CheckCircle2}
        />
      </section>

      {/* Severity and status breakdowns */}
      <section className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-xl border border-border bg-white p-5">
          <h2 className="text-base font-semibold text-slate-900">
            Tickets by severity
          </h2>

          <div className="mt-5 space-y-5">
            {Object.entries(data.severityBreakdown).map(([severity, count]) => {
              const percentage =
                data.metrics.totalTickets > 0
                  ? (count / data.metrics.totalTickets) * 100
                  : 0;

              return (
                <div key={severity} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-600">
                      {severityLabels[severity as keyof typeof severityLabels]}
                    </span>
                    <span className="font-medium tabular-nums text-slate-900">
                      {count}
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${severityColors[severity as keyof typeof severityColors]}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-white p-5">
          <h2 className="text-base font-semibold text-slate-900">
            Tickets by status
          </h2>

          <div className="mt-5 space-y-5">
            {Object.entries(data.statusBreakdown).map(([status, count]) => {
              const percentage =
                data.metrics.totalTickets > 0
                  ? (count / data.metrics.totalTickets) * 100
                  : 0;

              return (
                <div key={status} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-600">
                      {statusLabels[status as keyof typeof statusLabels]}
                    </span>
                    <span className="font-medium tabular-nums text-slate-900">
                      {count}
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${statusColors[status as keyof typeof statusColors]}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Category breakdown */}
      <section className="rounded-xl border border-border bg-white p-5">
        <h2 className="text-base font-semibold text-slate-900">
          Tickets by category
        </h2>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(data.categoryBreakdown).map(([category, count]) => (
            <div
              key={category}
              className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-4 py-3"
            >
              <span className="text-sm text-slate-600">
                {categoryLabels[category as keyof typeof categoryLabels]}
              </span>

              <span className="text-sm font-semibold tabular-nums text-slate-900">
                {count}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Recent tickets */}
      <section className="rounded-xl border border-border bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">
            Recent tickets
          </h2>

          <span className="text-xs text-muted-foreground">
            Last 5 updated
          </span>
        </div>

        {data.recentTickets.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            No tickets yet. Submit a bug report to get started.
          </p>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs text-muted-foreground">
                  <th className="pb-3 font-medium">Ticket</th>
                  <th className="pb-3 font-medium">Severity</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium">Updated</th>
                </tr>
              </thead>

              <tbody>
                {data.recentTickets.map((ticket) => (
                  <tr
                    key={ticket.id}
                    className="border-b border-border last:border-0"
                  >
                    <td className="max-w-[280px] py-4 pr-4">
                      <span className="block truncate font-medium text-slate-900">
                        {ticket.title}
                      </span>
                      <span className="mt-1 block text-xs text-muted-foreground">
                        {categoryLabels[ticket.category]}
                      </span>
                    </td>

                    <td className="py-4 pr-4">
                      <SeverityBadge severity={ticket.severity} />
                    </td>

                    <td className="py-4 pr-4">
                      <TicketStatusBadge status={ticket.status} />
                    </td>

                    <td className="whitespace-nowrap py-4 text-xs text-muted-foreground">
                      {new Date(ticket.updatedAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
