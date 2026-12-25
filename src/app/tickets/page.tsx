import { Suspense } from "react";
import { connection } from "next/server";

import { AppHeader } from "@/components/layout/app-header";
import { AppShell } from "@/components/layout/app-shell";
import { Skeleton } from "@/components/ui/skeleton";
import { getTickets } from "@/features/tickets/services/ticket.service";

import { TicketListView } from "@/features/tickets/components/ticket-list-view";

async function TicketListContent() {
  await connection();

  const tickets = await getTickets();

  return <TicketListView tickets={tickets} />;
}

function TicketListLoading() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-12 rounded-xl" />
      {Array.from({ length: 5 }).map((_, index) => (
        <Skeleton key={index} className="h-24 rounded-xl" />
      ))}
    </div>
  );
}

export default function TicketsPage() {
  return (
    <AppShell>
      <div className="space-y-8">
        <AppHeader
          title="Tickets"
          description="Review and manage your team's approved bug tickets."
          actionLabel="New bug report"
          actionHref="/bugs/new"
        />

        <Suspense fallback={<TicketListLoading />}>
          <TicketListContent />
        </Suspense>
      </div>
    </AppShell>
  );
}
