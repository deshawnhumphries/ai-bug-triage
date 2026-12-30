import { Suspense } from "react";

import { AppHeader } from "@/components/layout/app-header";
import { AppShell } from "@/components/layout/app-shell";
import { BugReportForm } from "@/features/bugs/components/bug-report-form";

type NewBugReportPageProps = {
  searchParams: Promise<{
    sample?: string;
  }>;
};

async function BugReportContent({
  searchParams,
}: NewBugReportPageProps) {
  const params = await searchParams;
  const isSample = params.sample === "true";

  return <BugReportForm
          key={isSample ? "sample" : "blank"}
          isSample={isSample}
        />;
}

export default function NewBugReportPage({
  searchParams,
}: NewBugReportPageProps) {
  return (
    <AppShell>
      <div className="mx-auto max-w-4xl space-y-8">
        <AppHeader
          title="Submit a bug report"
          description="Provide details about the issue so your team can investigate and resolve it."
        />

        <Suspense
          fallback={
            <div className="rounded-xl border border-border bg-white p-6">
              Loading bug report form...
            </div>
          }
        >
          <BugReportContent searchParams={searchParams} />
        </Suspense>
      </div>
    </AppShell>
  );
}