"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { bugReportSchema } from "@/lib/validations/bug-report";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

type FormErrors = Record<string, string>;

type BugReportFormProps = {
  isSample?: boolean;
};

const sampleBugReport = {
  title: "Login button does not respond",
  description:
    "When a user enters valid login credentials and clicks the Login button, nothing happens. The page remains on the login screen, no error message is displayed, and the user cannot access the application.",
  expectedBehavior:
    "The user should be authenticated and redirected to the dashboard.",
  actualBehavior:
    "The login button appears to respond to clicks, but no request is submitted and the user remains on the login page.",
  stepsToReproduce:
    "1. Navigate to the login page.\n2. Enter a valid email address and password.\n3. Click the Login button.\n4. Observe that the page does not change.",
  environment:
    "Chrome browser, Windows 11, desktop application.",
  errorMessage:
    "No visible error message. The issue may be related to the login form submission handler.",
};

export function BugReportForm({ isSample = false }: BugReportFormProps) {
  const router = useRouter();

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submittedId, setSubmittedId] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;

    setErrors({});
    setSubmitError("");

    const formData = new FormData(event.currentTarget);

    const values = Object.fromEntries(formData.entries());

    const optionalFields = [
      "expectedBehavior",
      "actualBehavior",
      "stepsToReproduce",
      "environment",
      "errorMessage",
      "attachmentUrl",
    ];

    for (const field of optionalFields) {
      if (typeof values[field] === "string" && !values[field].trim()) {
        delete values[field];
      }
    }

    const result = bugReportSchema.safeParse(values);

    if (!result.success) {
      const fieldErrors: FormErrors = {};

      for (const issue of result.error.issues) {
        const field = issue.path[0];

        if (typeof field === "string" && !fieldErrors[field]) {
          fieldErrors[field] = issue.message;
        }
      }

      setErrors(fieldErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/bugs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(result.data),
      });

      const responseData = await response.json();

      if (!response.ok) {
        throw new Error(
          responseData.message || "Unable to submit your bug report.",
        );
      }

      setSubmittedId(responseData.data.id);
      form.reset();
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

  async function handleAnalyze() {
    setIsAnalyzing(true);
    setAnalysisError("");

    try {
      const response = await fetch(
        `/api/bugs/${submittedId}/analyze`,
        { method: "POST" },
      );

      const responseData = await response.json();

      if (!response.ok) {
        throw new Error(
          responseData.message || "Unable to analyze this bug report.",
        );
      }

      router.push(`/bugs/${submittedId}/review`);
    } catch (error) {
      setAnalysisError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setIsAnalyzing(false);
    }
  }
  
  if (submittedId) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6">
        <h2 className="text-lg font-semibold text-emerald-900">
          Bug report submitted successfully
        </h2>

        <p className="mt-2 text-sm text-emerald-800">
          Your bug report has been saved successfully. You can now
          proceed with AI-powered triage.
        </p>

        <p className="mt-3 text-xs text-emerald-800">
          Report ID: <span className="font-mono">{submittedId}</span>
        </p>

      {analysisError && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {analysisError}
        </div>
      )}

      <div className="mt-5 flex flex-wrap gap-3">
        <Button onClick={handleAnalyze} disabled={isAnalyzing}>
          {isAnalyzing ? "Analyzing..." : "Analyze with AI"}
        </Button>

        <Button
          variant="outline"
          onClick={() => setSubmittedId("")}
          disabled={isAnalyzing}
        >
          Submit another report
        </Button>

        <Button
          variant="outline"
          onClick={() => router.push("/")}
          disabled={isAnalyzing}
        >
          Return to dashboard
        </Button>
      </div>
            </div>
          );
        }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <section className="space-y-5 rounded-xl border border-border bg-white p-6">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Bug details
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Describe the issue you&apos;re experiencing.
          </p>
        </div>

        <div className="space-y-2">
          <label htmlFor="title" className="text-sm font-medium">
            Bug title <span className="text-red-600">*</span>
          </label>

          <Input
            id="title"
            name="title"
            defaultValue={isSample ? sampleBugReport.title : ""}
            placeholder="e.g. Login button does not respond"
            aria-invalid={!!errors.title}
            disabled={isSubmitting}
          />

          {errors.title && (
            <p className="text-sm text-red-600">{errors.title}</p>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="description" className="text-sm font-medium">
            Description <span className="text-red-600">*</span>
          </label>

          <Textarea
            id="description"
            name="description"
            defaultValue={isSample ? sampleBugReport.description : ""}
            rows={5}
            placeholder="Describe what happened and any relevant context..."
            aria-invalid={!!errors.description}
            disabled={isSubmitting}
          />

          {errors.description && (
            <p className="text-sm text-red-600">{errors.description}</p>
          )}
        </div>
      </section>

      <section className="space-y-5 rounded-xl border border-border bg-white p-6">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Additional context
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            These details help the team understand and reproduce the issue.
          </p>
        </div>

        <div className="space-y-2">
          <label htmlFor="expectedBehavior" className="text-sm font-medium">
            Expected behavior
          </label>
          <Textarea
            id="expectedBehavior"
            name="expectedBehavior"
            defaultValue={isSample ? sampleBugReport.expectedBehavior : ""}
            rows={3}
            placeholder="What should have happened?"
            disabled={isSubmitting}
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="actualBehavior" className="text-sm font-medium">
            Actual behavior
          </label>
          <Textarea
            id="actualBehavior"
            name="actualBehavior"
            defaultValue={isSample ? sampleBugReport.actualBehavior : ""}
            rows={3}
            placeholder="What happened instead?"
            disabled={isSubmitting}
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="stepsToReproduce" className="text-sm font-medium">
            Steps to reproduce
          </label>
          <Textarea
            id="stepsToReproduce"
            name="stepsToReproduce"
            defaultValue={isSample ? sampleBugReport.stepsToReproduce : ""}
            rows={4}
            placeholder={"1. Open the application\n2. Navigate to...\n3. Click..."}
            disabled={isSubmitting}
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="environment" className="text-sm font-medium">
            Environment
          </label>
          <Textarea
            id="environment"
            name="environment"
            defaultValue={isSample ? sampleBugReport.environment : ""}
            rows={2}
            placeholder="Browser, operating system, device, application version..."
            disabled={isSubmitting}
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="errorMessage" className="text-sm font-medium">
            Error message or stack trace
          </label>
          <Textarea
            id="errorMessage"
            name="errorMessage"
            defaultValue={isSample ? sampleBugReport.errorMessage : ""}
            rows={4}
            placeholder="Paste any relevant error messages or stack traces..."
            className="font-mono text-sm"
            disabled={isSubmitting}
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="attachmentUrl" className="text-sm font-medium">
            Screenshot or attachment URL
          </label>
          <Input
            id="attachmentUrl"
            name="attachmentUrl"
            type="url"
            placeholder="https://..."
            aria-invalid={!!errors.attachmentUrl}
            disabled={isSubmitting}
          />
          {errors.attachmentUrl && (
            <p className="text-sm text-red-600">{errors.attachmentUrl}</p>
          )}
          <p className="text-xs text-muted-foreground">
            Provide a link to an existing screenshot or attachment.
          </p>
        </div>
      </section>

      {submitError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {submitError}
        </div>
      )}

      <div className="flex justify-end">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Submitting..." : "Submit bug report"}
        </Button>
      </div>
    </form>
  );
}