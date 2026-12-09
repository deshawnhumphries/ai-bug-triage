import { Suspense } from "react";
import { connection } from "next/server";

import { AppHeader } from "@/components/layout/app-header";
import { AppShell } from "@/components/layout/app-shell";
import { DashboardView } from "@/features/dashboard/components/dashboard-view";
import { getDashboardData } from "@/features/dashboard/services/dashboard.service";
import { Skeleton } from "@/components/ui/skeleton";

async function DashboardContent() {
  // Wait for an incoming request before accessing the database.
  await connection();

  const dashboardData = await getDashboardData();

  return <DashboardView data={dashboardData} />;
}

function DashboardLoading() {
  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-28 rounded-xl" />
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Skeleton className="h-64 rounded-xl" />
        <Skeleton className="h-64 rounded-xl" />
      </div>

      <Skeleton className="h-64 rounded-xl" />
      <Skeleton className="h-80 rounded-xl" />
    </div>
  );
}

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

        <Suspense fallback={<DashboardLoading />}>
          <DashboardContent />
        </Suspense>
      </div>
    </AppShell>
  );
}
