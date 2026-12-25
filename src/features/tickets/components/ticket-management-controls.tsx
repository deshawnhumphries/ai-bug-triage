"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { TicketEditForm } from "@/features/tickets/components/ticket-edit-form";

import type {
  TicketStatus,
  TicketUpdateInput,
} from "@/lib/validations/ticket";

type TicketManagementControlsProps = {
  ticketId: string;
  ticket: TicketUpdateInput;
  initialStatus: TicketStatus;
};

const statusOptions: { value: TicketStatus; label: string }[] = [
  { value: "NEW", label: "New" },
  { value: "TRIAGED", label: "Triaged" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "RESOLVED", label: "Resolved" },
  { value: "CLOSED", label: "Closed" },
];

export function TicketManagementControls({
  ticketId,
  ticket,
  initialStatus,
}: TicketManagementControlsProps) {
  const router = useRouter();

  const [isEditing, setIsEditing] = useState(false);
  const [status, setStatus] = useState<TicketStatus>(initialStatus);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);

  async function handleStatusChange(value: string) {
    const nextStatus = value as TicketStatus;

    setIsUpdatingStatus(true);
    setStatusError(null);

    try {
      const response = await fetch(`/api/tickets/${ticketId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message ?? "Unable to update ticket status.");
      }

      setStatus(nextStatus);
      router.refresh();
    } catch (error) {
      setStatusError(
        error instanceof Error
          ? error.message
          : "Something went wrong while updating the status.",
      );
    } finally {
      setIsUpdatingStatus(false);
    }
  }

  if (isEditing) {
    return (
      <TicketEditForm
        ticket={ticket}
        ticketId={ticketId}
        onCancel={() => setIsEditing(false)}
      />
    );
  }

  return (
    <div className="space-y-3">
      {statusError && (
        <p
          role="alert"
          className="rounded-md bg-destructive/10 p-3 text-sm text-destructive"
        >
          {statusError}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <div className="w-full sm:w-48">
          <Select
            value={status}
            onValueChange={handleStatusChange}
            disabled={isUpdatingStatus}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Update status" />
            </SelectTrigger>
            <SelectContent>
              {statusOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={() => setIsEditing(true)}
        >
          Edit Ticket
        </Button>

        {isUpdatingStatus && (
          <span className="text-sm text-muted-foreground">
            Updating status...
          </span>
        )}
      </div>
    </div>
  );
}