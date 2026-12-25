"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import {
  bugCategorySchema,
  severitySchema,
  type AIAnalysisOutput,
  type BugCategory,
  type Severity,
} from "@/lib/validations/ai-analysis";

import {
  ticketSchema,
  type TicketInput,
} from "@/lib/validations/ticket";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type BugReportData = {
  id: string;
  title: string;
  description: string;
  expectedBehavior: string | null;
  actualBehavior: string | null;
  stepsToReproduce: string | null;
  environment: string | null;
  errorMessage: string | null;
};

type AIReviewPanelProps = {
  bugReport: BugReportData;
  analysis: AIAnalysisOutput;
};

const severityLabels: Record<Severity, string> = {
  CRITICAL: "Critical",
  HIGH: "High",
  MEDIUM: "Medium",
  LOW: "Low",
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

type FormErrors = Partial<Record<keyof TicketInput, string>>;

export function AIReviewPanel({
  bugReport,
  analysis,
}: AIReviewPanelProps) {
  const router = useRouter();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const [draft, setDraft] = useState<TicketInput>({
    title: analysis.suggestedTitle,
    description: analysis.suggestedDescription,
    expectedBehavior: bugReport.expectedBehavior ?? "",
    actualBehavior: bugReport.actualBehavior ?? "",
    stepsToReproduce: analysis.suggestedSteps ?? "",
    environment: bugReport.environment ?? "",
    errorMessage: bugReport.errorMessage ?? "",
    severity: analysis.severity,
    category: analysis.category,
    status: "TRIAGED",
  });

  const [errors, setErrors] = useState<FormErrors>({});

  function updateField<K extends keyof TicketInput>(
    field: K,
    value: TicketInput[K],
  ) {
    setDraft((current) => ({
      ...current,
      [field]: value,
    }));

    setErrors((current) => ({
      ...current,
      [field]: undefined,
    }));
  }

  
async function handleSubmit(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();

  const result = ticketSchema.safeParse(draft);

  if (!result.success) {
    const fieldErrors: FormErrors = {};

    for (const issue of result.error.issues) {
      const field = issue.path[0];

      if (
        typeof field === "string" &&
        !fieldErrors[field as keyof TicketInput]
      ) {
        fieldErrors[field as keyof TicketInput] = issue.message;
      }
    }

    setErrors(fieldErrors);
    return;
  }

  setErrors({});
  setSubmitError("");
  setIsSubmitting(true);

  try {
    const response = await fetch(
      `/api/bugs/${bugReport.id}/ticket`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(result.data),
      },
    );

    const responseData = await response.json();

    if (!response.ok) {
      throw new Error(
        responseData.message || "Unable to approve this ticket.",
      );
    }

    router.push("/tickets");
    router.refresh();
  } catch (error) {
    setSubmitError(
      error instanceof Error
        ? error.message
        : "Something went wrong. Please try again.",
    );
  } finally {
    setIsSubmitting(false);
  }
}

  return (
    <div className="space-y-8">
      {/* Original bug report */}
      <section className="space-y-5 rounded-xl border border-border bg-white p-6">
        <div>
          <h2 className="text-lg font-semibold">
            Original bug report
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Original information submitted by the reporter.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-medium text-muted-foreground">
            Title
          </h3>
          <p className="mt-1 font-medium">{bugReport.title}</p>
        </div>

        <div>
          <h3 className="text-sm font-medium text-muted-foreground">
            Description
          </h3>
          <p className="mt-1 whitespace-pre-wrap text-sm">
            {bugReport.description}
          </p>
        </div>

        {[
          ["Expected behavior", bugReport.expectedBehavior],
          ["Actual behavior", bugReport.actualBehavior],
          ["Steps to reproduce", bugReport.stepsToReproduce],
          ["Environment", bugReport.environment],
          ["Error message", bugReport.errorMessage],
        ].map(([label, value]) =>
          value ? (
            <div key={label}>
              <h3 className="text-sm font-medium text-muted-foreground">
                {label}
              </h3>
              <p className="mt-1 whitespace-pre-wrap text-sm">
                {value}
              </p>
            </div>
          ) : null,
        )}
      </section>

      {/* AI recommendations */}
      <section className="space-y-5 rounded-xl border border-blue-200 bg-blue-50/40 p-6">
        <div>
          <h2 className="text-lg font-semibold">
            AI recommendations
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Review these recommendations before approving the ticket.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border bg-white p-4">
            <p className="text-xs font-medium uppercase text-muted-foreground">
              Recommended severity
            </p>
            <p className="mt-2 text-lg font-semibold">
              {severityLabels[analysis.severity]}
            </p>
          </div>

          <div className="rounded-lg border bg-white p-4">
            <p className="text-xs font-medium uppercase text-muted-foreground">
              Recommended category
            </p>
            <p className="mt-2 text-lg font-semibold">
              {categoryLabels[analysis.category]}
            </p>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold">
            Severity reasoning
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {analysis.severityReasoning}
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold">
            Category reasoning
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {analysis.categoryReasoning}
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold">
            Analysis summary
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {analysis.analysisSummary}
          </p>
        </div>
      </section>

      {/* Missing information */}
      <section className="space-y-4 rounded-xl border border-border bg-white p-6">
        <h2 className="text-lg font-semibold">
          Missing information
        </h2>

        {analysis.missingInformation.length > 0 ? (
          <ul className="list-disc space-y-2 pl-5 text-sm text-amber-700">
            {analysis.missingInformation.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-emerald-700">
            No missing information was detected by the analysis.
          </p>
        )}
      </section>

      {/* Editable ticket draft */}
      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-xl border border-border bg-white p-6"
      >
        <div>
          <h2 className="text-lg font-semibold">
            Proposed ticket
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Edit the proposed ticket before approving it.
          </p>
        </div>

        <div className="space-y-2">
          <label htmlFor="ticket-title" className="text-sm font-medium">
            Ticket title
          </label>
          <Input
            id="ticket-title"
            value={draft.title}
            onChange={(event) =>
              updateField("title", event.target.value)
            }
          />
          {errors.title && (
            <p className="text-sm text-red-600">{errors.title}</p>
          )}
        </div>

        <div className="space-y-2">
          <label
            htmlFor="ticket-description"
            className="text-sm font-medium"
          >
            Description
          </label>
          <Textarea
            id="ticket-description"
            rows={5}
            value={draft.description}
            onChange={(event) =>
              updateField("description", event.target.value)
            }
          />
          {errors.description && (
            <p className="text-sm text-red-600">
              {errors.description}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label
            htmlFor="ticket-expected"
            className="text-sm font-medium"
          >
            Expected behavior
          </label>
          <Textarea
            id="ticket-expected"
            rows={3}
            value={draft.expectedBehavior ?? ""}
            onChange={(event) =>
              updateField("expectedBehavior", event.target.value)
            }
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="ticket-actual"
            className="text-sm font-medium"
          >
            Actual behavior
          </label>
          <Textarea
            id="ticket-actual"
            rows={3}
            value={draft.actualBehavior ?? ""}
            onChange={(event) =>
              updateField("actualBehavior", event.target.value)
            }
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="ticket-steps"
            className="text-sm font-medium"
          >
            Steps to reproduce
          </label>
          <Textarea
            id="ticket-steps"
            rows={4}
            value={draft.stepsToReproduce ?? ""}
            onChange={(event) =>
              updateField("stepsToReproduce", event.target.value)
            }
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="ticket-environment"
            className="text-sm font-medium"
          >
            Environment
          </label>
          <Textarea
            id="ticket-environment"
            rows={2}
            value={draft.environment ?? ""}
            onChange={(event) =>
              updateField("environment", event.target.value)
            }
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="ticket-error"
            className="text-sm font-medium"
          >
            Error message or stack trace
          </label>
          <Textarea
            id="ticket-error"
            rows={4}
            value={draft.errorMessage ?? ""}
            onChange={(event) =>
              updateField("errorMessage", event.target.value)
            }
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="ticket-severity" className="text-sm font-medium">
              Severity
            </label>
            <select
              id="ticket-severity"
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              value={draft.severity}
              onChange={(event) =>
                updateField(
                  "severity",
                  severitySchema.parse(event.target.value),
                )
              }
            >
              {severitySchema.options.map((severity) => (
                <option key={severity} value={severity}>
                  {severityLabels[severity]}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor="ticket-category" className="text-sm font-medium">
              Category
            </label>
            <select
              id="ticket-category"
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              value={draft.category}
              onChange={(event) =>
                updateField(
                  "category",
                  bugCategorySchema.parse(event.target.value),
                )
              }
            >
              {bugCategorySchema.options.map((category) => (
                <option key={category} value={category}>
                  {categoryLabels[category]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-4 border-t border-border pt-5">
  {submitError && (
    <p className="text-sm text-red-600" role="alert">
      {submitError}
    </p>
  )}

        <div className="flex justify-end">
            <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Creating ticket..." : "Approve & Create Ticket"}
            </Button>
        </div>
        </div>
      </form>
    </div>
  );
}