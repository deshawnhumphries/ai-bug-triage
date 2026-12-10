import { AppHeader } from "@/components/layout/app-header";
import { AppShell } from "@/components/layout/app-shell";
import { BugReportForm } from "@/features/bugs/components/bug-report-form";

export default function NewBugReportPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-4xl space-y-8">
        <AppHeader
          title="Submit a bug report"
          description="Provide details about the issue so your team can investigate and resolve it."
        />

        <BugReportForm />
      </div>
    </AppShell>
  );
}
