import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";

import { AppShell } from "@/components/layout/app-shell";
import { AppHeader } from "@/components/layout/app-header";
import { Skeleton } from "@/components/ui/skeleton";
import { getBugReportById } from "@/features/bugs/services/bug-report.service";
import { AIReviewPanel } from "@/features/ai-triage/components/ai-review-panel";

type ReviewPageProps = {
  params: Promise<{ id: string }>;
};

async function ReviewContent({
    params,
    }: {
    params: Promise<{ id: string }>;
    }) {
    await connection();

  const { id } = await params;

  let bugReport;

  try {
    bugReport = await getBugReportById(id);
  } catch (error) {
    if (
      error instanceof Error &&
      "statusCode" in error &&
      error.statusCode === 404
    ) {
      notFound();
    }

    throw error;
  }

  if (!bugReport.analyses[0]) {
    notFound();
  }

  const analysis = bugReport.analyses[0];

    return (
        <AIReviewPanel
            bugReport={bugReport}
            analysis={analysis}
        />
    );
}

function ReviewLoading() {
  return <Skeleton className="h-64 rounded-xl" />;
}

export default function ReviewPage({
  params,
}: ReviewPageProps) {
  return (
    <AppShell>
      <div className="space-y-8">
        <AppHeader
          title="Review AI Analysis"
          description="Review the AI recommendations before creating a ticket."
        />

        <Suspense fallback={<ReviewLoading />}>
          <ReviewContent params={params} />
        </Suspense>
      </div>
    </AppShell>
  );
}