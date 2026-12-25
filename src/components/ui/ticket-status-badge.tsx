import { Badge } from "@/components/ui/badge";
import type { TicketStatus } from "@/lib/validations/ticket";

type TicketStatusBadgeProps = {
  status: TicketStatus;
};

const statusStyles: Record<TicketStatus, string> = {
  NEW: "border-blue-200 bg-blue-50 text-blue-700",
  TRIAGED: "border-violet-200 bg-violet-50 text-violet-700",
  IN_PROGRESS: "border-amber-200 bg-amber-50 text-amber-700",
  RESOLVED: "border-emerald-200 bg-emerald-50 text-emerald-700",
  CLOSED: "border-slate-200 bg-slate-100 text-slate-600",
};

const statusLabels: Record<TicketStatus, string> = {
  NEW: "New",
  TRIAGED: "Triaged",
  IN_PROGRESS: "In Progress",
  RESOLVED: "Resolved",
  CLOSED: "Closed",
};

export function TicketStatusBadge({
  status,
}: TicketStatusBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={statusStyles[status]}
    >
      {statusLabels[status]}
    </Badge>
  );
}
