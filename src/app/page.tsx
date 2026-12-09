
import { AppHeader } from "@/components/layout/app-header";
import { AppShell } from "@/components/layout/app-shell";

export default function Home() {
  return (
    <AppShell>
      <div className="space-y-8">
        <AppHeader
          title="Dashboard"
          description="Monitor and manage your team's bug reports."
          actionLabel="New bug report"
          actionHref="/bugs/new"
        />

        <section className="rounded-xl border border-border bg-white p-8">
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <h2 className="text-lg font-semibold text-slate-900">
              Welcome to BugTriage AI
            </h2>

            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              Your workspace is ready. Soon, you&apos;ll be able to monitor
              bug reports, review AI-powered triage recommendations,
              and manage your team&apos;s tickets here.
            </p>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
